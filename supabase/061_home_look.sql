-- 도어리 061: 우리 집 바깥 꾸미기와 초인종
alter table public.homes add column if not exists look jsonb not null default '{}'::jsonb;
drop function if exists public.town_homes();
create function public.town_homes() returns table (spot text, uid uuid, name text, shirt int, hair int, wear jsonb, locked boolean, taken_at timestamptz, look jsonb) language sql stable security definer set search_path = '' as $$
  select h.spot, case when b.x then null else h.uid end, case when b.x then null else left(r.name, 12) end, r.shirt::int, r.hair::int,
    case when b.x then null else (select e - 'st' - 'voice' - 'bday' - 'greet' - 'outfits' - 'dv' from jsonb_array_elements(case when jsonb_typeof(r.items) = 'array' then r.items else '[]'::jsonb end) e where e->>'type' = '_wear' limit 1) end,
    h.uid is not null and (b.x or not doory_private.room_ok(h.uid)), h.taken_at, h.look
  from public.homes h left join public.rooms r on r.user_id = h.uid cross join lateral (select h.uid is not null and (doory_private.blocked_by(h.uid) or doory_private.reports_of('room', h.uid::text) >= 3) as x) b order by h.spot $$;
create or replace function public.home_take(p_spot text) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); o uuid; had boolean; lk jsonb;
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms where user_id = me) then raise exception 'need_room'; end if;
  perform pg_advisory_xact_lock(59001);
  select h.uid into o from public.homes h where h.spot = p_spot for update; if not found then raise exception 'no_spot'; end if;
  if o = me then return p_spot; end if; if o is not null then raise exception 'taken'; end if;
  select h.look into lk from public.homes h where h.uid = me; had := found;
  if had and (select count(*) from doory_private.home_moves m where m.uid = me and m.at > now() - interval '1 day') >= 3 then raise exception 'enough'; end if;
  update public.homes h set uid = null, taken_at = null, look = '{}'::jsonb where h.uid = me; update public.homes h set uid = me, taken_at = now(), look = coalesce(lk, '{}'::jsonb) where h.spot = p_spot;
  if had then insert into doory_private.home_moves (uid) values (me); delete from doory_private.home_moves m where m.at < now() - interval '2 days'; end if; return p_spot;
end $$;
create or replace function doory_private.home_gone() returns trigger language plpgsql security definer set search_path = '' as $$ begin if new.uid is null then new.look := '{}'::jsonb; new.taken_at := null; end if; return new; end $$;
revoke all on function doory_private.home_gone() from public, anon, authenticated;
drop trigger if exists home_gone on public.homes; create trigger home_gone before update on public.homes for each row execute function doory_private.home_gone();
create or replace function public.home_look(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); o jsonb := '{}'::jsonb; k text;
begin
  if me is null then raise exception 'login'; end if; if p is null or jsonb_typeof(p) <> 'object' then raise exception 'bad'; end if;
  foreach k in array array['w','r','d'] loop if p ? k then if coalesce(p->>k, '') !~ '^[0-9]$' then raise exception 'bad'; end if; o := o || jsonb_build_object(k, (p->>k)::int); end if; end loop;
  if p ? 'h' then if p->>'h' not in ('none','wreath','ribbon','star','lantern') then raise exception 'bad'; end if; o := o || jsonb_build_object('h', p->>'h'); end if;
  if p ? 'f' then if p->>'f' not in ('none','snowman','pots','bike','cat','gifts','bench') then raise exception 'bad'; end if; o := o || jsonb_build_object('f', p->>'f'); end if;
  if p ? 'l' then if p->'l' not in ('true'::jsonb, 'false'::jsonb) then raise exception 'bad'; end if; o := o || jsonb_build_object('l', p->'l'); end if;
  update public.homes h set look = o where h.uid = me; if not found then raise exception 'no_home'; end if; return o;
end $$;
create table if not exists public.home_bells (id bigint generated always as identity primary key, a uuid not null references public.rooms(user_id) on delete cascade, b uuid not null references public.rooms(user_id) on delete cascade, at timestamptz not null default now(), check (a <> b));
create index if not exists home_bells_b on public.home_bells (b, at desc); create index if not exists home_bells_a on public.home_bells (a, at desc);
alter table public.home_bells enable row level security; revoke all on public.home_bells from public, anon, authenticated; grant select on public.home_bells to authenticated;
drop policy if exists "초인종: 내 집 것만" on public.home_bells; create policy "초인종: 내 집 것만" on public.home_bells for select to authenticated using (b = (select auth.uid()));
create or replace function public.home_bell(p_to uuid) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms where user_id = me) then raise exception 'need_room'; end if;
  if p_to = me or not exists (select 1 from public.homes h where h.uid = p_to) or doory_private.blocked_by(p_to) then raise exception 'no_home'; end if;
  perform pg_advisory_xact_lock(hashtext('bell' || me::text));
  if exists (select 1 from public.home_bells q where q.a = me and q.b = p_to and q.at > now() - interval '1 hour') then raise exception 'again'; end if;
  if (select count(*) from public.home_bells q where q.a = me and q.at > now() - interval '1 day') >= 40 then raise exception 'enough'; end if;
  insert into public.home_bells (a, b) values (me, p_to);
end $$;
revoke all on function public.town_homes(), public.home_take(text), public.home_look(jsonb), public.home_bell(uuid) from public, anon; grant execute on function public.town_homes() to anon, authenticated; grant execute on function public.home_take(text), public.home_look(jsonb), public.home_bell(uuid) to authenticated;
select count(*) as homes, count(*) filter (where look = '{}'::jsonb) as plain, (select count(*) from pg_policies where tablename = 'home_bells') as pol from public.homes;
