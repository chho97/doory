-- 도어리 035: 올해의 다짐 타임캡슐(나만 보기, 한 해 한 줄)
create table if not exists public.vows (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  year int not null,
  body text not null check (char_length(body) between 1 and 60),
  created_at timestamptz not null default now(),
  primary key (user_id, year)
);
alter table public.vows enable row level security;
drop policy if exists "vows: 나만 보기" on public.vows;
create policy "vows: 나만 보기" on public.vows for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "vows: 나만 쓰기" on public.vows;
create policy "vows: 나만 쓰기" on public.vows for insert to authenticated with check ((select auth.uid()) = user_id and not public.doory_bad(body));
drop policy if exists "vows: 나만 고치기" on public.vows;
create policy "vows: 나만 고치기" on public.vows for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and not public.doory_bad(body));
drop policy if exists "vows: 나만 지우기" on public.vows;
create policy "vows: 나만 지우기" on public.vows for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.vows to authenticated;
