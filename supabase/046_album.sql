-- 도어리 046: 사진첩(앨범·설명·공개 범위·댓글·하트·지우기)
alter table public.photos add column if not exists album text not null default '' check (char_length(album) <= 12);
alter table public.photos add column if not exists caption text not null default '' check (char_length(caption) <= 60);
alter table public.photos add column if not exists vis smallint not null default 0 check (vis between 0 and 2);
alter table public.photos add column if not exists daily boolean not null default true;
drop policy if exists "photos 표: 누구나 구경" on public.photos;
drop policy if exists "photos 표: 공개 범위대로 보기" on public.photos;
create policy "photos 표: 공개 범위대로 보기" on public.photos for select to anon, authenticated
  using (owner = (select auth.uid()) or (doory_private.reports_of('photo', id::text) < 3 and not doory_private.blocked_by(owner) and (vis = 0 or (vis = 1 and public.doory_is_friend(owner)))));
drop policy if exists "photos 표: 내 사진 고치기" on public.photos;
create policy "photos 표: 내 사진 고치기" on public.photos for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
grant update (album, caption, vis) on public.photos to authenticated;
drop policy if exists "guard: 사진 금칙어" on public.photos;
create policy "guard: 사진 금칙어" on public.photos as restrictive for insert to authenticated with check (not public.doory_bad(caption) and not public.doory_bad(album));
drop policy if exists "guard: 사진 고치기 금칙어" on public.photos;
create policy "guard: 사진 고치기 금칙어" on public.photos as restrictive for update to authenticated using (true) with check (not public.doory_bad(caption) and not public.doory_bad(album));
create or replace function doory_private.photo_cap() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.photos p where p.owner = new.owner) >= 300 then raise exception 'photo_full'; end if; return new;
end $$;
revoke all on function doory_private.photo_cap() from public, anon, authenticated;
drop trigger if exists photo_cap on public.photos;
create trigger photo_cap before insert on public.photos for each row execute function doory_private.photo_cap();

-- 사진 파일 지우기(지금까지 이 규칙이 없으면 파일이 남아요)
drop policy if exists "photos: 내 파일 지우기" on storage.objects;
create policy "photos: 내 파일 지우기" on storage.objects for delete to authenticated using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create table if not exists public.photo_comments (
  id bigint generated always as identity primary key,
  photo bigint not null references public.photos(id) on delete cascade,
  author uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  who text not null default '',
  body text not null check (char_length(btrim(body)) between 1 and 60),
  created_at timestamptz not null default now()
);
create index if not exists photo_comments_photo on public.photo_comments (photo, id);
create index if not exists photo_comments_author on public.photo_comments (author);
create table if not exists public.photo_hearts (
  photo bigint not null references public.photos(id) on delete cascade,
  liker uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  created_at timestamptz not null default now(), primary key (photo, liker)
);
create index if not exists photo_hearts_liker on public.photo_hearts (liker);
alter table public.photo_comments enable row level security;
alter table public.photo_hearts enable row level security;
revoke all on public.photo_comments, public.photo_hearts from anon, authenticated;
grant select on public.photo_comments, public.photo_hearts to anon, authenticated;
grant insert (photo, body), delete on public.photo_comments to authenticated;
grant insert (photo), delete on public.photo_hearts to authenticated;
drop policy if exists "사진 댓글: 보이는 사진만" on public.photo_comments;
create policy "사진 댓글: 보이는 사진만" on public.photo_comments for select to anon, authenticated
  using (exists (select 1 from public.photos p where p.id = photo) and (author = (select auth.uid()) or (doory_private.reports_of('pcomment', id::text) < 3 and not doory_private.blocked_by(author))));
drop policy if exists "사진 댓글: 보이는 사진에 달기" on public.photo_comments;
create policy "사진 댓글: 보이는 사진에 달기" on public.photo_comments for insert to authenticated
  with check (author = (select auth.uid()) and exists (select 1 from public.photos p where p.id = photo) and not public.doory_bad(body));
drop policy if exists "사진 댓글: 쓴 사람·사진 주인이 지우기" on public.photo_comments;
create policy "사진 댓글: 쓴 사람·사진 주인이 지우기" on public.photo_comments for delete to authenticated
  using (author = (select auth.uid()) or exists (select 1 from public.photos p where p.id = photo and p.owner = (select auth.uid())));
drop policy if exists "사진 하트: 보이는 사진만" on public.photo_hearts;
create policy "사진 하트: 보이는 사진만" on public.photo_hearts for select to anon, authenticated using (exists (select 1 from public.photos p where p.id = photo));
drop policy if exists "사진 하트: 누르기" on public.photo_hearts;
create policy "사진 하트: 누르기" on public.photo_hearts for insert to authenticated with check (liker = (select auth.uid()) and exists (select 1 from public.photos p where p.id = photo));
drop policy if exists "사진 하트: 거두기" on public.photo_hearts;
create policy "사진 하트: 거두기" on public.photo_hearts for delete to authenticated using (liker = (select auth.uid()));
create or replace function doory_private.pcomment_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'login'; end if;
  select left(r.name, 12) into new.who from public.rooms r where r.user_id = me; if new.who is null then raise exception 'need_room'; end if;
  if (select count(*) from public.photo_comments c where c.author = me and c.created_at > now() - interval '1 minute') >= 10 then raise exception 'slow'; end if;
  new.author := me; new.body := btrim(new.body); new.created_at := now(); return new;
end $$;
revoke all on function doory_private.pcomment_before() from public, anon, authenticated;
drop trigger if exists pcomment_before on public.photo_comments;
create trigger pcomment_before before insert on public.photo_comments for each row execute function doory_private.pcomment_before();
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon','dm','salonroom','stay','design','wish','photo','pcomment'));
select (select count(*) from pg_policies where tablename in ('photos','photo_comments','photo_hearts')) as pols, (select count(*) from pg_policies where schemaname='storage' and policyname like 'photos:%') as st, (select count(*) from public.photos) as n;
