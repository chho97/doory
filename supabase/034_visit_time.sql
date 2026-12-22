-- 도어리 034: 방문 시각 기록(새해 첫 손님 표시용)
alter table public.visits add column if not exists at timestamptz not null default now();
