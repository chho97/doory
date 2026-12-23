-- 도어리 045: 함께 꾸미는 소원 트리(한 사람 한 개)
create table if not exists public.wishes (
  uid uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  name text not null default '' check (char_length(name) <= 12),
  body text not null check (char_length(btrim(body)) between 1 and 40),
  kind smallint not null default 0 check (kind between 0 and 5),
  created_at timestamptz not null default now()
);
create index if not exists wishes_at_idx on public.wishes (created_at);
alter table public.wishes enable row level security;
revoke all on public.wishes from anon, authenticated;
grant select, delete on public.wishes to authenticated;
grant select on public.wishes to anon;
grant insert (body, kind) on public.wishes to authenticated;
create policy "wishes: 누구나 보기" on public.wishes for select to anon, authenticated using (uid = (select auth.uid()) or (doory_private.reports_of('wish', uid::text) < 3 and not doory_private.blocked_by(uid)));
create policy "wishes: 내 소원 달기" on public.wishes for insert to authenticated with check (uid = (select auth.uid()) and not public.doory_bad(body));
create policy "wishes: 내 소원 떼기" on public.wishes for delete to authenticated using (uid = (select auth.uid()));
create or replace function doory_private.wish_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); n text;
begin
  if me is null then raise exception 'login'; end if; select r.name into n from public.rooms r where r.user_id = me; if not found then raise exception 'need_room'; end if;
  new.uid := me; new.name := left(n, 12); new.body := btrim(new.body); new.created_at := now(); return new;
end $$;
revoke all on function doory_private.wish_before() from public, anon, authenticated;
create trigger wish_before before insert on public.wishes for each row execute function doory_private.wish_before();
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon','dm','salonroom','stay','design','wish'));
select (select count(*) from pg_policies where tablename = 'wishes') as pols, (select count(*) from pg_trigger where tgname = 'wish_before') as trg;
