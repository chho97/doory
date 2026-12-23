-- 도어리 063: 초인종도 휴대폰 알림으로
create or replace function doory_private.push_bell() returns trigger language plpgsql security definer set search_path = '' as $$ begin perform doory_private.push_add(new.b, new.a, 'bell'); return null; exception when others then return null; end $$;
revoke all on function doory_private.push_bell() from public, anon, authenticated;
drop trigger if exists push_on on public.home_bells; create trigger push_on after insert on public.home_bells for each row execute function doory_private.push_bell();
select count(*) as trg from pg_trigger where tgname = 'push_on';
