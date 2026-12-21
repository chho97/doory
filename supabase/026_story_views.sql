-- 도어리 026: 스토리 본 사람(스토리 주인만 목록 보기)
create table if not exists public.story_views (
  story_id uuid not null references public.stories(id) on delete cascade,
  viewer uuid not null default auth.uid() references auth.users(id) on delete cascade,
  who text not null default '' check (char_length(who) <= 12),
  created_at timestamptz not null default now(),
  primary key (story_id, viewer)
);
alter table public.story_views enable row level security;
drop policy if exists "story_views: 내가 본 기록 남기기" on public.story_views;
create policy "story_views: 내가 본 기록 남기기" on public.story_views for insert to authenticated
  with check ((select auth.uid()) = viewer and exists (select 1 from public.stories s where s.id = story_id and s.owner <> (select auth.uid())));
drop policy if exists "story_views: 스토리 주인만 보기" on public.story_views;
create policy "story_views: 스토리 주인만 보기" on public.story_views for select to authenticated
  using (exists (select 1 from public.stories s where s.id = story_id and s.owner = (select auth.uid())) or viewer = (select auth.uid()));
grant select, insert on public.story_views to authenticated;
