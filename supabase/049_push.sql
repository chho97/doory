-- 도어리 049: 휴대폰 알림(웹 푸시). 주소·열쇠·보낼 줄은 모두 바깥에 안 보이는 곳에 둠
create table if not exists doory_private.push_keys (id int primary key default 1 check (id = 1), pub text not null, priv jsonb not null);
create table if not exists doory_private.push_subs (
  endpoint text primary key check (char_length(endpoint) <= 600 and endpoint ~ '^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)/'),
  uid uuid not null references public.rooms(user_id) on delete cascade, p256dh text not null check (char_length(p256dh) between 80 and 100), auth text not null check (char_length(auth) between 20 and 30), created_at timestamptz not null default now());
create index if not exists push_subs_uid on doory_private.push_subs (uid);
create table if not exists doory_private.push_queue (
  uid uuid not null references public.rooms(user_id) on delete cascade, kind text not null, who text not null, n int not null default 1, last_from uuid, not_before timestamptz not null default now(), created_at timestamptz not null default now(), primary key (uid, kind));
alter table doory_private.push_keys enable row level security; alter table doory_private.push_subs enable row level security; alter table doory_private.push_queue enable row level security;
revoke all on doory_private.push_keys, doory_private.push_subs, doory_private.push_queue from public, anon, authenticated;
-- 줄 세우기: 알림을 켠 사람만, 차단한 사람 것은 빼고, 밤 11시~아침 8시 것은 아침 8시에
create or replace function doory_private.push_add(p_to uuid, p_from uuid, p_kind text) returns void language plpgsql security definer set search_path = '' as $$
declare w text; k timestamp := now() at time zone 'Asia/Seoul'; nb timestamptz := now();
begin
  if p_to is null or p_from is null or p_to = p_from or not exists (select 1 from doory_private.push_subs s where s.uid = p_to) then return; end if;
  if exists (select 1 from public.blocks b where b.blocker = p_to and b.blocked = p_from) then return; end if;
  select left(r.name, 12) into w from public.rooms r where r.user_id = p_from; if w is null then return; end if;
  if extract(hour from k) >= 23 then nb := (date_trunc('day', k) + interval '1 day 8 hours') at time zone 'Asia/Seoul'; elsif extract(hour from k) < 8 then nb := (date_trunc('day', k) + interval '8 hours') at time zone 'Asia/Seoul'; end if;
  insert into doory_private.push_queue as q (uid, kind, who, last_from, not_before) values (p_to, p_kind, w, p_from, nb)
    on conflict (uid, kind) do update set who = excluded.who, n = q.n + case when q.last_from = excluded.last_from then 0 else 1 end, last_from = excluded.last_from;
exception when others then return;
end $$;
revoke all on function doory_private.push_add(uuid, uuid, text) from public, anon, authenticated;
create or replace function doory_private.push_on() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'notes' then perform doory_private.push_add(new.room, new.author, 'note');
  elsif tg_table_name = 'dms' then perform doory_private.push_add(new.target, new.sender, 'dm');
  elsif tg_table_name = 'ilchons' then if tg_op = 'INSERT' then perform doory_private.push_add(new.target, new.requester, 'ask'); elsif new.status = 'accepted' and old.status <> 'accepted' then perform doory_private.push_add(new.requester, new.target, 'friend'); end if;
  elsif tg_table_name = 'post_comments' then perform doory_private.push_add((select p.owner from public.posts p where p.id = new.post_id), new.author, 'comment'); if new.parent is not null then perform doory_private.push_add((select c.author from public.post_comments c where c.id = new.parent), new.author, 'reply'); end if;
  elsif tg_table_name = 'photo_comments' then perform doory_private.push_add((select p.owner from public.photos p where p.id = new.photo), new.author, 'comment');
  elsif tg_table_name = 'diary_comments' then perform doory_private.push_add((select d.owner from public.diaries d where d.id = new.diary), new.author, 'comment');
  elsif tg_table_name = 'chain_words' and not new.fresh then perform doory_private.push_add((select c.uid from public.chain_words c where c.id < new.id order by c.id desc limit 1), new.uid, 'chain');
  end if; return null;
exception when others then return null;
end $$;
revoke all on function doory_private.push_on() from public, anon, authenticated;
do $$ declare t text; begin foreach t in array array['notes','dms','post_comments','photo_comments','diary_comments','chain_words'] loop execute format('drop trigger if exists push_on on public.%I', t); execute format('create trigger push_on after insert on public.%I for each row execute function doory_private.push_on()', t); end loop; end $$;
drop trigger if exists push_on on public.ilchons; create trigger push_on after insert or update on public.ilchons for each row execute function doory_private.push_on();
-- 켜기·끄기(본인 것만)
create or replace function public.push_save(p_endpoint text, p_p256dh text, p_auth text) returns boolean language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null or not exists (select 1 from public.rooms r where r.user_id = me) then return false; end if;
  insert into doory_private.push_subs (endpoint, uid, p256dh, auth) values (p_endpoint, me, p_p256dh, p_auth) on conflict (endpoint) do update set uid = me, p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  delete from doory_private.push_subs s where s.uid = me and s.endpoint not in (select x.endpoint from doory_private.push_subs x where x.uid = me order by x.created_at desc limit 5); return true;
end $$;
create or replace function public.push_drop(p_endpoint text) returns void language sql security definer set search_path = '' as $$ delete from doory_private.push_subs s where s.endpoint = p_endpoint and s.uid = (select auth.uid()) $$;
revoke all on function public.push_save(text, text, text), public.push_drop(text) from public, anon; grant execute on function public.push_save(text, text, text), public.push_drop(text) to authenticated;
-- 보내는 서버 기능만 쓰는 것
create or replace function public.push_keys_get() returns jsonb language sql stable security definer set search_path = '' as $$ select jsonb_build_object('pub', k.pub, 'priv', k.priv) from doory_private.push_keys k $$;
create or replace function public.push_keys_make(p_pub text, p_priv jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$ begin insert into doory_private.push_keys (pub, priv) values (p_pub, p_priv) on conflict (id) do nothing; return (select jsonb_build_object('pub', k.pub, 'priv', k.priv) from doory_private.push_keys k); end $$;
create or replace function public.push_take() returns table (endpoint text, p256dh text, auth text, kind text, who text, n int) language sql security definer set search_path = '' as $$
  with t as (delete from doory_private.push_queue q where (q.uid, q.kind) in (select x.uid, x.kind from doory_private.push_queue x where x.not_before <= now() order by x.created_at limit 60 for update skip locked) returning q.*)
  select s.endpoint, s.p256dh, s.auth, t.kind, t.who, t.n from t join doory_private.push_subs s on s.uid = t.uid where t.created_at > now() - interval '24 hours' $$;
create or replace function public.push_gone(p_endpoint text) returns void language sql security definer set search_path = '' as $$ delete from doory_private.push_subs s where s.endpoint = p_endpoint $$;
revoke all on function public.push_keys_get(), public.push_keys_make(text, jsonb), public.push_take(), public.push_gone(text) from public, anon, authenticated;
grant execute on function public.push_keys_get(), public.push_keys_make(text, jsonb), public.push_take(), public.push_gone(text) to service_role;
select (select count(*) from pg_trigger where tgname = 'push_on') as trg, has_function_privilege('authenticated', 'public.push_take()', 'execute') as bad1, has_function_privilege('anon', 'public.push_keys_get()', 'execute') as bad2, has_function_privilege('authenticated', 'public.push_save(text,text,text)', 'execute') as good;
