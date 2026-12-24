-- 도어리 074: 파티 참여 신청(저녁 6시까지 모으고, 모이면 밤 9시에 열기)
create schema if not exists doory_private;
create table if not exists doory_private.party_day (day date primary key, open boolean);
create table if not exists doory_private.party_join (day date not null, uid uuid not null references auth.users(id) on delete cascade, at timestamptz not null default now(), primary key (day, uid));
alter table doory_private.party_day enable row level security; alter table doory_private.party_join enable row level security;
revoke all on doory_private.party_day, doory_private.party_join from public, anon, authenticated;
insert into doory_private.party_day(day, open) values ('2026-12-25', null) on conflict do nothing;
create or replace function public.party_rsvp(p_join boolean default null) returns json language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Seoul')::date; m int := extract(hour from now() at time zone 'Asia/Seoul')::int * 60 + extract(minute from now() at time zone 'Asia/Seoul')::int; me uuid := auth.uid(); o boolean; n int;
begin
  select p.open into o from doory_private.party_day p where p.day = d; if not found then return json_build_object('on', false); end if;
  if p_join is not null then
    if me is null then raise exception '로그인이 필요해요'; end if;
    if m >= 1080 and p_join and o is not true then raise exception '참여 신청이 끝났어요'; end if;
    if p_join then insert into doory_private.party_join(day, uid) values (d, me) on conflict do nothing; else delete from doory_private.party_join where day = d and uid = me; end if;
  end if;
  select count(*) into n from doory_private.party_join where day = d;
  return json_build_object('on', true, 'n', n, 'mine', exists(select 1 from doory_private.party_join where day = d and uid = me), 'left', 1080 - m, 'open', case when o is not null then o when m >= 1085 then n > 0 else null end);
end $$;
revoke all on function public.party_rsvp(boolean) from public; grant execute on function public.party_rsvp(boolean) to anon, authenticated;
notify pgrst, 'reload schema';
select public.party_rsvp() r;
