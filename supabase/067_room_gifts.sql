-- 도어리 067: 친구 방에 놓고 가는 선물(누가 언제 왜 줬는지 남아요)
create table if not exists public.room_gifts (id uuid primary key default gen_random_uuid(), room uuid not null references public.rooms(user_id) on delete cascade, author uuid references public.rooms(user_id) on delete set null, name text not null check (char_length(name) between 1 and 12), kind text not null check (kind in ('plant','cactus','fishbowl','cushion','cake','globe','lamp','guitar','starrug','soban','beanbag','easel')), body text not null default '' check (char_length(body) <= 40), opened_at timestamptz, created_at timestamptz not null default now(), check (author is distinct from room));
create index if not exists room_gifts_room on public.room_gifts (room, created_at desc); create index if not exists room_gifts_author on public.room_gifts (author, created_at desc);
alter table public.room_gifts enable row level security; revoke all on public.room_gifts from public, anon, authenticated;
create or replace function public.room_gifts_of(p_room uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'by', g.author, 'who', g.name, 'at', g.created_at, 'open', g.opened_at is not null, 'kind', case when g.opened_at is not null or g.author = (select auth.uid()) then g.kind end, 'body', case when g.opened_at is not null or g.author = (select auth.uid()) then g.body end) order by g.created_at desc), '[]'::jsonb)
  from (select * from public.room_gifts x where x.room = p_room and (x.author is null or not doory_private.blocked_by(x.author)) order by x.created_at desc limit 60) g where doory_private.room_ok(p_room) $$;
create or replace function public.room_gift_send(p_room uuid, p_kind text, p_body text) returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r record; i uuid; b text := btrim(coalesce(p_body, ''));
begin
  if me is null then raise exception 'login'; end if; select left(q.name, 12) as name into r from public.rooms q where q.user_id = me; if not found then raise exception 'need_room'; end if;
  if p_room is null or p_room = me or not exists (select 1 from public.rooms q where q.user_id = p_room) or not doory_private.room_ok(p_room) then raise exception 'no_room'; end if;
  if exists (select 1 from public.blocks k where (k.blocker = p_room and k.blocked = me) or (k.blocker = me and k.blocked = p_room)) then raise exception 'blocked'; end if;
  if char_length(b) > 40 then raise exception 'long'; end if; if b <> '' and public.doory_bad(b) then raise exception 'bad_words'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 67));
  if exists (select 1 from public.room_gifts g where g.room = p_room and g.author = me and (g.created_at at time zone 'Asia/Seoul')::date = (now() at time zone 'Asia/Seoul')::date) then raise exception 'again'; end if;
  if (select count(*) from public.room_gifts g where g.author = me and g.created_at > now() - interval '1 day') >= 6 then raise exception 'enough'; end if;
  if (select count(*) from public.room_gifts g where g.room = p_room and g.opened_at is null) >= 20 then raise exception 'full'; end if;
  insert into public.room_gifts (room, author, name, kind, body) values (p_room, me, r.name, p_kind, b) returning id into i; return i;
end $$;
create or replace function public.room_gift_open(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); g public.room_gifts;
begin
  if me is null then raise exception 'login'; end if; update public.room_gifts x set opened_at = coalesce(x.opened_at, now()) where x.id = p_id and x.room = me returning * into g; if not found then raise exception 'no_gift'; end if;
  return jsonb_build_object('id', g.id, 'by', g.author, 'who', g.name, 'at', g.created_at, 'open', true, 'kind', g.kind, 'body', g.body);
end $$;
create or replace function public.room_gift_drop(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin if me is null then raise exception 'login'; end if; delete from public.room_gifts x where x.id = p_id and (x.room = me or (x.author = me and x.opened_at is null)); if not found then raise exception 'no_gift'; end if; end $$;
revoke all on function public.room_gifts_of(uuid), public.room_gift_send(uuid, text, text), public.room_gift_open(uuid), public.room_gift_drop(uuid) from public, anon;
grant execute on function public.room_gifts_of(uuid) to anon, authenticated; grant execute on function public.room_gift_send(uuid, text, text), public.room_gift_open(uuid), public.room_gift_drop(uuid) to authenticated;
select (select count(*) from public.room_gifts) as gifts, (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'room_gift%') as fn;
create or replace function doory_private.gift_left() returns trigger language plpgsql security definer set search_path = '' as $$ begin if new.author is null and old.author is not null then new.name := '떠난 이웃'; new.body := ''; end if; return new; end $$;
revoke all on function doory_private.gift_left() from public, anon, authenticated;
drop trigger if exists gift_left on public.room_gifts; create trigger gift_left before update on public.room_gifts for each row execute function doory_private.gift_left();
select count(*) as trg from pg_trigger where tgname = 'gift_left';
