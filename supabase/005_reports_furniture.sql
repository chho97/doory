-- 도어리 005: 신고, 상점 가구
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('room','post','comment','story')),
  target text not null check (char_length(target) <= 80),
  reason text not null check (reason in ('스팸','욕설·괴롭힘','음란물','폭력·위험','사칭','기타')),
  created_at timestamptz not null default now(),
  unique (reporter, kind, target)
);
alter table public.reports enable row level security;
create policy "reports: 내가 신고" on public.reports for insert to authenticated with check ((select auth.uid()) = reporter);
create policy "reports: 내 신고만 보기" on public.reports for select to authenticated using ((select auth.uid()) = reporter);
grant select, insert on public.reports to authenticated;

insert into public.shop_items (id, kind, name, price) values
  ('furn:neon','furniture','네온사인',35), ('furn:arcade','furniture','오락기',45), ('furn:piano','furniture','업라이트 피아노',60), ('furn:aquarium','furniture','대형 수족관',80)
on conflict (id) do nothing;
