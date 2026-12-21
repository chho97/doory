-- 도어리 008: 초대 보상(초대한 사람·받은 사람 모두 열쇠코인 +10)
create table if not exists public.invites (
  invitee uuid primary key references auth.users(id) on delete cascade,
  inviter uuid not null references public.rooms(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  check (invitee <> inviter)
);
alter table public.invites enable row level security;
create policy "invites: 누구나 세기" on public.invites for select to anon, authenticated using (true);
create policy "invites: 처음 가입할 때 한 번" on public.invites for insert to authenticated
  with check ((select auth.uid()) = invitee
    and exists (select 1 from public.rooms r where r.user_id = (select auth.uid()) and r.created_at > now() - interval '1 day'));
grant select on public.invites to anon, authenticated;
grant insert on public.invites to authenticated;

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
    - coalesce((select sum(price) from public.purchases b where b.buyer = uid), 0)::int
$$;
