-- 도어리 031: 방 소개·관심사 태그도 금칙어 막기
drop policy if exists "guard: 방 이름 금칙어" on public.rooms;
create policy "guard: 방 이름 금칙어" on public.rooms as restrictive for insert to authenticated
  with check (not public.doory_bad(name) and not public.doory_bad(bio) and not public.doory_bad(array_to_string(tags, ' ')));
drop policy if exists "guard: 방 이름 고치기 금칙어" on public.rooms;
create policy "guard: 방 이름 고치기 금칙어" on public.rooms as restrictive for update to authenticated using (true)
  with check (not public.doory_bad(name) and not public.doory_bad(bio) and not public.doory_bad(array_to_string(tags, ' ')));
create index if not exists rooms_tags_gin on public.rooms using gin (tags);
