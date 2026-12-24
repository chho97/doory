-- 도어리 068: 방에 숨긴 비밀 쪽지(가구 하나에 숨기고 손님이 하루 다섯 번 뒤져서 찾아요) + 방 피드에 보일 숫자
create table if not exists public.room_secrets (room uuid primary key references public.rooms(user_id) on delete cascade, spot text not null check (char_length(spot) between 1 and 24), body text not null check (char_length(body) between 1 and 80), created_at timestamptz not null default now());
create table if not exists public.secret_tries (room uuid not null references public.rooms(user_id) on delete cascade, uid uuid not null references auth.users(id) on delete cascade, day date not null, n int not null default 0, primary key (room, uid, day));
create table if not exists public.secret_finds (room uuid not null references public.rooms(user_id) on delete cascade, uid uuid not null references public.rooms(user_id) on delete cascade, created_at timestamptz not null default now(), primary key (room, uid));
create index if not exists secret_tries_uid on public.secret_tries (uid); create index if not exists secret_finds_uid on public.secret_finds (uid);
alter table public.room_secrets enable row level security; alter table public.secret_tries enable row level security; alter table public.secret_finds enable row level security;
revoke all on public.room_secrets, public.secret_tries, public.secret_finds from public, anon, authenticated;
create or replace function public.secret_info(p_room uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); s public.room_secrets; own boolean; f boolean; here boolean; fs jsonb; n int;
begin
  if not doory_private.room_ok(p_room) then return jsonb_build_object('on', false); end if;
  select * into s from public.room_secrets x where x.room = p_room; if not found then return jsonb_build_object('on', false); end if;
  own := coalesce(p_room = me, false); f := exists (select 1 from public.secret_finds x where x.room = p_room and x.uid = me);
  here := exists (select 1 from public.rooms r where r.user_id = p_room and r.items @> jsonb_build_array(jsonb_build_object('type', s.spot)));
  if not own and doory_private.blocked_by(p_room) then return jsonb_build_object('on', false); end if;
  select coalesce(jsonb_agg(q.name order by q.created_at), '[]'::jsonb) into fs from (select r.name, x.created_at from public.secret_finds x join public.rooms r on r.user_id = x.uid where x.room = p_room order by x.created_at limit 20) q;
  select coalesce(max(t.n), 0) into n from public.secret_tries t where t.room = p_room and t.uid = me and t.day = (now() at time zone 'Asia/Seoul')::date;
  return jsonb_build_object('on', here or own or f, 'here', here, 'found', f, 'left', greatest(0, 5 - n), 'finders', fs, 'body', case when own or f then s.body end, 'spot', case when own or f then s.spot end);
end $$;
create or replace function public.secret_set(p_spot text, p_body text) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); b text := btrim(coalesce(p_body, ''));
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms r where r.user_id = me) then raise exception 'need_room'; end if;
  if b = '' then delete from public.room_secrets x where x.room = me; delete from public.secret_finds x where x.room = me; delete from public.secret_tries x where x.room = me; return; end if;
  if char_length(b) > 80 then raise exception 'long'; end if; if public.doory_bad(b) then raise exception 'bad_words'; end if;
  if left(p_spot, 1) = '_' or not exists (select 1 from public.rooms r where r.user_id = me and r.items @> jsonb_build_array(jsonb_build_object('type', p_spot))) then raise exception 'no_spot'; end if;
  insert into public.room_secrets (room, spot, body) values (me, p_spot, b) on conflict (room) do update set spot = excluded.spot, body = excluded.body, created_at = now();
  delete from public.secret_finds x where x.room = me; delete from public.secret_tries x where x.room = me;
end $$;
create or replace function public.secret_try(p_room uuid, p_spot text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); s public.room_secrets; k int; d date := (now() at time zone 'Asia/Seoul')::date; o int;
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms r where r.user_id = me) then raise exception 'need_room'; end if;
  if p_room = me or not doory_private.room_ok(p_room) or doory_private.blocked_by(p_room) then raise exception 'no_room'; end if;
  select * into s from public.room_secrets x where x.room = p_room; if not found then raise exception 'no_secret'; end if;
  if not exists (select 1 from public.secret_finds x where x.room = p_room and x.uid = me) then
    insert into public.secret_tries as t (room, uid, day, n) values (p_room, me, d, 1) on conflict (room, uid, day) do update set n = t.n + 1 where t.n < 5 returning n into k; if k is null then raise exception 'no_try'; end if;
    if s.spot is distinct from p_spot then return jsonb_build_object('hit', false, 'left', 5 - k); end if;
    insert into public.secret_finds (room, uid) values (p_room, me) on conflict do nothing;
  end if;
  select count(*) into o from public.secret_finds x where x.room = p_room; return jsonb_build_object('hit', true, 'body', s.body, 'order', o, 'left', 0);
end $$;
create or replace function public.room_cards(p_ids uuid[]) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(r.user_id, jsonb_build_object(
    'today', (select count(*) from public.visits v where v.room = r.user_id and v.day = (now() at time zone 'Asia/Seoul')::date),
    'gifts', (select count(*) from public.room_gifts g where g.room = r.user_id and g.opened_at is not null),
    'last', (select jsonb_build_object('who', g.name, 'kind', g.kind, 'at', g.opened_at) from public.room_gifts g where g.room = r.user_id and g.opened_at > now() - interval '7 days' and g.author is not null order by g.opened_at desc limit 1),
    'secret', exists (select 1 from public.room_secrets s where s.room = r.user_id and r.items @> jsonb_build_array(jsonb_build_object('type', s.spot))),
    'found', (select count(*) from public.secret_finds f where f.room = r.user_id))), '{}'::jsonb)
  from public.rooms r where r.user_id = any (p_ids[1:60]) and doory_private.room_ok(r.user_id) $$;
revoke all on function public.secret_info(uuid), public.secret_set(text, text), public.secret_try(uuid, text), public.room_cards(uuid[]) from public, anon;
grant execute on function public.secret_info(uuid), public.secret_set(text, text), public.secret_try(uuid, text), public.room_cards(uuid[]) to authenticated;
grant execute on function public.room_cards(uuid[]) to anon;
select jsonb_typeof(public.room_cards(array(select user_id from public.rooms))) as t, (select count(*) from pg_proc where proname in ('secret_info','secret_set','secret_try','room_cards')) as fn, has_table_privilege('anon','public.room_secrets','select') as leak;
