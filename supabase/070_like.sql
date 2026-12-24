-- 도어리 070: 방 피드에서 방에 하트 남기기
create table if not exists public.room_likes (room uuid not null references public.rooms(user_id) on delete cascade, uid uuid not null references public.rooms(user_id) on delete cascade, created_at timestamptz not null default now(), primary key (room, uid), check (room <> uid));
create index if not exists room_likes_uid on public.room_likes (uid);
alter table public.room_likes enable row level security; revoke all on public.room_likes from public, anon, authenticated;
create or replace function public.room_like(p_room uuid, p_on boolean) returns int language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); n int;
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms r where r.user_id = me) then raise exception 'need_room'; end if;
  if p_room = me or not exists (select 1 from public.rooms r where r.user_id = p_room) or not doory_private.room_ok(p_room) or doory_private.blocked_by(p_room) then raise exception 'no_room'; end if;
  if p_on then insert into public.room_likes (room, uid) values (p_room, me) on conflict do nothing; else delete from public.room_likes x where x.room = p_room and x.uid = me; end if;
  select count(*) into n from public.room_likes x where x.room = p_room; return n;
end $$;
revoke all on function public.room_like(uuid, boolean) from public, anon; grant execute on function public.room_like(uuid, boolean) to authenticated;
create or replace function public.room_cards(p_ids uuid[]) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(r.user_id, jsonb_build_object(
    'today', (select count(*) from public.visits v where v.room = r.user_id and v.day = (now() at time zone 'Asia/Seoul')::date),
    'gifts', (select count(*) from public.room_gifts g where g.room = r.user_id and g.opened_at is not null),
    'last', (select jsonb_build_object('who', g.name, 'kind', g.kind, 'at', g.opened_at) from public.room_gifts g where g.room = r.user_id and g.opened_at > now() - interval '7 days' and g.author is not null order by g.opened_at desc limit 1),
    'secret', exists (select 1 from public.room_secrets s where s.room = r.user_id and r.items @> jsonb_build_array(jsonb_build_object('type', s.spot))),
    'found', (select count(*) from public.secret_finds f where f.room = r.user_id),
    'likes', (select count(*) from public.room_likes l where l.room = r.user_id), 'liked', exists (select 1 from public.room_likes l where l.room = r.user_id and l.uid = (select auth.uid())))), '{}'::jsonb)
  from public.rooms r where r.user_id = any (p_ids[1:60]) and doory_private.room_ok(r.user_id) $$;
do $$ declare d text; begin select pg_get_functiondef('public.memory_box()'::regprocedure) into d; if position('room_likes' in d) = 0 then
  execute replace(d, 'union all select ''home''', 'union all select ''like'', l.created_at, l.uid, r.name, null, null from public.room_likes l join public.rooms r on r.user_id = l.uid, me where l.room = me.id' || chr(10) || '    union all select ''home'''); end if; end $$;
select jsonb_typeof(public.memory_box()) as t, position('room_likes' in pg_get_functiondef('public.memory_box()'::regprocedure)) > 0 as ok, jsonb_typeof(public.room_cards(array(select user_id from public.rooms))) as c, has_table_privilege('anon','public.room_likes','select') as leak;
