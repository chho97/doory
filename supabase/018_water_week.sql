-- 도어리 018: 이번 주(최근 7일) 화분에 물 준 횟수 — 숫자만 공개(누가 줬는지는 비공개)
create or replace function public.doory_water_week(rid uuid) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.cares c where c.room = rid and c.kind = 'water' and c.day > ((now() at time zone 'Asia/Seoul')::date - 7)
$$;
revoke all on function public.doory_water_week(uuid) from public;
grant execute on function public.doory_water_week(uuid) to anon, authenticated;
