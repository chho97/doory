-- 도어리 030: 방 이름 금칙어 막기 + 신고로 가려진 내 글 알기
drop policy if exists "guard: 방 이름 금칙어" on public.rooms;
create policy "guard: 방 이름 금칙어" on public.rooms as restrictive for insert to authenticated with check (not public.doory_bad(name));
drop policy if exists "guard: 방 이름 고치기 금칙어" on public.rooms;
create policy "guard: 방 이름 고치기 금칙어" on public.rooms as restrictive for update to authenticated using (true) with check (not public.doory_bad(name));
create or replace function public.doory_my_hidden() returns setof text language sql stable security definer set search_path = '' as $$
  select p.id::text from public.posts p where p.owner = (select auth.uid()) and doory_private.reports_of('post', p.id::text) >= 3
$$;
revoke all on function public.doory_my_hidden() from public, anon;
grant execute on function public.doory_my_hidden() to authenticated;
