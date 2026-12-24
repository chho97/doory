-- 도어리 069: 추억 보관함(받은 선물·준 선물·찾은 쪽지·다녀간 사람을 날짜별로) + 선물·쪽지 찾음 휴대폰 알림
create or replace function public.memory_box() returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select (select auth.uid()) as id), e as (
    select 'gift_in' as t, g.created_at as at, g.author as by, g.name as who, case when g.opened_at is not null then g.kind end as kind, case when g.opened_at is not null then g.body end as body from public.room_gifts g, me where g.room = me.id
    union all select 'gift_out', g.created_at, g.room, r.name, g.kind, g.body from public.room_gifts g join public.rooms r on r.user_id = g.room, me where g.author = me.id
    union all select 'find', f.created_at, f.room, r.name, null, s.body from public.secret_finds f join public.rooms r on r.user_id = f.room join public.room_secrets s on s.room = f.room, me where f.uid = me.id
    union all select 'found', f.created_at, f.uid, r.name, null, null from public.secret_finds f join public.rooms r on r.user_id = f.uid, me where f.room = me.id
    union all select 'note', n.created_at, n.author, n.who, null, n.body from public.notes n, me where n.room = me.id and n.author is distinct from me.id
    union all select 'visit', coalesce(v.at, (v.day + time '12:00') at time zone 'Asia/Seoul'), v.visitor, r.name, null, null from public.visits v join public.rooms r on r.user_id = v.visitor, me where v.room = me.id
    union all select 'home', r.created_at, r.user_id, r.name, null, null from public.rooms r, me where r.user_id = me.id)
  select coalesce(jsonb_agg(to_jsonb(q) order by q.at desc), '[]'::jsonb) from (select e.* from e, me where e.at > now() - interval '400 days' and not exists (select 1 from public.blocks b where b.blocker = me.id and b.blocked = e.by) order by e.at desc limit 300) q $$;
revoke all on function public.memory_box() from public, anon; grant execute on function public.memory_box() to authenticated;
create or replace function doory_private.push_gift() returns trigger language plpgsql security definer set search_path = '' as $$ begin if tg_table_name = 'room_gifts' then perform doory_private.push_add(new.room, new.author, 'gift'); else perform doory_private.push_add(new.room, new.uid, 'secret'); end if; return null; exception when others then return null; end $$;
revoke all on function doory_private.push_gift() from public, anon, authenticated;
drop trigger if exists push_on on public.room_gifts; create trigger push_on after insert on public.room_gifts for each row execute function doory_private.push_gift();
drop trigger if exists push_on on public.secret_finds; create trigger push_on after insert on public.secret_finds for each row execute function doory_private.push_gift();
select (select count(*) from pg_trigger where tgname = 'push_on') as trg, jsonb_typeof(public.memory_box()) as t, (select string_agg(column_name, ',') from information_schema.columns where table_schema='public' and table_name='notes') as notes;
