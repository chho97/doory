-- 도어리 060: 크리스마스 동네 선물 찾기(12/24~26, 하루 8개, 하나에 열쇠코인 1, 다 찾으면 4 더)
create table if not exists public.gift_finds (uid uuid not null references public.rooms(user_id) on delete cascade, day date not null, n smallint not null check (n between 0 and 7), at timestamptz not null default now(), primary key (uid, day, n));
alter table public.gift_finds enable row level security; revoke all on public.gift_finds from public, anon, authenticated; grant select on public.gift_finds to authenticated;
drop policy if exists "선물 찾기: 내 것만" on public.gift_finds; create policy "선물 찾기: 내 것만" on public.gift_finds for select to authenticated using (uid = (select auth.uid()));
create or replace function doory_private.gift_day() returns date language sql stable set search_path = '' as $$ select case when to_char(now() at time zone 'Asia/Seoul', 'MM-DD') in ('12-24', '12-25', '12-26') then (now() at time zone 'Asia/Seoul')::date end $$;
revoke all on function doory_private.gift_day() from public, anon, authenticated;
create or replace function public.gift_town(p_n int default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); d date := doory_private.gift_day();
begin
  if d is null then return jsonb_build_object('on', false); end if;
  if p_n is not null then if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms where user_id = me) then raise exception 'need_room'; end if; if p_n not between 0 and 7 then raise exception 'no_gift'; end if;
    if (select max(f.at) from public.gift_finds f where f.uid = me and f.day = d) > now() - interval '700 milliseconds' then raise exception 'slow'; end if;
    insert into public.gift_finds (uid, day, n) values (me, d, p_n) on conflict do nothing; end if;
  return jsonb_build_object('on', true, 'day', d, 'mine', coalesce((select jsonb_agg(f.n order by f.n) from public.gift_finds f where f.uid = me and f.day = d), '[]'::jsonb), 'all', (select count(*) from public.gift_finds f where f.day = d), 'full', (select count(*) from (select 1 from public.gift_finds f where f.day = d group by f.uid having count(*) = 8) z));
end $$;
revoke all on function public.gift_town(int) from public; grant execute on function public.gift_town(int) to anon, authenticated;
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
    + (select coalesce(sum(z.c + case when z.c = 8 then 4 else 0 end), 0) from (select count(*) as c from public.gift_finds f where f.uid = doory_coins.uid group by f.day) z)::int
    - coalesce((select sum(price) from public.purchases b where b.buyer = uid), 0)::int
$$;
select public.gift_town() as g, (select prosecdef from pg_proc where proname = 'doory_coins') as def, (select prosrc like '%key_finds%' from pg_proc where proname = 'doory_coins') as ok;
