-- 도어리 041: 내 꾸밈을 쓴 사람 소식 · 친구의 친구(누구를 거쳤는지는 알려 주지 않음)
create or replace function public.my_design_uses() returns table (by_uid uuid, who text, title text, at timestamptz) language sql stable security definer set search_path = '' as $$
  select u.uid, r.name, d.title, u.at from doory_private.design_uses u join public.designs d on d.id = u.design join public.rooms r on r.user_id = u.uid
  where d.owner = (select auth.uid()) order by u.at desc limit 30
$$;
revoke all on function public.my_design_uses() from public, anon;
grant execute on function public.my_design_uses() to authenticated;
create or replace function public.friends_of_friends() returns setof uuid language sql stable security definer set search_path = '' as $$
  with me as (select (select auth.uid()) as id),
  fr as (select case when i.requester = me.id then i.target else i.requester end as id from public.ilchons i, me where i.status = 'accepted' and me.id in (i.requester, i.target))
  select distinct x.id from (select case when i.requester = fr.id then i.target else i.requester end as id from public.ilchons i join fr on fr.id in (i.requester, i.target) where i.status = 'accepted') x, me
  where x.id <> me.id and x.id not in (select id from fr) and exists (select 1 from public.rooms r where r.user_id = x.id and not r.items @> '[{"type":"_wear","hidden":true}]'::jsonb)
    and not exists (select 1 from public.blocks b where (b.blocker = x.id and b.blocked = me.id) or (b.blocker = me.id and b.blocked = x.id)) limit 100
$$;
revoke all on function public.friends_of_friends() from public, anon;
grant execute on function public.friends_of_friends() to authenticated;
select count(*) as fns from pg_proc where proname in ('my_design_uses', 'friends_of_friends');
