-- 도어리 Day 3: 일촌 + 사진첩
-- ───────── 일촌: 신청 → 수락, 서로 부르는 일촌명 ─────────
create table if not exists public.ilchons (
  requester      uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  target         uuid not null references public.rooms(user_id) on delete cascade,
  status         text not null default 'pending' check (status in ('pending','accepted')),
  requester_name text not null default '' check (char_length(requester_name) <= 10), -- 신청한 사람이 상대를 부르는 이름
  target_name    text not null default '' check (char_length(target_name) <= 10),    -- 받은 사람이 상대를 부르는 이름
  created_at     timestamptz not null default now(),
  accepted_at    timestamptz,
  primary key (requester, target),
  check (requester <> target)
);
create index if not exists ilchons_target_idx on public.ilchons (target, status);
alter table public.ilchons enable row level security;

-- 맺어진 일촌은 누구나 볼 수 있고, 신청 중인 건 당사자 둘만 봄
create policy "ilchons: 보기" on public.ilchons for select to anon, authenticated
  using (status = 'accepted' or (select auth.uid()) in (requester, target));
-- 신청은 내 이름으로, 대기 상태로만
create policy "ilchons: 신청" on public.ilchons for insert to authenticated
  with check ((select auth.uid()) = requester and status = 'pending' and accepted_at is null);
-- 수락은 받은 사람만
create policy "ilchons: 수락" on public.ilchons for update to authenticated
  using ((select auth.uid()) = target)
  with check ((select auth.uid()) = target);
-- 끊기·거절은 둘 중 누구나
create policy "ilchons: 끊기" on public.ilchons for delete to authenticated
  using ((select auth.uid()) in (requester, target));

-- 수락할 때 신청자 쪽 값은 못 바꾸게 막음
create or replace function public.ilchon_guard() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.requester <> old.requester or new.target <> old.target or new.requester_name <> old.requester_name or new.created_at <> old.created_at then
    raise exception '바꿀 수 없는 값이에요';
  end if;
  if new.status = 'accepted' and old.status <> 'accepted' then new.accepted_at := now(); end if;
  return new;
end $$;
drop trigger if exists ilchons_guard on public.ilchons;
create trigger ilchons_guard before update on public.ilchons for each row execute function public.ilchon_guard();

grant select on public.ilchons to anon, authenticated;
grant insert, update, delete on public.ilchons to authenticated;

-- ───────── 사진첩: 지난 '오늘의 한 장' 모음 ─────────
create table if not exists public.photos (
  id         bigint generated always as identity primary key,
  owner      uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  path       text not null check (path like owner::text || '/%'),
  day        date not null default (now() at time zone 'Asia/Seoul')::date,
  created_at timestamptz not null default now()
);
create index if not exists photos_owner_idx on public.photos (owner, created_at desc);
alter table public.photos enable row level security;
create policy "photos 표: 누구나 구경" on public.photos for select to anon, authenticated using (true);
create policy "photos 표: 내 사진만 기록" on public.photos for insert to authenticated with check ((select auth.uid()) = owner);
create policy "photos 표: 내 사진만 지우기" on public.photos for delete to authenticated using ((select auth.uid()) = owner);
grant select on public.photos to anon, authenticated;
grant insert, delete on public.photos to authenticated;

-- 일촌 신청이 오면 바로 알림
alter publication supabase_realtime add table public.ilchons;
