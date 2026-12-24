-- 도어리 073: 다락방 보물 자리(이름@가로,세로,방향)를 함께 저장
create or replace function public.attic_set(p_style text, p_items jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms r where r.user_id = me) then raise exception 'need_room'; end if;
  if exists (select 1 from jsonb_array_elements(p_items) e where jsonb_typeof(e) <> 'string' or (e #>> '{}') !~ '^[a-z0-9]{2,16}(@-?[0-9]([.][0-9])?,-?[0-9]([.][0-9])?,[0-9]([.][0-9])?)?$') then raise exception 'bad_items'; end if;
  insert into public.attics (uid, style, items) values (me, p_style, p_items) on conflict (uid) do update set style = excluded.style, items = excluded.items, updated_at = now(); end $$;
select ('cat@-3.4,2.1,5.5' ~ '^[a-z0-9]{2,16}(@-?[0-9]([.][0-9])?,-?[0-9]([.][0-9])?,[0-9]([.][0-9])?)?$') as ok, has_function_privilege('anon','public.attic_set(text,jsonb)','execute') as leak;
