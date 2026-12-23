-- 도어리 044: 꾸밈 하트
alter table public.designs add column if not exists likes integer not null default 0;
create table if not exists public.design_likes (
  design uuid not null references public.designs(id) on delete cascade,
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  at timestamptz not null default now(), primary key (design, uid)
);
create index if not exists design_likes_uid_idx on public.design_likes (uid);
alter table public.design_likes enable row level security;
revoke all on public.design_likes from anon, authenticated;
grant select, delete on public.design_likes to authenticated;
grant insert (design) on public.design_likes to authenticated;
create policy "design_likes: 내 것 보기" on public.design_likes for select to authenticated using (uid = (select auth.uid()));
create policy "design_likes: 하트 누르기" on public.design_likes for insert to authenticated with check (uid = (select auth.uid()) and exists (select 1 from public.designs d where d.id = design));
create policy "design_likes: 하트 빼기" on public.design_likes for delete to authenticated using (uid = (select auth.uid()));
create or replace function doory_private.design_like_after() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then update public.designs set likes = likes + 1 where id = new.design; else update public.designs set likes = greatest(likes - 1, 0) where id = old.design; end if; return null;
end $$;
revoke all on function doory_private.design_like_after() from public, anon, authenticated;
create trigger design_like_after after insert or delete on public.design_likes for each row execute function doory_private.design_like_after();
select (select count(*) from pg_policies where tablename = 'design_likes') as pols, (select count(*) from pg_trigger where tgname = 'design_like_after') as trg;
