-- 도어리 066: 복도형 아파트 두 동(한 동 5층 × 8집 = 80집), 커진 방에 맞춘 미니미 자리
insert into public.homes (spot) select 'c' || d || f || '0' || n from generate_series(1,2) d, generate_series(1,5) f, generate_series(1,8) n on conflict do nothing;
do $$ declare r record; s text; begin -- 예전 집에 살던 사람은 새 아파트로 옮겨 드려요
  for r in select spot, uid, taken_at, look from public.homes where uid is not null and spot !~ '^c[12][1-5]0[1-8]$' order by taken_at loop
    select h.spot into s from public.homes h where h.uid is null and h.spot ~ '^c13' order by h.spot limit 1;
    update public.homes set uid = null, taken_at = null, look = '{}'::jsonb where spot = r.spot; update public.homes set uid = r.uid, taken_at = r.taken_at, look = r.look where spot = s;
  end loop; end $$;
delete from public.homes where uid is null and spot !~ '^c[12][1-5]0[1-8]$';
alter table public.stays drop constraint if exists stays_x_check; alter table public.stays add constraint stays_x_check check (x between -5 and 16);
alter table public.stays drop constraint if exists stays_z_check; alter table public.stays add constraint stays_z_check check (z between -5 and 16);
select count(*) as homes, count(uid) as taken, (select count(*) from public.rooms) as rooms from public.homes;
