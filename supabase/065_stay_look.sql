-- 도어리 065: 두고 온 미니미에 얼굴 모양·피부·하의·소품까지 담기
create or replace function doory_private.stay_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r record;
begin
  if me is null then raise exception 'login'; end if;
  select * into r from public.rooms q where q.user_id = me; if not found then raise exception 'need_room'; end if;
  if exists (select 1 from public.blocks b where b.blocker = new.room and b.blocked = me) then raise exception 'blocked'; end if;
  new.author := me; new.created_at := now(); new.body := btrim(new.body); new.name := left(r.name, 12); new.shirt := r.shirt; new.hair := r.hair;
  new.wear := coalesce((select jsonb_strip_nulls(jsonb_build_object('hat', e->'hat', 'glasses', e->'glasses', 'top', e->'top', 'shoes', e->'shoes', 'hairStyle', e->'hairStyle', 'eyes', e->'eyes', 'mouth', e->'mouth', 'size', e->'size', 'skin', e->'skin', 'fc', e->'fc', 'eyeC', e->'eyeC', 'cheek', e->'cheek', 'pin', e->'pin', 'pat', e->'pat', 'bot', e->'bot', 'botC', e->'botC', 'sock', e->'sock', 'hold', e->'hold', 'bag', e->'bag')) from jsonb_array_elements(r.items) e where e->>'type' = '_wear' limit 1), '{}');
  delete from public.stays s where s.room = new.room and s.created_at < now() - interval '7 days';
  delete from public.stays s where s.room = new.room and s.author <> me and s.author in (select t.author from public.stays t where t.room = new.room and t.author <> me order by t.created_at desc offset 7);
  return new;
end $$;
revoke all on function doory_private.stay_before() from public, anon, authenticated;
select pg_get_functiondef('doory_private.stay_before()'::regprocedure) like '%''fc''%' as ok;
