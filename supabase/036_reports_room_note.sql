-- 도어리 036: 방·쪽지도 신고 3명이면 가리기(본인에게는 보임)
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note'));
drop policy if exists "guard: 신고 많은 방 가리기" on public.rooms;
create policy "guard: 신고 많은 방 가리기" on public.rooms as restrictive for select to anon, authenticated
  using (user_id = (select auth.uid()) or doory_private.reports_of('room', user_id::text) < 3);
drop policy if exists "guard: 신고 많은 쪽지 가리기" on public.notes;
create policy "guard: 신고 많은 쪽지 가리기" on public.notes as restrictive for select to anon, authenticated
  using (author = (select auth.uid()) or doory_private.reports_of('note', id::text) < 3);
select policyname from pg_policies where schemaname='public' and policyname like 'guard: 신고%';
