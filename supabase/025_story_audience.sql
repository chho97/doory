-- 도어리 025: 스토리도 열쇠친구만 공개 가능
alter table public.stories add column if not exists audience text not null default 'all' check (audience in ('all','friends'));
drop policy if exists "stories: 24시간 동안 보기" on public.stories;
drop policy if exists "stories: 24시간 동안, 공개 범위대로" on public.stories;
create policy "stories: 24시간 동안, 공개 범위대로" on public.stories for select to anon, authenticated
  using (owner = (select auth.uid()) or (created_at > now() - interval '24 hours' and (audience = 'all' or public.doory_is_friend(owner))));
