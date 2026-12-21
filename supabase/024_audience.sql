-- 도어리 024: 피드 글·다이어리 공개 범위(전체 / 열쇠친구만)
create or replace function public.doory_is_friend(other uuid) returns boolean
language sql stable security invoker set search_path = public as $$
  select exists (select 1 from public.ilchons i where i.status = 'accepted'
    and ((i.requester = other and i.target = (select auth.uid())) or (i.target = other and i.requester = (select auth.uid()))))
$$;
alter table public.posts add column if not exists audience text not null default 'all' check (audience in ('all','friends'));
drop policy if exists "posts: 누구나 보기" on public.posts;
drop policy if exists "posts: 공개 범위대로 보기" on public.posts;
create policy "posts: 공개 범위대로 보기" on public.posts for select to anon, authenticated
  using (audience = 'all' or owner = (select auth.uid()) or public.doory_is_friend(owner));
grant update (caption, audience) on public.posts to authenticated;
alter table public.diaries add column if not exists audience text not null default 'all' check (audience in ('all','friends'));
drop policy if exists "diaries: 공개글은 누구나, 비밀글은 나만" on public.diaries;
create policy "diaries: 공개글은 누구나, 비밀글은 나만" on public.diaries for select to anon, authenticated
  using ((select auth.uid()) = owner or (not secret and (audience = 'all' or public.doory_is_friend(owner))));
