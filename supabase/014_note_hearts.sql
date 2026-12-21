-- 도어리 014: 방명록 쪽지에 하트
create table if not exists public.note_hearts (
  note_id bigint not null references public.notes(id) on delete cascade,
  liker uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (note_id, liker)
);
alter table public.note_hearts enable row level security;
drop policy if exists "note_hearts: 누구나 세기" on public.note_hearts;
create policy "note_hearts: 누구나 세기" on public.note_hearts for select to anon, authenticated using (true);
drop policy if exists "note_hearts: 내 하트" on public.note_hearts;
create policy "note_hearts: 내 하트" on public.note_hearts for insert to authenticated with check ((select auth.uid()) = liker);
drop policy if exists "note_hearts: 내 하트 취소" on public.note_hearts;
create policy "note_hearts: 내 하트 취소" on public.note_hearts for delete to authenticated using ((select auth.uid()) = liker);
grant select on public.note_hearts to anon, authenticated;
grant insert, delete on public.note_hearts to authenticated;
