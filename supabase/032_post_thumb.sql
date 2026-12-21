-- 도어리 032: 영상 첫 장면 썸네일(피드에서 빨리 보이게)
alter table public.posts add column if not exists thumb text not null default '' check (char_length(thumb) <= 200);
drop policy if exists "guard: 썸네일은 내 폴더만" on public.posts;
create policy "guard: 썸네일은 내 폴더만" on public.posts as restrictive for insert to authenticated
  with check (thumb = '' or split_part(thumb, '/', 1) = (select auth.uid())::text);
