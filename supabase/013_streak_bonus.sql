-- 도어리 013: 7일 연속 출석마다 보너스 열쇠코인 5개
create or replace function public.doory_streak_bonus(uid uuid) returns int
language sql stable security invoker set search_path = public as $$
  select coalesce(sum((cnt / 7) * 5), 0)::int from (
    select count(*) as cnt from (
      select day, day - (row_number() over (order by day))::int as grp from public.checkins where user_id = uid
    ) s group by grp
  ) g
$$;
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
    + public.doory_streak_bonus(uid)
    - coalesce((select sum(price) from public.purchases b where b.buyer = uid), 0)::int
$$;
