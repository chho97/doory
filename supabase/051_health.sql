-- 도어리 051: 이름 없는 오류·속도 기록(누가 겪었는지는 남기지 않음, 30일 뒤 지움)
create table if not exists doory_private.health (
  kind text not null check (kind in ('error','perf')), msg text not null, ver text not null, dev text not null, day date not null default ((now() at time zone 'Asia/Seoul')::date), n int not null default 1, last_at timestamptz not null default now(), primary key (day, kind, ver, dev, msg));
alter table doory_private.health enable row level security; revoke all on doory_private.health from public, anon, authenticated;
create or replace function public.health_note(p_kind text, p_msg text, p_ver text, p_dev text) returns void language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Seoul')::date; k text := left(coalesce(p_kind, ''), 10);
begin
  if k not in ('error', 'perf') or coalesce(btrim(p_msg), '') = '' then return; end if;
  update doory_private.health h set n = h.n + 1, last_at = now() where h.day = d and h.kind = k and h.ver = left(coalesce(p_ver, ''), 20) and h.dev = left(coalesce(p_dev, ''), 40) and h.msg = left(p_msg, 240); if found then return; end if;
  if (select count(*) from doory_private.health h where h.day = d) >= 500 then return; end if;
  insert into doory_private.health (kind, msg, ver, dev, day) values (k, left(p_msg, 240), left(coalesce(p_ver, ''), 20), left(coalesce(p_dev, ''), 40), d) on conflict do nothing;
  if random() < 0.05 then delete from doory_private.health h where h.day < d - 30; end if;
end $$;
revoke all on function public.health_note(text, text, text, text) from public; grant execute on function public.health_note(text, text, text, text) to anon, authenticated;
select count(*) as n from doory_private.health;
