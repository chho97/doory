-- 도어리 064: 들어온 사람이 어느 단계까지 갔는지 숫자만 세기(누구인지는 남기지 않음, 30일 뒤 지움)
alter table doory_private.health drop constraint if exists health_kind_check; alter table doory_private.health add constraint health_kind_check check (kind in ('error','perf','step'));
create or replace function public.health_note(p_kind text, p_msg text, p_ver text, p_dev text) returns void language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Seoul')::date; k text := left(coalesce(p_kind, ''), 10);
begin
  if k not in ('error', 'perf', 'step') or coalesce(btrim(p_msg), '') = '' then return; end if;
  update doory_private.health h set n = h.n + 1, last_at = now() where h.day = d and h.kind = k and h.ver = left(coalesce(p_ver, ''), 20) and h.dev = left(coalesce(p_dev, ''), 40) and h.msg = left(p_msg, 240); if found then return; end if;
  if (select count(*) from doory_private.health h where h.day = d) >= 500 then return; end if;
  insert into doory_private.health (kind, msg, ver, dev, day) values (k, left(p_msg, 240), left(coalesce(p_ver, ''), 20), left(coalesce(p_dev, ''), 40), d) on conflict do nothing;
  if random() < 0.05 then delete from doory_private.health h where h.day < d - 30; end if;
end $$;
revoke all on function public.health_note(text, text, text, text) from public; grant execute on function public.health_note(text, text, text, text) to anon, authenticated;
select pg_get_functiondef('public.health_note(text,text,text,text)'::regprocedure) like '%''step''%' as ok, (select count(*) from pg_constraint where conname='health_kind_check') as c;
