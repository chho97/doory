-- 도어리 Day 4: BGM · 오늘의 기분 · 다이어리 · 일촌평
alter table public.rooms add column if not exists bgm text not null default 'lofi'
  check (bgm in ('off','lofi','citypop','chip','piano','rain','dream'));
alter table public.rooms add column if not exists mood text not null default ''
  check (char_length(mood) <= 20);

-- ───────── 다이어리: 방 주인이 쓰는 짧은 일기, 누구나 읽기 ─────────
create table if not exists public.diaries (
  id         bigint generated always as identity primary key,
  owner      uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 300),
  mood       text not null default '' check (char_length(mood) <= 20),
  created_at timestamptz not null default now()
);
create index if not exists diaries_owner_idx on public.diaries (owner, created_at desc);
alter table public.diaries enable row level security;
create policy "diaries: 누구나 읽기" on public.diaries for select to anon, authenticated using (true);
create policy "diaries: 내 일기 쓰기" on public.diaries for insert to authenticated with check ((select auth.uid()) = owner);
create policy "diaries: 내 일기 지우기" on public.diaries for delete to authenticated using ((select auth.uid()) = owner);
grant select on public.diaries to anon, authenticated;
grant insert, delete on public.diaries to authenticated;

-- ───────── 일촌평: 일촌만 남기는 한 줄 평, 한 사람당 하나 ─────────
create table if not exists public.pyeongs (
  room       uuid not null references public.rooms(user_id) on delete cascade,
  author     uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 12),
  body       text not null check (char_length(body) between 1 and 30),
  created_at timestamptz not null default now(),
  primary key (room, author),
  check (room <> author)
);
alter table public.pyeongs enable row level security;
create policy "pyeongs: 누구나 읽기" on public.pyeongs for select to anon, authenticated using (true);
create policy "pyeongs: 일촌만 쓰기" on public.pyeongs for insert to authenticated with check (
  (select auth.uid()) = author and exists (
    select 1 from public.ilchons i where i.status = 'accepted'
      and ((i.requester = author and i.target = room) or (i.requester = room and i.target = author))));
create policy "pyeongs: 일촌만 고치기" on public.pyeongs for update to authenticated
  using ((select auth.uid()) = author)
  with check ((select auth.uid()) = author and exists (
    select 1 from public.ilchons i where i.status = 'accepted'
      and ((i.requester = author and i.target = room) or (i.requester = room and i.target = author))));
create policy "pyeongs: 쓴 사람이나 방 주인이 지우기" on public.pyeongs for delete to authenticated
  using ((select auth.uid()) in (author, room));
grant select on public.pyeongs to anon, authenticated;
grant insert, update, delete on public.pyeongs to authenticated;
