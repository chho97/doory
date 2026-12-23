-- 도어리 056: 지난주 도어리 상 기록과 트로피
create table if not exists doory_private.award_weeks (week date primary key, made_at timestamptz not null default now());
create table if not exists doory_private.award_log (week date not null references doory_private.award_weeks(week) on delete cascade, kind text not null, n smallint not null, uid uuid not null references public.rooms(user_id) on delete cascade, s int not null, primary key (week, kind, n));
create index if not exists award_log_uid on doory_private.award_log (uid);
alter table doory_private.award_weeks enable row level security; alter table doory_private.award_log enable row level security;
revoke all on doory_private.award_weeks, doory_private.award_log from public, anon, authenticated;
-- 한 주(월~일)의 갈래별 순위 1~3등. 꾸미기만 지금 방 모습으로 셈
create or replace function doory_private.award_rows(p_week date) returns table (k text, user_id uuid, name text, s int, n bigint) language sql stable security definer set search_path = '' as $$
  with w as (select p_week as d, p_week + 7 as e, p_week::timestamp at time zone 'Asia/Seoul' as t, (p_week + 7)::timestamp at time zone 'Asia/Seoul' as u),
  o as (select r.user_id, left(r.name, 12) as name, r.items from public.rooms r where doory_private.open_room(r)),
  deco as (select o.user_id, (count(*) filter (where left(e->>'type', 1) <> '_') * 2 + count(distinct e->>'type') filter (where left(e->>'type', 1) <> '_') * 3
      + coalesce(max(case when jsonb_typeof(e->'st') = 'array' then jsonb_array_length(e->'st') end), 0) * 2 + coalesce(max(case when e->>'glow' in ('bulbs','star','strip','firefly','lanterns') then 6 end), 0))::int as s from o, jsonb_array_elements(o.items) e group by o.user_id),
  sc as (
    select 'deco' as k, deco.user_id, deco.s from deco
    union all select 'duel', v.win, count(*)::int from public.duel_votes v, w where v.week = w.d group by v.win
    union all select 'foot', v.room, count(distinct (v.visitor, v.day))::int from public.visits v, w where v.day >= w.d and v.day < w.e and v.visitor <> v.room group by v.room
    union all select 'key', f.uid, count(*)::int from public.key_finds f, w where f.day >= w.d and f.day < w.e group by f.uid
    union all select 'fish', p.uid, p.score from public.play_scores p, w where p.game = 'fish' and p.week = w.d
    union all select 'talk', q.u, count(*)::int from (select p.owner as u from public.posts p, w where p.created_at >= w.t and p.created_at < w.u and p.audience = 'all' and p.group_id is null union all select x.author from public.notes x, w where x.created_at >= w.t and x.created_at < w.u and x.author <> x.room union all select c.author from public.post_comments c, w where c.created_at >= w.t and c.created_at < w.u) q group by q.u),
  rk as (select sc.k, sc.user_id, o.name, sc.s, row_number() over (partition by sc.k order by sc.s desc, sc.user_id) as n from sc join o on o.user_id = sc.user_id where sc.s > 0)
  select rk.k, rk.user_id, rk.name, rk.s, rk.n from rk where rk.n <= 3 $$;
revoke all on function doory_private.award_rows(date) from public, anon, authenticated;
create or replace function public.doory_awards() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, l), '{}'::jsonb) from (select k, jsonb_agg(jsonb_build_object('id', user_id, 'name', name, 's', s) order by n) as l from doory_private.award_rows(doory_private.this_week()) group by k) z $$;
revoke all on function public.doory_awards() from public; grant execute on function public.doory_awards() to anon, authenticated;
-- 새 주가 되고 처음 부를 때 지난주 결과를 한 번만 적어 둠(상은 12월 21일 주부터 시작)
create or replace function public.doory_last_awards() returns jsonb language plpgsql security definer set search_path = '' as $$
declare w date := doory_private.this_week() - 7; o jsonb;
begin
  if w < date '2026-12-21' then return null; end if;
  if not exists (select 1 from doory_private.award_weeks x where x.week = w) then
    perform pg_advisory_xact_lock(56001);
    insert into doory_private.award_weeks (week) values (w) on conflict do nothing;
    if found then insert into doory_private.award_log (week, kind, n, uid, s) select w, r.k, r.n, r.user_id, r.s from doory_private.award_rows(w) r on conflict do nothing; end if;
  end if;
  select coalesce(jsonb_object_agg(z.kind, z.l), '{}'::jsonb) into o from (select l.kind, jsonb_agg(jsonb_build_object('id', l.uid, 'name', left(r.name, 12), 's', l.s) order by l.n) as l from doory_private.award_log l join public.rooms r on r.user_id = l.uid where l.week = w and doory_private.open_room(r) group by l.kind) z;
  return jsonb_build_object('week', w, 'list', o);
end $$;
-- 지금까지 1등 한 횟수(보이는 방만)
create or replace function public.doory_trophies(p_room uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(q.kind, q.c), '{}'::jsonb) from (select l.kind, count(*) as c from doory_private.award_log l join public.rooms r on r.user_id = l.uid where l.uid = p_room and l.n = 1 and (l.uid = (select auth.uid()) or doory_private.open_room(r)) group by l.kind) q $$;
revoke all on function public.doory_last_awards(), public.doory_trophies(uuid) from public; grant execute on function public.doory_last_awards(), public.doory_trophies(uuid) to anon, authenticated;
select public.doory_awards() as aw, public.doory_last_awards() as last, (select count(*) from doory_private.award_rows('2026-12-21')) as n;
