-- 도어리 027: 스토리 하이라이트(24시간 지나도 내 방에 모아 두기)
alter table public.stories add column if not exists highlight boolean not null default false;
revoke update on public.stories from anon, authenticated;
grant update (highlight) on public.stories to authenticated;
drop policy if exists "stories: 내 스토리 하이라이트" on public.stories;
create policy "stories: 내 스토리 하이라이트" on public.stories for update to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
drop policy if exists "stories: 24시간 동안, 공개 범위대로" on public.stories;
drop policy if exists "stories: 24시간·하이라이트, 공개 범위대로" on public.stories;
create policy "stories: 24시간·하이라이트, 공개 범위대로" on public.stories for select to anon, authenticated
  using (owner = (select auth.uid()) or ((created_at > now() - interval '24 hours' or highlight) and (audience = 'all' or public.doory_is_friend(owner))));
create index if not exists stories_hl_idx on public.stories (owner, created_at desc) where highlight;
