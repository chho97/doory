-- 도어리 023: 방 주인이 '방명록은 열쇠친구만'을 켜면, 열쇠친구가 아닌 사람은 쪽지를 못 붙임
drop policy if exists "notes: 열쇠친구만 설정" on public.notes;
create policy "notes: 열쇠친구만 설정" on public.notes as restrictive for insert to authenticated
  with check (
    notes.room = (select auth.uid())
    or not exists (select 1 from public.rooms r where r.user_id = notes.room and r.items @> '[{"type":"_wear","notesFriends":true}]'::jsonb)
    or exists (select 1 from public.ilchons i where i.status = 'accepted'
      and ((i.requester = notes.room and i.target = (select auth.uid())) or (i.target = notes.room and i.requester = (select auth.uid()))))
  );
