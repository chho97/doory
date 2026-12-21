-- 도어리 017: 손님이 화분에 물·어항에 먹이 주기 기록(하루 한 번씩)
create table if not exists public.cares (
  room uuid not null references public.rooms(user_id) on delete cascade,
  author uuid not null default auth.uid() references auth.users(id) on delete cascade,
  who text not null check (char_length(who) between 1 and 12),
  kind text not null check (kind in ('water','feed')),
  day date not null default ((now() at time zone 'Asia/Seoul')::date),
  created_at timestamptz not null default now(),
  primary key (room, author, kind, day)
);
alter table public.cares enable row level security;
drop policy if exists "cares: 방 주인과 쓴 사람만 보기" on public.cares;
create policy "cares: 방 주인과 쓴 사람만 보기" on public.cares for select to authenticated using ((select auth.uid()) in (room, author));
drop policy if exists "cares: 남의 방에 하루 한 번" on public.cares;
create policy "cares: 남의 방에 하루 한 번" on public.cares for insert to authenticated
  with check ((select auth.uid()) = author and room <> author and day = (now() at time zone 'Asia/Seoul')::date
    and not exists (select 1 from public.blocks b where b.blocker = cares.room and b.blocked = (select auth.uid())));
grant select, insert on public.cares to authenticated;
alter publication supabase_realtime add table public.cares;
