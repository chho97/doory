-- 도어리 039: 사랑방 여러 개 — 주제, 비밀번호, 초대. 7일 동안 조용하면 지움. 표는 직접 못 보고 함수로만 다룸
create table if not exists public.salon_rooms (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 16),
  topic text not null default '' check (char_length(topic) <= 40),
  locked boolean not null default false,
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now()
);
create index if not exists salon_rooms_owner_idx on public.salon_rooms (owner);
create table if not exists public.salon_members (
  room uuid not null references public.salon_rooms(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  added_at timestamptz not null default now(), primary key (room, uid)
);
create index if not exists salon_members_uid_idx on public.salon_members (uid);
create table if not exists public.salon_seats (
  uid uuid primary key references auth.users(id) on delete cascade,
  room uuid references public.salon_rooms(id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists salon_seats_room_idx on public.salon_seats (room, at);
create table if not exists doory_private.salon_keys (room uuid primary key references public.salon_rooms(id) on delete cascade, pw text, chan uuid not null default gen_random_uuid());
create table if not exists doory_private.salon_tries (uid uuid not null, room uuid not null, at timestamptz not null default now());
create index if not exists salon_tries_idx on doory_private.salon_tries (room, at);
alter table public.salon_rooms enable row level security;
alter table public.salon_members enable row level security;
alter table public.salon_seats enable row level security;
alter table doory_private.salon_keys enable row level security;
alter table doory_private.salon_tries enable row level security;
revoke all on public.salon_rooms, public.salon_members, public.salon_seats from anon, authenticated;
revoke all on doory_private.salon_keys, doory_private.salon_tries from public, anon, authenticated;

alter table public.salon_msgs add column if not exists room uuid references public.salon_rooms(id) on delete cascade;
create index if not exists salon_msgs_room_idx on public.salon_msgs (room, id desc);

-- 이 방의 대화를 볼 수 있나(모두의 방은 누구나, 잠긴 방은 주인·들어온 사람만, 주인이 차단한 사람은 안 됨)
create or replace function doory_private.salon_can(r uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select r is null or exists (select 1 from public.salon_rooms s where s.id = r
    and (not s.locked or s.owner = (select auth.uid()) or exists (select 1 from public.salon_members m where m.room = r and m.uid = (select auth.uid())))
    and not exists (select 1 from public.blocks b where b.blocker = s.owner and b.blocked = (select auth.uid())))
$$;
revoke all on function doory_private.salon_can(uuid) from public;
grant execute on function doory_private.salon_can(uuid) to anon, authenticated;

drop policy if exists "salon: 누구나 읽기" on public.salon_msgs;
create policy "salon: 누구나 읽기" on public.salon_msgs for select to anon, authenticated using (created_at > now() - interval '3 days' and doory_private.salon_can(room));
drop policy if exists "salon: 내 말 하기" on public.salon_msgs;
create policy "salon: 내 말 하기" on public.salon_msgs for insert to authenticated with check ((select auth.uid()) = author and not public.doory_bad(body) and doory_private.salon_can(room));
grant insert (room) on public.salon_msgs to authenticated;
create or replace function doory_private.salon_after() returns trigger language plpgsql security definer set search_path = '' as $$
begin if new.room is not null then update public.salon_rooms set last_at = now() where id = new.room; end if; return null; end $$;
revoke all on function doory_private.salon_after() from public, anon, authenticated;
drop trigger if exists salon_after on public.salon_msgs;
create trigger salon_after after insert on public.salon_msgs for each row execute function doory_private.salon_after();

create or replace function public.salon_list(p_only uuid default null)
returns table (id uuid, title text, topic text, locked boolean, mine boolean, joined boolean, owner uuid, owner_name text, n integer, last_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select null::uuid, '모두의 방', '', false, false, true, null::uuid, '', (select count(*)::int from public.salon_seats t where t.room is null and t.at > now() - interval '150 seconds'), now() where p_only is null
  union all
  (select s.id, s.title, s.topic, s.locked, s.owner = (select auth.uid()), s.owner = (select auth.uid()) or exists (select 1 from public.salon_members m where m.room = s.id and m.uid = (select auth.uid())),
    s.owner, coalesce((select r.name from public.rooms r where r.user_id = s.owner), ''),
    (select count(*)::int from public.salon_seats t where t.room = s.id and t.at > now() - interval '150 seconds') as cnt, s.last_at
  from public.salon_rooms s
  where (p_only is null or s.id = p_only) and s.last_at > now() - interval '7 days'
    and (s.owner = (select auth.uid()) or doory_private.reports_of('salonroom', s.id::text) < 3)
    and not exists (select 1 from public.blocks b where b.blocker = s.owner and b.blocked = (select auth.uid()))
  order by cnt desc, s.last_at desc limit 60)
$$;

create or replace function public.salon_make(p_title text, p_topic text, p_pw text) returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); rid uuid; t text := btrim(coalesce(p_title, '')); o text := btrim(coalesce(p_topic, '')); w text := nullif(btrim(coalesce(p_pw, '')), '');
begin
  if me is null then raise exception 'login'; end if;
  if not exists (select 1 from public.rooms r where r.user_id = me) then raise exception 'need_room'; end if;
  if char_length(t) not between 1 and 16 or char_length(o) > 40 then raise exception 'length'; end if;
  if w is not null and char_length(w) not between 4 and 20 then raise exception 'pw_length'; end if;
  if public.doory_bad(t) or public.doory_bad(o) then raise exception 'bad_words'; end if;
  perform pg_advisory_xact_lock(hashtext('salon:' || me::text));
  delete from public.salon_rooms s where s.last_at < now() - interval '7 days';
  if (select count(*) from public.salon_rooms s where s.owner = me) >= 3 then raise exception 'too_many'; end if;
  insert into public.salon_rooms (owner, title, topic, locked) values (me, t, o, w is not null) returning salon_rooms.id into rid;
  insert into doory_private.salon_keys (room, pw) values (rid, case when w is null then null else extensions.crypt(w, extensions.gen_salt('bf', 8)) end);
  return rid;
end $$;

-- 들어가기: ok / need_pw / wrong / slow / gone. chan은 실시간 통로 이름(잠긴 방은 들어온 사람만 앎)
create or replace function public.salon_enter(p_room uuid, p_pw text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); s record; k record;
begin
  if me is null then raise exception 'login'; end if;
  select * into s from public.salon_rooms r where r.id = p_room and r.last_at > now() - interval '7 days';
  if not found or exists (select 1 from public.blocks b where b.blocker = s.owner and b.blocked = me) then return jsonb_build_object('r', 'gone'); end if;
  select * into k from doory_private.salon_keys x where x.room = p_room;
  if doory_private.salon_can(p_room) then return jsonb_build_object('r', 'ok', 'chan', k.chan); end if;
  if nullif(btrim(coalesce(p_pw, '')), '') is null then return jsonb_build_object('r', 'need_pw'); end if;
  delete from doory_private.salon_tries t where t.at < now() - interval '1 hour';
  if (select count(*) from doory_private.salon_tries t where t.uid = me and t.at > now() - interval '5 minutes') >= 5
    or (select count(*) from doory_private.salon_tries t where t.room = p_room) >= 60 then return jsonb_build_object('r', 'slow'); end if;
  if k.pw is null or k.pw <> extensions.crypt(btrim(p_pw), k.pw) then
    insert into doory_private.salon_tries (uid, room) values (me, p_room); return jsonb_build_object('r', 'wrong'); end if;
  insert into public.salon_members (room, uid) values (p_room, me) on conflict do nothing;
  return jsonb_build_object('r', 'ok', 'chan', k.chan);
end $$;

-- 고치기(주인만). p_lock: keep 그대로 / set 새 비밀번호 / off 풀기. 비밀번호를 바꾸면 들어와 있던 사람도 다시 넣어야 함
create or replace function public.salon_edit(p_room uuid, p_title text, p_topic text, p_lock text, p_pw text default null) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); t text := btrim(coalesce(p_title, '')); o text := btrim(coalesce(p_topic, '')); w text := btrim(coalesce(p_pw, ''));
begin
  if me is null or not exists (select 1 from public.salon_rooms s where s.id = p_room and s.owner = me) then raise exception 'not_owner'; end if;
  if char_length(t) not between 1 and 16 or char_length(o) > 40 then raise exception 'length'; end if;
  if public.doory_bad(t) or public.doory_bad(o) then raise exception 'bad_words'; end if;
  update public.salon_rooms s set title = t, topic = o where s.id = p_room;
  if p_lock = 'set' then
    if char_length(w) not between 4 and 20 then raise exception 'pw_length'; end if;
    update doory_private.salon_keys k set pw = extensions.crypt(w, extensions.gen_salt('bf', 8)), chan = gen_random_uuid() where k.room = p_room;
    update public.salon_rooms s set locked = true where s.id = p_room; delete from public.salon_members m where m.room = p_room; delete from public.salon_seats x where x.room = p_room and x.uid <> me;
  elsif p_lock = 'off' then
    update doory_private.salon_keys k set pw = null where k.room = p_room; update public.salon_rooms s set locked = false where s.id = p_room;
  end if;
end $$;
create or replace function public.salon_drop(p_room uuid) returns void language plpgsql security definer set search_path = '' as $$
begin delete from public.salon_rooms s where s.id = p_room and s.owner = (select auth.uid()); if not found then raise exception 'not_owner'; end if; end $$;

-- 앉은 자리(지금 몇 명인지 세기)
create or replace function public.salon_seat(p_room uuid default null) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null or not doory_private.salon_can(p_room) then return; end if;
  insert into public.salon_seats (uid, room, at) values (me, p_room, now()) on conflict (uid) do update set room = excluded.room, at = now();
end $$;
create or replace function public.salon_leave() returns void language sql security definer set search_path = '' as $$ delete from public.salon_seats t where t.uid = (select auth.uid()) $$;

-- 열쇠친구 초대: 1:1 대화로 초대장이 가고, 잠긴 방이면 비밀번호 없이 들어올 수 있음(잠긴 방은 주인만 초대)
create or replace function public.salon_invite(p_room uuid, p_to uuid) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); s record;
begin
  if me is null then raise exception 'login'; end if;
  select * into s from public.salon_rooms r where r.id = p_room;
  if not found or not doory_private.salon_can(p_room) then raise exception 'gone'; end if;
  if s.locked and s.owner <> me then raise exception 'not_owner'; end if;
  insert into public.dms (target, body) values (p_to, '[초대:' || p_room::text || '] ' || s.title);
  if s.locked then insert into public.salon_members (room, uid) values (p_room, p_to) on conflict do nothing; end if;
end $$;

-- 미니미 두고 가기: 놀러 온 사람이 말풍선과 함께 자기 미니미를 7일 동안 세워 둠(방마다 8명까지)
create table if not exists public.stays (
  room uuid not null references public.rooms(user_id) on delete cascade,
  author uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null default '' check (char_length(body) <= 20),
  x real not null default 0 check (x between -5 and 5), z real not null default 0 check (z between -5 and 5),
  name text not null default '', shirt integer, hair integer, wear jsonb not null default '{}',
  created_at timestamptz not null default now(), primary key (room, author), check (room <> author)
);
create index if not exists stays_author_idx on public.stays (author);
alter table public.stays enable row level security;
create or replace function doory_private.stay_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r record;
begin
  if me is null then raise exception 'login'; end if;
  select * into r from public.rooms q where q.user_id = me; if not found then raise exception 'need_room'; end if;
  if exists (select 1 from public.blocks b where b.blocker = new.room and b.blocked = me) then raise exception 'blocked'; end if;
  new.author := me; new.created_at := now(); new.body := btrim(new.body); new.name := left(r.name, 12); new.shirt := r.shirt; new.hair := r.hair;
  new.wear := coalesce((select jsonb_strip_nulls(jsonb_build_object('hat', e->'hat', 'glasses', e->'glasses', 'top', e->'top', 'shoes', e->'shoes', 'hairStyle', e->'hairStyle', 'eyes', e->'eyes', 'mouth', e->'mouth', 'size', e->'size')) from jsonb_array_elements(r.items) e where e->>'type' = '_wear' limit 1), '{}');
  delete from public.stays s where s.room = new.room and s.created_at < now() - interval '7 days';
  delete from public.stays s where s.room = new.room and s.author <> me and s.author in (select t.author from public.stays t where t.room = new.room and t.author <> me order by t.created_at desc offset 7);
  return new;
end $$;
revoke all on function doory_private.stay_before() from public, anon, authenticated;
drop trigger if exists stay_before on public.stays;
create trigger stay_before before insert on public.stays for each row execute function doory_private.stay_before();
drop policy if exists "stays: 누구나 보기" on public.stays;
create policy "stays: 누구나 보기" on public.stays for select to anon, authenticated using (created_at > now() - interval '7 days' and (author = (select auth.uid()) or doory_private.reports_of('stay', room::text || ':' || author::text) < 3));
drop policy if exists "stays: 두고 가기" on public.stays;
create policy "stays: 두고 가기" on public.stays for insert to authenticated with check ((select auth.uid()) = author and not public.doory_bad(body));
drop policy if exists "stays: 두고 간 사람이나 방 주인이 보내기" on public.stays;
create policy "stays: 두고 간 사람이나 방 주인이 보내기" on public.stays for delete to authenticated using ((select auth.uid()) = author or (select auth.uid()) = room);
revoke all on public.stays from anon, authenticated;
grant select on public.stays to anon, authenticated; grant insert (room, body, x, z), delete on public.stays to authenticated;
revoke all on function public.salon_list(uuid), public.salon_make(text, text, text), public.salon_enter(uuid, text), public.salon_edit(uuid, text, text, text, text), public.salon_drop(uuid), public.salon_seat(uuid), public.salon_leave(), public.salon_invite(uuid, uuid) from public, anon, authenticated;
grant execute on function public.salon_list(uuid) to anon, authenticated;
grant execute on function public.salon_make(text, text, text), public.salon_enter(uuid, text), public.salon_edit(uuid, text, text, text, text), public.salon_drop(uuid), public.salon_seat(uuid), public.salon_leave(), public.salon_invite(uuid, uuid) to authenticated;
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon','dm','salonroom','stay'));
notify pgrst, 'reload schema';
select (select count(*) from pg_proc where proname like 'salon\_%') as fns, (select count(*) from public.salon_list()) as list_rows, (select count(*) from pg_policies where tablename='salon_msgs') as pols;
