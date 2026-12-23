-- 도어리 054: 가구를 더 많이(기본 30·넓은 40·아주 넓은 50 + 내 설정), 나눈 꾸밈도 같이
alter table public.rooms drop constraint if exists rooms_items_check;
alter table public.rooms add constraint rooms_items_check check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 60 and char_length(items::text) <= 16000);
alter table public.designs drop constraint if exists designs_items_check;
alter table public.designs add constraint designs_items_check check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 60);
create or replace function doory_private.design_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); clean jsonb;
begin
  if me is null then raise exception 'login'; end if;
  new.owner := me; new.uses := 0; new.created_at := now(); new.title := btrim(new.title);
  if jsonb_typeof(new.items) <> 'array' or jsonb_array_length(new.items) > 60 then raise exception 'items'; end if;
  perform pg_advisory_xact_lock(hashtext('design:' || me::text));
  if (select count(*) from public.designs d where d.owner = me) >= 6 then raise exception 'too_many'; end if;
  if new.img <> '' and new.img not like me::text || '/%' then raise exception 'img'; end if;
  select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('type', e->'type',
      'x', case when jsonb_typeof(e->'x') = 'number' then e->'x' else '0'::jsonb end, 'z', case when jsonb_typeof(e->'z') = 'number' then e->'z' else '0'::jsonb end,
      'r', case when jsonb_typeof(e->'r') = 'number' then e->'r' end, 'y', case when jsonb_typeof(e->'y') = 'number' then e->'y' end, 'color', case when jsonb_typeof(e->'color') = 'number' then e->'color' end)))
    into clean from jsonb_array_elements(new.items) e where jsonb_typeof(e) = 'object' and e->>'type' ~ '^[a-z][a-z0-9]{1,19}$';
  if clean is null then raise exception 'items'; end if;
  new.items := clean;
  new.surf := jsonb_strip_nulls(jsonb_build_object(
    'wallC', case when new.surf->>'wallC' ~* '^#[0-9a-f]{6}$' then new.surf->'wallC' end, 'floorC', case when new.surf->>'floorC' ~* '^#[0-9a-f]{6}$' then new.surf->'floorC' end,
    'curtain', case when new.surf->>'curtain' ~* '^#[0-9a-f]{6}$' then new.surf->'curtain' end, 'area', case when new.surf->>'area' in ('1', '2') then to_jsonb((new.surf->>'area')::int) end));
  return new;
end $$;
select conname, pg_get_constraintdef(oid) as d, (select max(char_length(items::text)) from public.rooms) as mx from pg_constraint where conname in ('rooms_items_check','designs_items_check');
