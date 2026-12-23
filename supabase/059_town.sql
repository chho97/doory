-- 도어리 059: 동네 — 먼저 온 사람이 임자인 집
create table if not exists public.homes (spot text primary key, uid uuid unique references public.rooms(user_id) on delete set null, taken_at timestamptz, color smallint not null default 0 check (color between 0 and 7));
insert into public.homes (spot) select 'a' || f || '0' || n from generate_series(1,3) f, generate_series(1,4) n union all select 'b' || f || '0' || n from generate_series(1,3) f, generate_series(1,4) n union all select 'h' || n from generate_series(1,4) n union all select 'v' || n from generate_series(1,8) n union all select 'r' || n from generate_series(1,2) n on conflict do nothing;
alter table public.homes enable row level security; revoke all on public.homes from public, anon, authenticated;
create table if not exists doory_private.home_moves (uid uuid not null, at timestamptz not null default now()); create index if not exists home_moves_uid on doory_private.home_moves (uid, at);
alter table doory_private.home_moves enable row level security; revoke all on doory_private.home_moves from public, anon, authenticated;
create or replace function public.town_homes() returns table (spot text, uid uuid, name text, shirt int, hair int, wear jsonb, locked boolean, taken_at timestamptz) language sql stable security definer set search_path = '' as $$
  select h.spot, case when b.x then null else h.uid end, case when b.x then null else left(r.name, 12) end, r.shirt::int, r.hair::int,
    case when b.x then null else (select e - 'st' - 'voice' - 'bday' - 'greet' - 'outfits' - 'dv' from jsonb_array_elements(case when jsonb_typeof(r.items) = 'array' then r.items else '[]'::jsonb end) e where e->>'type' = '_wear' limit 1) end,
    h.uid is not null and (b.x or not doory_private.room_ok(h.uid)), h.taken_at
  from public.homes h left join public.rooms r on r.user_id = h.uid cross join lateral (select h.uid is not null and (doory_private.blocked_by(h.uid) or doory_private.reports_of('room', h.uid::text) >= 3) as x) b order by h.spot $$;
create or replace function public.home_take(p_spot text) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); o uuid; had boolean;
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms where user_id = me) then raise exception 'need_room'; end if;
  perform pg_advisory_xact_lock(59001);
  select h.uid into o from public.homes h where h.spot = p_spot for update; if not found then raise exception 'no_spot'; end if;
  if o = me then return p_spot; end if; if o is not null then raise exception 'taken'; end if;
  had := exists (select 1 from public.homes h where h.uid = me);
  if had and (select count(*) from doory_private.home_moves m where m.uid = me and m.at > now() - interval '1 day') >= 3 then raise exception 'enough'; end if;
  update public.homes h set uid = null, taken_at = null where h.uid = me; update public.homes h set uid = me, taken_at = now() where h.spot = p_spot;
  if had then insert into doory_private.home_moves (uid) values (me); delete from doory_private.home_moves m where m.at < now() - interval '2 days'; end if; return p_spot;
end $$;
revoke all on function public.town_homes(), public.home_take(text) from public, anon; grant execute on function public.town_homes() to anon, authenticated; grant execute on function public.home_take(text) to authenticated;
select count(*) as homes, count(uid) as taken from public.homes;
