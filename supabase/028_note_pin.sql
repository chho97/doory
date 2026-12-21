-- 도어리 028: 방명록 쪽지 고정(방 주인이 하나를 맨 위에)
alter table public.notes add column if not exists pinned boolean not null default false;
grant update (pinned) on public.notes to authenticated;
-- 고치기 권한은 009의 "notes: 방 주인이 답글" 정책(방 주인만)이 그대로 막아 줘요.
create index if not exists notes_pinned_idx on public.notes (room) where pinned;
