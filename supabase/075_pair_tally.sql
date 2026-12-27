-- 도어리 075: '얼마나 통할까'에서 고른 답을 누가 골랐는지 없이 숫자로만 더하기(문항마다 왼쪽·오른쪽 몇 명)
create table if not exists doory_private.pair_tally (s smallint not null, q smallint not null, pick smallint not null, n bigint not null default 0, primary key (s, q, pick));
alter table doory_private.pair_tally enable row level security;
create or replace function public.pair_tally(p_set int, p_mask int default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare i int;
begin
  if p_set is null or p_set < 0 or p_set > 9 then return '[]'::jsonb; end if;
  if p_mask is not null and p_mask between 1024 and 2047 then
    for i in 0..9 loop
      insert into doory_private.pair_tally (s, q, pick, n) values (p_set, i, (p_mask >> i) & 1, 1) on conflict (s, q, pick) do update set n = doory_private.pair_tally.n + 1;
    end loop;
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_array(coalesce((select t.n from doory_private.pair_tally t where t.s = p_set and t.q = g and t.pick = 0), 0), coalesce((select t.n from doory_private.pair_tally t where t.s = p_set and t.q = g and t.pick = 1), 0)) order by g), '[]'::jsonb) from generate_series(0, 9) g);
end $$;
revoke all on function public.pair_tally(int, int) from public; grant execute on function public.pair_tally(int, int) to anon, authenticated;
