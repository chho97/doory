-- 도어리(doory) Day 2 데이터베이스
-- 수파베이스 SQL Editor에 통째로 붙여 넣고 한 번 실행하면 됩니다.
-- 전제: Authentication → Sign In / Providers 에서 "Allow anonymous sign-ins" 켜기

-- ───────── 방: 한 사람당 한 개, 누구나 구경, 본인만 수정 ─────────
create table if not exists public.rooms (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 10),
  bio        text not null default '' check (char_length(bio) <= 40),
  tags       text[] not null default '{}' check (cardinality(tags) <= 5),
  wall       text not null default 'sky' check (wall in ('sky','pink','mint','lav')),
  floor      text not null default 'wood' check (floor in ('wood','walnut','tile')),
  shirt      integer not null default 16748459,
  hair       integer not null default 3877412,
  items      jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 24),
  photo_path text,
  photo_day  date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists rooms_updated_idx on public.rooms (updated_at desc);

-- ───────── 문 앞 쪽지 ─────────
create table if not exists public.notes (
  id         bigint generated always as identity primary key,
  room       uuid not null references public.rooms(user_id) on delete cascade,
  author     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  who        text not null check (char_length(who) between 1 and 12),
  body       text not null check (char_length(body) between 1 and 40),
  color      text not null default '#fff7a8' check (color in ('#fff7a8','#ffd1dc','#c9f2dd','#e3d9ff')),
  created_at timestamptz not null default now()
);
create index if not exists notes_room_idx on public.notes (room, created_at desc);

-- ───────── 방문(하루 한 번) · 똑똑(한 사람 한 번) ─────────
create table if not exists public.visits (
  room    uuid not null references public.rooms(user_id) on delete cascade,
  visitor uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day     date not null default (now() at time zone 'Asia/Seoul')::date,
  primary key (room, visitor, day),
  check (room <> visitor)
);
create table if not exists public.knocks (
  room       uuid not null references public.rooms(user_id) on delete cascade,
  visitor    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (room, visitor)
);

-- ───────── 행 단위 보안(RLS) ─────────
alter table public.rooms  enable row level security;
alter table public.notes  enable row level security;
alter table public.visits enable row level security;
alter table public.knocks enable row level security;

create policy "rooms: 누구나 구경" on public.rooms for select to anon, authenticated using (true);
create policy "rooms: 내 방 만들기" on public.rooms for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "rooms: 내 방 고치기" on public.rooms for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "rooms: 내 방 지우기" on public.rooms for delete to authenticated using ((select auth.uid()) = user_id);

create policy "notes: 누구나 읽기" on public.notes for select to anon, authenticated using (true);
create policy "notes: 내 이름으로 붙이기" on public.notes for insert to authenticated with check ((select auth.uid()) = author);
create policy "notes: 쓴 사람이나 방 주인이 떼기" on public.notes for delete to authenticated using ((select auth.uid()) = author or (select auth.uid()) = room);

create policy "visits: 세기용 읽기" on public.visits for select to anon, authenticated using (true);
create policy "visits: 내 방문만 기록" on public.visits for insert to authenticated with check ((select auth.uid()) = visitor);

create policy "knocks: 세기용 읽기" on public.knocks for select to anon, authenticated using (true);
create policy "knocks: 내 똑똑만 기록" on public.knocks for insert to authenticated with check ((select auth.uid()) = visitor);

-- ───────── Data API 노출(새 표는 자동 노출이 안 됨) ─────────
grant usage on schema public to anon, authenticated;
grant select on public.rooms, public.notes, public.visits, public.knocks to anon, authenticated;
grant insert, update, delete on public.rooms to authenticated;
grant insert, delete on public.notes to authenticated;
grant insert on public.visits, public.knocks to authenticated;

-- updated_at 자동 갱신
create or replace function public.touch_updated_at() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists rooms_touch on public.rooms;
create trigger rooms_touch before update on public.rooms for each row execute function public.touch_updated_at();

-- 내 방 문에 쪽지가 붙으면 바로 알림(실시간)
alter publication supabase_realtime add table public.notes;

-- ───────── 오늘의 한 장 사진 저장소 ─────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "photos: 내 폴더에 올리기" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: 내 폴더 읽기" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: 내 폴더 덮어쓰기" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
