-- 도어리 016: 다이어리 사진 붙이기, 비밀글(나만 보기)
alter table public.diaries add column if not exists photo text check (photo is null or char_length(photo) <= 200);
alter table public.diaries add column if not exists secret boolean not null default false;
alter table public.diaries drop constraint if exists diaries_secret_no_photo;
alter table public.diaries add constraint diaries_secret_no_photo check (not (secret and photo is not null));
drop policy if exists "diaries: 누구나 읽기" on public.diaries;
drop policy if exists "diaries: 공개글은 누구나, 비밀글은 나만" on public.diaries;
create policy "diaries: 공개글은 누구나, 비밀글은 나만" on public.diaries for select to anon, authenticated
  using (not secret or (select auth.uid()) = owner);
drop policy if exists "diaries: 내 일기 쓰기" on public.diaries;
create policy "diaries: 내 일기 쓰기" on public.diaries for insert to authenticated
  with check ((select auth.uid()) = owner and (photo is null or photo like ((select auth.uid())::text || '/%')));
