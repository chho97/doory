-- 도어리 021: 피드 글 저장(나만 보는 북마크)
create table if not exists public.bookmarks (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
alter table public.bookmarks enable row level security;
drop policy if exists "bookmarks: 내 것만" on public.bookmarks;
create policy "bookmarks: 내 것만" on public.bookmarks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, delete on public.bookmarks to authenticated;
