-- 도어리 038: 열쇠친구 1:1 대화(두 사람만 봄, 90일) + 접속 중 표시(열쇠친구에게만)
create table if not exists public.dms (
  id bigint generated always as identity primary key,
  sender uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 200),
  created_at timestamptz not null default now(),
  seen_at timestamptz,
  check (sender <> target)
);
create index if not exists dms_target_idx on public.dms (target, id desc);
create index if not exists dms_sender_idx on public.dms (sender, id desc);
alter table public.dms enable row level security;
create or replace function doory_private.dm_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'login'; end if;
  new.sender := me; new.created_at := now(); new.seen_at := null; new.body := btrim(new.body);
  if not exists (select 1 from public.ilchons i where i.status = 'accepted' and ((i.requester = me and i.target = new.target) or (i.target = me and i.requester = new.target))) then raise exception 'not_friend'; end if;
  if exists (select 1 from public.blocks b where (b.blocker = me and b.blocked = new.target) or (b.blocker = new.target and b.blocked = me)) then raise exception 'not_friend'; end if;
  if exists (select 1 from public.dms d where d.sender = me and d.created_at > now() - interval '1 second') then raise exception 'too_fast'; end if;
  delete from public.dms where created_at < now() - interval '90 days';
  return new;
end $$;
revoke all on function doory_private.dm_before() from public, anon, authenticated;
drop trigger if exists dm_before on public.dms;
create trigger dm_before before insert on public.dms for each row execute function doory_private.dm_before();
drop policy if exists "dms: 두 사람만 보기" on public.dms;
create policy "dms: 두 사람만 보기" on public.dms for select to authenticated using (((select auth.uid()) = sender or (select auth.uid()) = target) and created_at > now() - interval '90 days');
drop policy if exists "dms: 보내기" on public.dms;
create policy "dms: 보내기" on public.dms for insert to authenticated with check ((select auth.uid()) = sender and not public.doory_bad(body));
drop policy if exists "dms: 받은 사람이 읽음 표시" on public.dms;
create policy "dms: 받은 사람이 읽음 표시" on public.dms for update to authenticated using ((select auth.uid()) = target) with check ((select auth.uid()) = target);
drop policy if exists "dms: 내가 보낸 말 지우기" on public.dms;
create policy "dms: 내가 보낸 말 지우기" on public.dms for delete to authenticated using ((select auth.uid()) = sender);
revoke all on public.dms from anon, authenticated;
grant select, delete on public.dms to authenticated;
grant insert (target, body) on public.dms to authenticated;
grant update (seen_at) on public.dms to authenticated;

create table if not exists public.beats (uid uuid primary key default auth.uid() references auth.users(id) on delete cascade, at timestamptz not null default now());
alter table public.beats enable row level security;
create or replace function doory_private.beat_before() returns trigger language plpgsql set search_path = '' as $$ begin new.at := now(); return new; end $$;
revoke all on function doory_private.beat_before() from public, anon, authenticated;
drop trigger if exists beat_before on public.beats;
create trigger beat_before before insert or update on public.beats for each row execute function doory_private.beat_before();
drop policy if exists "beats: 나와 열쇠친구만 보기" on public.beats;
create policy "beats: 나와 열쇠친구만 보기" on public.beats for select to authenticated using ((select auth.uid()) = uid or (
  exists (select 1 from public.ilchons i where i.status = 'accepted' and ((i.requester = (select auth.uid()) and i.target = beats.uid) or (i.target = (select auth.uid()) and i.requester = beats.uid)))
  and not exists (select 1 from public.blocks b where b.blocker = beats.uid and b.blocked = (select auth.uid()))));
drop policy if exists "beats: 내 것 만들기" on public.beats;
create policy "beats: 내 것 만들기" on public.beats for insert to authenticated with check ((select auth.uid()) = uid);
drop policy if exists "beats: 내 것 고치기" on public.beats;
create policy "beats: 내 것 고치기" on public.beats for update to authenticated using ((select auth.uid()) = uid) with check ((select auth.uid()) = uid);
drop policy if exists "beats: 내 것 지우기" on public.beats;
create policy "beats: 내 것 지우기" on public.beats for delete to authenticated using ((select auth.uid()) = uid);
revoke all on public.beats from anon, authenticated;
grant select, insert, update, delete on public.beats to authenticated;
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon','dm'));
do $$ begin alter publication supabase_realtime add table public.dms; exception when duplicate_object then null; end $$;
select tablename, policyname, cmd from pg_policies where tablename in ('dms','beats');
