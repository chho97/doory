-- 도어리 043: 꾸밈 저장 칸·가구 세트를 계정에 보관(나만 봄)
create table if not exists public.keepbox (
  uid uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 60000),
  updated_at timestamptz not null default now()
);
alter table public.keepbox enable row level security;
revoke all on public.keepbox from anon, authenticated;
grant select, insert, update on public.keepbox to authenticated;
drop policy if exists "keepbox: 내 것 보기" on public.keepbox;
create policy "keepbox: 내 것 보기" on public.keepbox for select to authenticated using (uid = (select auth.uid()));
drop policy if exists "keepbox: 내 것 만들기" on public.keepbox;
create policy "keepbox: 내 것 만들기" on public.keepbox for insert to authenticated with check (uid = (select auth.uid()));
drop policy if exists "keepbox: 내 것 고치기" on public.keepbox;
create policy "keepbox: 내 것 고치기" on public.keepbox for update to authenticated using (uid = (select auth.uid())) with check (uid = (select auth.uid()));
select count(*) as pols from pg_policies where tablename = 'keepbox';
