-- 도어리 047: 다이어리(날씨·기분·종이·고치기·댓글·하트)
alter table public.diaries add column if not exists weather smallint not null default 0 check (weather between 0 and 5);
alter table public.diaries add column if not exists feel smallint not null default 0 check (feel between 0 and 6);
alter table public.diaries add column if not exists paper smallint not null default 0 check (paper between 0 and 4);
alter table public.diaries add column if not exists edited_at timestamptz;
alter table public.diaries drop constraint if exists diaries_body_check;
alter table public.diaries add constraint diaries_body_check check (char_length(body) between 1 and 1000);
drop policy if exists "diaries: 공개글은 누구나, 비밀글은 나만" on public.diaries;
create policy "diaries: 공개글은 누구나, 비밀글은 나만" on public.diaries for select to anon, authenticated
  using ((select auth.uid()) = owner or (not secret and doory_private.reports_of('diary', id::text) < 3 and not doory_private.blocked_by(owner) and (audience = 'all' or public.doory_is_friend(owner))));
drop policy if exists "diaries: 내 일기 고치기" on public.diaries;
create policy "diaries: 내 일기 고치기" on public.diaries for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()) and (photo is null or split_part(photo, '/', 1) = (select auth.uid())::text));
drop policy if exists "guard: 다이어리 고치기 금칙어" on public.diaries;
create policy "guard: 다이어리 고치기 금칙어" on public.diaries as restrictive for update to authenticated using (true) with check (not public.doory_bad(body));
grant update (body, weather, feel, paper, secret, audience, photo, edited_at) on public.diaries to authenticated;

create table if not exists public.diary_comments (
  id bigint generated always as identity primary key,
  diary bigint not null references public.diaries(id) on delete cascade,
  author uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  who text not null default '',
  body text not null check (char_length(btrim(body)) between 1 and 60),
  created_at timestamptz not null default now()
);
create index if not exists diary_comments_diary on public.diary_comments (diary, id);
create index if not exists diary_comments_author on public.diary_comments (author);
create table if not exists public.diary_hearts (
  diary bigint not null references public.diaries(id) on delete cascade,
  liker uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  created_at timestamptz not null default now(), primary key (diary, liker)
);
create index if not exists diary_hearts_liker on public.diary_hearts (liker);
alter table public.diary_comments enable row level security;
alter table public.diary_hearts enable row level security;
revoke all on public.diary_comments, public.diary_hearts from anon, authenticated;
grant select on public.diary_comments, public.diary_hearts to anon, authenticated;
grant insert (diary, body), delete on public.diary_comments to authenticated;
grant insert (diary), delete on public.diary_hearts to authenticated;
drop policy if exists "일기 댓글: 보이는 일기만" on public.diary_comments;
create policy "일기 댓글: 보이는 일기만" on public.diary_comments for select to anon, authenticated
  using (exists (select 1 from public.diaries d where d.id = diary) and (author = (select auth.uid()) or (doory_private.reports_of('dcomment', id::text) < 3 and not doory_private.blocked_by(author))));
drop policy if exists "일기 댓글: 보이는 일기에 달기" on public.diary_comments;
create policy "일기 댓글: 보이는 일기에 달기" on public.diary_comments for insert to authenticated
  with check (author = (select auth.uid()) and exists (select 1 from public.diaries d where d.id = diary) and not public.doory_bad(body));
drop policy if exists "일기 댓글: 쓴 사람·일기 주인이 지우기" on public.diary_comments;
create policy "일기 댓글: 쓴 사람·일기 주인이 지우기" on public.diary_comments for delete to authenticated
  using (author = (select auth.uid()) or exists (select 1 from public.diaries d where d.id = diary and d.owner = (select auth.uid())));
drop policy if exists "일기 하트: 보이는 일기만" on public.diary_hearts;
create policy "일기 하트: 보이는 일기만" on public.diary_hearts for select to anon, authenticated using (exists (select 1 from public.diaries d where d.id = diary));
drop policy if exists "일기 하트: 누르기" on public.diary_hearts;
create policy "일기 하트: 누르기" on public.diary_hearts for insert to authenticated with check (liker = (select auth.uid()) and exists (select 1 from public.diaries d where d.id = diary));
drop policy if exists "일기 하트: 거두기" on public.diary_hearts;
create policy "일기 하트: 거두기" on public.diary_hearts for delete to authenticated using (liker = (select auth.uid()));
create or replace function doory_private.dcomment_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'login'; end if;
  select left(r.name, 12) into new.who from public.rooms r where r.user_id = me; if new.who is null then raise exception 'need_room'; end if;
  if (select count(*) from public.diary_comments c where c.author = me and c.created_at > now() - interval '1 minute') >= 10 then raise exception 'slow'; end if;
  new.author := me; new.body := btrim(new.body); new.created_at := now(); return new;
end $$;
revoke all on function doory_private.dcomment_before() from public, anon, authenticated;
drop trigger if exists dcomment_before on public.diary_comments;
create trigger dcomment_before before insert on public.diary_comments for each row execute function doory_private.dcomment_before();
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon','dm','salonroom','stay','design','wish','photo','pcomment','diary','dcomment'));
select (select count(*) from pg_policies where tablename in ('diaries','diary_comments','diary_hearts')) as pols, (select count(*) from public.diaries) as n;
