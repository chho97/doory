-- 도어리 040: 방 넓히기(가구 40개까지)·벽지와 바닥 늘리기·꾸민 방 나누기
alter table public.rooms drop constraint if exists rooms_wall_check;
alter table public.rooms add constraint rooms_wall_check check (wall ~ '^[a-z0-9]{2,12}$');
alter table public.rooms drop constraint if exists rooms_floor_check;
alter table public.rooms add constraint rooms_floor_check check (floor ~ '^[a-z0-9]{2,12}$');
alter table public.rooms drop constraint if exists rooms_items_check;
alter table public.rooms add constraint rooms_items_check check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 40);
alter table public.stays drop constraint if exists stays_x_check;
alter table public.stays add constraint stays_x_check check (x between -5 and 9);
alter table public.stays drop constraint if exists stays_z_check;
alter table public.stays add constraint stays_z_check check (z between -5 and 9);

create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 16),
  wall text not null check (wall ~ '^[a-z0-9]{2,12}$'),
  floor text not null check (floor ~ '^[a-z0-9]{2,12}$'),
  surf jsonb not null default '{}',
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 40),
  img text not null default '' check (char_length(img) <= 120),
  uses integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists designs_new_idx on public.designs (created_at desc);
create index if not exists designs_hot_idx on public.designs (uses desc, created_at desc);
create index if not exists designs_owner_idx on public.designs (owner);
create table if not exists doory_private.design_uses (
  design uuid not null references public.designs(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(), primary key (design, uid)
);
create index if not exists design_uses_uid_idx on doory_private.design_uses (uid);
alter table public.designs enable row level security;
alter table doory_private.design_uses enable row level security;
revoke all on doory_private.design_uses from public, anon, authenticated;
revoke all on public.designs from anon, authenticated;
grant select on public.designs to anon, authenticated;
grant insert (title, wall, floor, surf, items, img) on public.designs to authenticated;
grant delete on public.designs to authenticated;

create or replace function doory_private.blocked_by(o uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks b where b.blocker = o and b.blocked = (select auth.uid()))
$$;
revoke all on function doory_private.blocked_by(uuid) from public;
grant execute on function doory_private.blocked_by(uuid) to anon, authenticated;
drop policy if exists "designs: 누구나 구경" on public.designs;
create policy "designs: 누구나 구경" on public.designs for select to anon, authenticated
  using (owner = (select auth.uid()) or (doory_private.reports_of('design', id::text) < 3 and not doory_private.blocked_by(owner)));
drop policy if exists "designs: 내 꾸밈 올리기" on public.designs;
create policy "designs: 내 꾸밈 올리기" on public.designs for insert to authenticated with check (owner = (select auth.uid()) and not public.doory_bad(title));
drop policy if exists "designs: 내 꾸밈 내리기" on public.designs;
create policy "designs: 내 꾸밈 내리기" on public.designs for delete to authenticated using (owner = (select auth.uid()));

-- 가구 종류·자리·색만 남기고 나머지(사진 주소 등)는 서버에서 지움. 한 사람 6개까지
create or replace function doory_private.design_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); clean jsonb;
begin
  if me is null then raise exception 'login'; end if;
  new.owner := me; new.uses := 0; new.created_at := now(); new.title := btrim(new.title);
  if jsonb_typeof(new.items) <> 'array' or jsonb_array_length(new.items) > 40 then raise exception 'items'; end if;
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
revoke all on function doory_private.design_before() from public, anon, authenticated;
drop trigger if exists design_before on public.designs;
create trigger design_before before insert on public.designs for each row execute function doory_private.design_before();

-- 써 본 사람 수(한 사람 한 번, 내 것은 안 셈)
create or replace function public.design_use(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null or not exists (select 1 from public.designs d where d.id = p_id and d.owner <> me) then return; end if;
  insert into doory_private.design_uses (design, uid) values (p_id, me) on conflict do nothing;
  if found then update public.designs set uses = uses + 1 where id = p_id; end if;
end $$;
revoke all on function public.design_use(uuid) from public, anon;
grant execute on function public.design_use(uuid) to authenticated;

alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon','dm','salonroom','stay','design'));

select (select count(*) from pg_policies where tablename = 'designs') as pols, (select count(*) from pg_trigger where tgname = 'design_before') as trg,
  (select pg_get_constraintdef(oid) from pg_constraint where conname = 'rooms_items_check') as items_chk, (select count(*) from public.designs) as n;
