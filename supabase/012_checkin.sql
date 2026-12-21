-- 도어리 012: 매일 출석 도장(하루 한 번, 열쇠코인 +1)
create table if not exists public.checkins (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default ((now() at time zone 'Asia/Seoul')::date),
  primary key (user_id, day)
);
alter table public.checkins enable row level security;
drop policy if exists "checkins: 내 것만 보기" on public.checkins;
create policy "checkins: 내 것만 보기" on public.checkins for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "checkins: 오늘 한 번" on public.checkins;
create policy "checkins: 오늘 한 번" on public.checkins for insert to authenticated
  with check ((select auth.uid()) = user_id and day = (now() at time zone 'Asia/Seoul')::date);
grant select, insert on public.checkins to authenticated;

create or replace function public.doory_coins(uid uuid) returns int
language sql stable security invoker set search_path = public as $$
  select 20
    + (select count(*) from public.visits v where v.room = uid and v.visitor <> uid)::int
    + 2 * (select count(*) from public.notes n where n.room = uid and n.author <> uid)::int
    + 3 * (select count(distinct (d.created_at at time zone 'Asia/Seoul')::date) from public.diaries d where d.owner = uid)::int
    + 2 * (select count(distinct (p.created_at at time zone 'Asia/Seoul')::date) from public.posts p where p.owner = uid)::int
    + (select count(*) from public.post_likes l join public.posts p on p.id = l.post_id where p.owner = uid and l.liker <> uid)::int
    + 10 * (select count(*) from public.invites i where i.inviter = uid)::int
    + 10 * (select count(*) from public.invites i where i.invitee = uid)::int
    + (select count(*) from public.checkins c where c.user_id = uid)::int
    - coalesce((select sum(price) from public.purchases b where b.buyer = uid), 0)::int
$$;
