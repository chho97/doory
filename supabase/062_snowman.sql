-- 도어리 062: 동네 눈사람(한 주에 하나, 하루 10번까지 굴리기, 월요일에 새로)
create table if not exists public.snow_rolls (uid uuid not null references public.rooms(user_id) on delete cascade, day date not null, n smallint not null default 1 check (n between 1 and 10), at timestamptz not null default now(), primary key (uid, day));
create index if not exists snow_rolls_day on public.snow_rolls (day);
alter table public.snow_rolls enable row level security; revoke all on public.snow_rolls from public, anon, authenticated;
create or replace function public.snow_town(p_roll boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); d date := (now() at time zone 'Asia/Seoul')::date; w date := date_trunc('week', now() at time zone 'Asia/Seoul')::date;
begin
  if p_roll then
    if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms where user_id = me) then raise exception 'need_room'; end if;
    if extract(month from d) not in (12, 1, 2) then raise exception 'no_snow'; end if;
    insert into public.snow_rolls as s (uid, day) values (me, d) on conflict (uid, day) do update set n = s.n + 1, at = now() where s.n < 10 and s.at < now() - interval '300 milliseconds';
    if not found then if (select s.n from public.snow_rolls s where s.uid = me and s.day = d) >= 10 then raise exception 'enough'; else raise exception 'slow'; end if; end if;
  end if;
  return jsonb_build_object('week', w, 'total', coalesce((select sum(s.n) from public.snow_rolls s where s.day >= w), 0), 'mine', coalesce((select s.n from public.snow_rolls s where s.uid = me and s.day = d), 0),
    'people', coalesce((select jsonb_agg(jsonb_build_object('id', z.uid, 'name', left(r.name, 10), 'n', z.c) order by z.c desc) from (select s.uid, sum(s.n) as c from public.snow_rolls s where s.day >= w and (me is null or not exists (select 1 from public.blocks b where (b.blocker = me and b.blocked = s.uid) or (b.blocker = s.uid and b.blocked = me))) group by s.uid order by 2 desc limit 8) z join public.rooms r on r.user_id = z.uid), '[]'::jsonb),
    'count', (select count(distinct s.uid) from public.snow_rolls s where s.day >= w));
end $$;
revoke all on function public.snow_town(boolean) from public; grant execute on function public.snow_town(boolean) to anon, authenticated;
select public.snow_town() as g, has_table_privilege('anon', 'public.snow_rolls', 'select') as bad;
