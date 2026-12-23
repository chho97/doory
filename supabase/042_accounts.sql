-- 도어리 042: 회원 아이디 · 복구 코드. 비밀번호는 수파베이스 인증이 따로 보관하고, 여기는 아이디와 알아볼 수 없게 바꾼 복구 코드만 있음
create table if not exists doory_private.accounts (
  uid uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9_]{4,20}$'),
  code text not null, tries integer not null default 0, try_at timestamptz,
  created_at timestamptz not null default now()
);
alter table doory_private.accounts enable row level security;
revoke all on doory_private.accounts from public, anon, authenticated;

create or replace function public.account_claim(p_uid uuid, p_handle text, p_code text) returns text language plpgsql security definer set search_path = '' as $$
begin
  if public.doory_bad(p_handle) or p_handle ~ '^(admin|doory|operator|manager|master|root|support|help|official)' then return 'reserved'; end if;
  if exists (select 1 from doory_private.accounts a where a.uid = p_uid) then return 'already'; end if;
  insert into doory_private.accounts (uid, handle, code) values (p_uid, p_handle, extensions.crypt(p_code, extensions.gen_salt('bf', 8)));
  return 'ok';
exception when unique_violation then return 'taken';
end $$;
create or replace function public.account_unclaim(p_uid uuid) returns void language sql security definer set search_path = '' as $$ delete from doory_private.accounts where uid = p_uid $$;
create or replace function public.account_free(p_handle text) returns boolean language sql stable security definer set search_path = '' as $$
  select p_handle ~ '^[a-z0-9_]{4,20}$' and not public.doory_bad(p_handle) and p_handle !~ '^(admin|doory|operator|manager|master|root|support|help|official)' and not exists (select 1 from doory_private.accounts a where a.handle = p_handle)
$$;
create or replace function public.account_handle(p_uid uuid) returns text language sql stable security definer set search_path = '' as $$ select handle from doory_private.accounts where uid = p_uid $$;
-- 복구 코드 확인: 한 시간에 10번까지. 맞으면 새 코드로 바꿈(쓴 코드는 못 씀)
create or replace function public.account_recover(p_handle text, p_code text, p_new text) returns uuid language plpgsql security definer set search_path = '' as $$
declare a doory_private.accounts;
begin
  select * into a from doory_private.accounts where handle = p_handle for update; if not found then return null; end if;
  if a.try_at is null or a.try_at < now() - interval '1 hour' then update doory_private.accounts set tries = 0, try_at = now() where uid = a.uid; a.tries := 0; end if;
  if a.tries >= 10 then return null; end if;
  if extensions.crypt(p_code, a.code) <> a.code then update doory_private.accounts set tries = tries + 1 where uid = a.uid; return null; end if;
  update doory_private.accounts set code = extensions.crypt(p_new, extensions.gen_salt('bf', 8)), tries = 0 where uid = a.uid; return a.uid;
end $$;
create or replace function public.account_newcode(p_uid uuid, p_code text) returns boolean language plpgsql security definer set search_path = '' as $$
begin update doory_private.accounts set code = extensions.crypt(p_code, extensions.gen_salt('bf', 8)), tries = 0 where uid = p_uid; return found; end $$;
revoke all on function public.account_claim(uuid, text, text), public.account_unclaim(uuid), public.account_free(text), public.account_handle(uuid), public.account_recover(text, text, text), public.account_newcode(uuid, text) from public, anon, authenticated;
grant execute on function public.account_claim(uuid, text, text), public.account_unclaim(uuid), public.account_free(text), public.account_handle(uuid), public.account_recover(text, text, text), public.account_newcode(uuid, text) to service_role;
-- 내 아이디(내 것만)
create or replace function public.my_handle() returns text language sql stable security definer set search_path = '' as $$ select handle from doory_private.accounts where uid = (select auth.uid()) $$;
revoke all on function public.my_handle() from public, anon; grant execute on function public.my_handle() to authenticated;
select (select count(*) from pg_proc where proname like 'account\_%') as fns, (select extnamespace::regnamespace::text from pg_extension where extname = 'pgcrypto') as crypt, has_function_privilege('anon', 'public.account_recover(text,text,text)', 'execute') as anon_ok, has_function_privilege('authenticated', 'public.account_claim(uuid,text,text)', 'execute') as auth_ok;
