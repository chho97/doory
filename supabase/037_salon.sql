-- 도어리 037: 사랑방(모두가 모이는 방) 대화 — 3일 지나면 지움
create table if not exists public.salon_msgs (
  id bigint generated always as identity primary key,
  author uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null default '' check (char_length(name) <= 12),
  body text not null check (char_length(btrim(body)) between 1 and 80),
  shirt integer,
  created_at timestamptz not null default now()
);
create index if not exists salon_msgs_at_idx on public.salon_msgs (created_at desc);
create index if not exists salon_msgs_author_idx on public.salon_msgs (author, created_at desc);
alter table public.salon_msgs enable row level security;
-- 이름은 방 문패에서 가져오고(사칭 막기), 2초에 한 번만, 3일 지난 말은 지움
create or replace function doory_private.salon_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare rm record;
begin
  if (select auth.uid()) is null then raise exception 'login'; end if;
  new.author := (select auth.uid()); new.created_at := now();
  select r.name, r.shirt into rm from public.rooms r where r.user_id = new.author;
  if not found then raise exception 'need_room'; end if;
  if exists (select 1 from public.salon_msgs s where s.author = new.author and s.created_at > now() - interval '2 seconds') then raise exception 'too_fast'; end if;
  new.name := left(rm.name, 12); new.shirt := rm.shirt; new.body := btrim(new.body);
  delete from public.salon_msgs where created_at < now() - interval '3 days';
  return new;
end $$;
revoke all on function doory_private.salon_before() from public, anon, authenticated;
drop trigger if exists salon_before on public.salon_msgs;
create trigger salon_before before insert on public.salon_msgs for each row execute function doory_private.salon_before();
drop policy if exists "salon: 누구나 읽기" on public.salon_msgs;
create policy "salon: 누구나 읽기" on public.salon_msgs for select to anon, authenticated using (created_at > now() - interval '3 days');
drop policy if exists "guard: 신고 많은 사랑방 말 가리기" on public.salon_msgs;
create policy "guard: 신고 많은 사랑방 말 가리기" on public.salon_msgs as restrictive for select to anon, authenticated
  using (author = (select auth.uid()) or doory_private.reports_of('salon', id::text) < 3);
drop policy if exists "salon: 내 말 하기" on public.salon_msgs;
create policy "salon: 내 말 하기" on public.salon_msgs for insert to authenticated with check ((select auth.uid()) = author and not public.doory_bad(body));
drop policy if exists "salon: 내 말 지우기" on public.salon_msgs;
create policy "salon: 내 말 지우기" on public.salon_msgs for delete to authenticated using ((select auth.uid()) = author);
grant select on public.salon_msgs to anon, authenticated;
grant insert (body), delete on public.salon_msgs to authenticated;
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon'));
do $$ begin alter publication supabase_realtime add table public.salon_msgs; exception when duplicate_object then null; end $$;
select tablename, policyname, cmd from pg_policies where tablename='salon_msgs';
