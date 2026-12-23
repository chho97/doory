-- 도어리 055: 숨은 열쇠 찾기 · 방 대결 · 이번 주 도어리 상
create table if not exists public.key_finds (
  day date not null, uid uuid not null references public.rooms(user_id) on delete cascade,
  room uuid not null references public.rooms(user_id) on delete cascade, n int not null, created_at timestamptz not null default now(), primary key (day, uid)
);
create index if not exists key_finds_uid on public.key_finds (uid); create index if not exists key_finds_room on public.key_finds (room);
alter table public.key_finds enable row level security;
revoke all on public.key_finds from anon, authenticated; grant select on public.key_finds to authenticated;
drop policy if exists "열쇠 찾기: 내 기록과 내 방 기록만" on public.key_finds;
create policy "열쇠 찾기: 내 기록과 내 방 기록만" on public.key_finds for select to authenticated using (uid = (select auth.uid()) or room = (select auth.uid()));
create table if not exists doory_private.key_days (day date primary key, room uuid references public.rooms(user_id) on delete cascade);
alter table doory_private.key_days enable row level security; revoke all on doory_private.key_days from public, anon, authenticated;
create index if not exists key_days_room on doory_private.key_days (room);

-- 남에게 보여도 되는 방(숨긴 방·신고 많은 방 빼고)
create or replace function doory_private.open_room(r public.rooms) returns boolean language sql stable security definer set search_path = '' as $$
  select jsonb_typeof(r.items) = 'array' and not exists (select 1 from jsonb_array_elements(r.items) e where e->>'type' = '_wear' and e->>'hidden' = 'true') and doory_private.reports_of('room', r.user_id::text) < 3 $$;
revoke all on function doory_private.open_room(public.rooms) from public, anon, authenticated;
create or replace function doory_private.key_room() returns uuid language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Seoul')::date; k uuid;
begin
  select x.room into k from doory_private.key_days x join public.rooms r on r.user_id = x.room where x.day = d and doory_private.open_room(r); if k is not null then return k; end if;
  perform pg_advisory_xact_lock(55001);
  select x.room into k from doory_private.key_days x join public.rooms r on r.user_id = x.room where x.day = d and doory_private.open_room(r); if k is not null then return k; end if;
  select r.user_id into k from public.rooms r where doory_private.open_room(r) and r.created_at < now() - interval '6 hours'
    and (select count(*) from jsonb_array_elements(r.items) e where left(e->>'type', 1) <> '_') >= 3
    order by (exists (select 1 from doory_private.key_days y where y.room = r.user_id and y.day > d - 4)), md5(r.user_id::text || d::text || 'doory') limit 1;
  if k is null then return null; end if;
  delete from doory_private.key_days where day = d; insert into doory_private.key_days (day, room) values (d, k); return k;
end $$;
revoke all on function doory_private.key_room() from public, anon, authenticated;
create or replace function public.key_today() returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); d date := (now() at time zone 'Asia/Seoul')::date; k uuid := doory_private.key_room(); r public.rooms; f public.key_finds; its text[];
begin
  if k is null then return null; end if; select * into r from public.rooms where user_id = k; select * into f from public.key_finds where day = d and uid = me;
  select array_agg(t order by md5(t || d::text)) into its from (select distinct e->>'type' as t from jsonb_array_elements(r.items) e where left(e->>'type', 1) <> '_') q;
  return jsonb_build_object('wall', r.wall, 'floor', r.floor, 'items', to_jsonb(its[1:2]), 'len', char_length(r.name), 'mine', k = me, 'n', f.n, 'found', (select count(*) from public.key_finds x where x.day = d), 'total', (select count(*) from public.key_finds x where x.uid = me), 'room', case when f.uid is not null or k = me then to_jsonb(k) end, 'name', case when f.uid is not null or k = me then to_jsonb(left(r.name, 12)) end);
end $$;
create or replace function public.key_here(p_room uuid) returns boolean language sql security definer set search_path = '' as $$
  select (select auth.uid()) is not null and p_room is distinct from (select auth.uid()) and doory_private.key_room() = p_room and not exists (select 1 from public.key_finds f where f.uid = (select auth.uid()) and f.day = (now() at time zone 'Asia/Seoul')::date) $$;
create or replace function public.key_take(p_room uuid) returns int language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); d date := (now() at time zone 'Asia/Seoul')::date; c int;
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms where user_id = me) then raise exception 'need_room'; end if;
  if p_room = me or doory_private.key_room() is distinct from p_room then raise exception 'not_here'; end if;
  perform pg_advisory_xact_lock(55002); select f.n into c from public.key_finds f where f.uid = me and f.day = d; if c is not null then return c; end if;
  select count(*) + 1 into c from public.key_finds where day = d; insert into public.key_finds (day, uid, room, n) values (d, me, p_room, c); return c;
end $$;
revoke all on function public.key_today(), public.key_here(uuid), public.key_take(uuid) from public, anon;
grant execute on function public.key_today(), public.key_here(uuid), public.key_take(uuid) to authenticated;

create table if not exists public.duel_votes (
  id bigint generated always as identity primary key, week date not null, uid uuid not null references public.rooms(user_id) on delete cascade,
  win uuid not null references public.rooms(user_id) on delete cascade, lose uuid not null references public.rooms(user_id) on delete cascade, created_at timestamptz not null default now(), check (win <> lose)
);
create unique index if not exists duel_once on public.duel_votes (week, uid, least(win, lose), greatest(win, lose));
create index if not exists duel_uid on public.duel_votes (uid, created_at); create index if not exists duel_win on public.duel_votes (win); create index if not exists duel_lose on public.duel_votes (lose);
alter table public.duel_votes enable row level security; revoke all on public.duel_votes from anon, authenticated; grant select on public.duel_votes to authenticated;
drop policy if exists "방 대결: 내가 고른 것만" on public.duel_votes; create policy "방 대결: 내가 고른 것만" on public.duel_votes for select to authenticated using (uid = (select auth.uid()));
create or replace function doory_private.this_week() returns date language sql stable set search_path = '' as $$ select date_trunc('week', now() at time zone 'Asia/Seoul')::date $$;
revoke all on function doory_private.this_week() from public, anon, authenticated;
create or replace function public.duel_pick(p_win uuid, p_lose uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); w date := doory_private.this_week(); a int; b int;
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms where user_id = me) then raise exception 'need_room'; end if;
  if p_win = p_lose or me in (p_win, p_lose) then raise exception 'self'; end if;
  if (select count(*) from public.rooms r where r.user_id in (p_win, p_lose) and doory_private.open_room(r)) < 2 then raise exception 'gone'; end if;
  perform pg_advisory_xact_lock(hashtext('duel:' || me::text));
  if (select count(*) from public.duel_votes v where v.uid = me and v.created_at > now() - interval '1 day') >= 20 then raise exception 'enough'; end if;
  insert into public.duel_votes (week, uid, win, lose) values (w, me, p_win, p_lose) on conflict do nothing;
  select count(*) filter (where v.win = p_win), count(*) filter (where v.win = p_lose) into a, b from public.duel_votes v where v.week = w and least(v.win, v.lose) = least(p_win, p_lose) and greatest(v.win, v.lose) = greatest(p_win, p_lose);
  return jsonb_build_object('win', a, 'lose', b);
end $$;
revoke all on function public.duel_pick(uuid, uuid) from public, anon; grant execute on function public.duel_pick(uuid, uuid) to authenticated;

-- 이번 주 도어리 상: 갈래마다 1~3등
create or replace function public.doory_awards() returns jsonb language sql stable security definer set search_path = '' as $$
  with w as (select doory_private.this_week() as d, doory_private.this_week()::timestamp at time zone 'Asia/Seoul' as t),
  o as (select r.user_id, left(r.name, 12) as name, r.items from public.rooms r where doory_private.open_room(r)),
  deco as (select o.user_id, (count(*) filter (where left(e->>'type', 1) <> '_') * 2 + count(distinct e->>'type') filter (where left(e->>'type', 1) <> '_') * 3
      + coalesce(max(case when jsonb_typeof(e->'st') = 'array' then jsonb_array_length(e->'st') end), 0) * 2 + coalesce(max(case when e->>'glow' in ('bulbs','star','strip','firefly','lanterns') then 6 end), 0))::int as s from o, jsonb_array_elements(o.items) e group by o.user_id),
  sc as (
    select 'deco' as k, user_id, s from deco
    union all select 'duel', v.win, count(*)::int from public.duel_votes v, w where v.week = w.d group by v.win
    union all select 'foot', v.room, count(distinct (v.visitor, v.day))::int from public.visits v, w where v.day >= w.d and v.visitor <> v.room group by v.room
    union all select 'key', f.uid, count(*)::int from public.key_finds f, w where f.day >= w.d group by f.uid
    union all select 'fish', p.uid, p.score from public.play_scores p, w where p.game = 'fish' and p.week = w.d
    union all select 'talk', q.u, count(*)::int from (select p.owner as u from public.posts p, w where p.created_at >= w.t and p.audience = 'all' and p.group_id is null union all select n.author from public.notes n, w where n.created_at >= w.t and n.author <> n.room union all select c.author from public.post_comments c, w where c.created_at >= w.t) q group by q.u),
  rk as (select sc.k, sc.user_id, o.name, sc.s, row_number() over (partition by sc.k order by sc.s desc, sc.user_id) as n from sc join o on o.user_id = sc.user_id where sc.s > 0)
  select coalesce(jsonb_object_agg(k, l), '{}'::jsonb) from (select k, jsonb_agg(jsonb_build_object('id', user_id, 'name', name, 's', s) order by n) as l from rk where n <= 3 group by k) z $$;
revoke all on function public.doory_awards() from public; grant execute on function public.doory_awards() to anon, authenticated;

create or replace function public.doory_coins(uid uuid) returns int
language sql stable set search_path = public as $$
  select 20
    + (select count(*) from public.visits v where v.room = uid and v.visitor <> uid)::int
    + 2 * (select count(*) from public.notes n where n.room = uid and n.author <> uid)::int
    + 3 * (select count(distinct (d.created_at at time zone 'Asia/Seoul')::date) from public.diaries d where d.owner = uid)::int
    + 2 * (select count(distinct (p.created_at at time zone 'Asia/Seoul')::date) from public.posts p where p.owner = uid)::int
    + (select count(*) from public.post_likes l join public.posts p on p.id = l.post_id where p.owner = uid and l.liker <> uid)::int
    + 10 * (select count(*) from public.invites i where i.inviter = uid)::int
    + 10 * (select count(*) from public.invites i where i.invitee = uid)::int
    + (select count(*) from public.checkins c where c.user_id = uid)::int
    + public.doory_streak_bonus(uid)
    + 3 * (select count(*) from public.gifts g where g.user_id = uid)::int
    + 3 * (select count(*) from public.key_finds k where k.uid = doory_coins.uid)::int
    + (select count(*) from public.key_finds k where k.room = doory_coins.uid)::int
    - coalesce((select sum(price) from public.purchases b where b.buyer = uid), 0)::int
$$;
select public.doory_awards() as aw, (select prosecdef from pg_proc where proname = 'doory_coins') as def;
