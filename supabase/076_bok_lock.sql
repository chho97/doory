-- 도어리 076: 복주머니(🧧로 시작하는 방명록)는 2027-01-01 0시(KST)까지 서버에서도 잠가 둬요
create table if not exists doory_private.bok (note_id bigint primary key references public.notes(id) on delete cascade, body text not null);
alter table doory_private.bok enable row level security;
revoke all on doory_private.bok from public, anon, authenticated;
create or replace function doory_private.bok_in() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if left(new.body, 1) <> '🧧' or now() >= '2027-01-01 00:00:00+09'::timestamptz then return new; end if;
  if new.author is distinct from auth.uid() then raise exception '내 이름으로만 걸 수 있어요'; end if;
  if char_length(btrim(substr(new.body, 2))) < 2 then raise exception '덕담을 적어 주세요'; end if;
  if public.doory_bad(new.body) then raise exception '고운 말로 적어 주세요'; end if;
  if (select count(*) from public.notes n where n.room = new.room and n.author = new.author and n.body like '🧧%') >= 5 then raise exception '한 방에 다섯 개까지 걸 수 있어요'; end if;
  perform set_config('doory.bokbody', new.body, true);
  new.body := '🧧 복주머니 · 1월 1일 0시에 열려요';
  return new;
end $$;
create or replace function doory_private.bok_keep() returns trigger language plpgsql security definer set search_path = '' as $$
declare b text := current_setting('doory.bokbody', true);
begin
  if new.body = '🧧 복주머니 · 1월 1일 0시에 열려요' and coalesce(b, '') <> '' then
    insert into doory_private.bok(note_id, body) values (new.id, b);
    perform set_config('doory.bokbody', '', true);
  end if;
  return null;
end $$;
drop trigger if exists bok_in on public.notes;
create trigger bok_in before insert on public.notes for each row execute function doory_private.bok_in();
drop trigger if exists bok_keep on public.notes;
create trigger bok_keep after insert on public.notes for each row execute function doory_private.bok_keep();
revoke all on function doory_private.bok_in() from public, anon, authenticated;
revoke all on function doory_private.bok_keep() from public, anon, authenticated;
create or replace function public.notes_reply_guard() returns trigger language plpgsql security invoker set search_path = public as $$
begin
  if current_user = 'postgres' and current_setting('doory.bokopen', true) = '1' then return new; end if;
  if new.room <> old.room or new.author <> old.author or new.who <> old.who or new.body <> old.body or new.color <> old.color or new.doodle <> old.doodle or new.created_at <> old.created_at then
    raise exception '답글만 고칠 수 있어요';
  end if;
  new.replied_at := case when new.reply = '' then null else now() end;
  return new;
end $$;
-- 0시가 지난 뒤 처음 온 사람이 부르면 모두 열려요. 그 전에는 아무 일도 안 해요
create or replace function public.bok_open() returns int language plpgsql security definer set search_path = '' as $$
declare n int := 0;
begin
  if now() < '2027-01-01 00:00:00+09'::timestamptz then return -1; end if;
  if not exists (select 1 from doory_private.bok) then return 0; end if;
  perform set_config('doory.bokopen', '1', true);
  with d as (delete from doory_private.bok returning note_id, body)
  update public.notes t set body = d.body from d where t.id = d.note_id;
  get diagnostics n = row_count;
  perform set_config('doory.bokopen', '', true);
  return n;
end $$;
revoke all on function public.bok_open() from public;
grant execute on function public.bok_open() to anon, authenticated;
select '잠금 적용 · 트리거 '||(select count(*) from pg_trigger where tgrelid='public.notes'::regclass and not tgisinternal)||' · 복주머니 '||(select count(*) from public.notes where body like '🧧%')||' · 열기 시험 '||public.bok_open()||' · guard '||(select left(prosrc,80) from pg_proc where proname='notes_reply_guard')||' · owner '||(select pg_get_userbyid(proowner) from pg_proc where proname='bok_open');
