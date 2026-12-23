-- 도어리 053: 글만 올리기·사진 여러 장·글 꾸미기, 프로필 꾸미기
alter table public.posts drop constraint if exists posts_kind_check;
alter table public.posts add constraint posts_kind_check check (kind in ('video','photo','text'));
alter table public.posts drop constraint if exists posts_caption_check;
alter table public.posts add constraint posts_caption_check check (char_length(caption) <= 500);
alter table public.posts add column if not exists pics text[] not null default '{}';
alter table public.posts add column if not exists deco jsonb not null default '{}'::jsonb;
alter table public.posts drop constraint if exists posts_pics_check;
alter table public.posts add constraint posts_pics_check check (cardinality(pics) <= 5 and char_length(array_to_string(pics, ',')) <= 900);
alter table public.posts drop constraint if exists posts_deco_check;
alter table public.posts add constraint posts_deco_check check (jsonb_typeof(deco) = 'object' and char_length(deco::text) <= 1500);
alter table public.posts drop constraint if exists posts_shape_check;
alter table public.posts add constraint posts_shape_check check ((kind = 'text' and path = '' and cardinality(pics) = 0 and char_length(btrim(caption)) > 0) or (kind <> 'text' and path <> ''));

drop policy if exists "posts: 내 글 올리기" on public.posts;
create policy "posts: 내 글 올리기" on public.posts for insert to authenticated
  with check ((select auth.uid()) = owner and (path = '' or split_part(path, '/', 1) = (select auth.uid())::text));
drop policy if exists "guard: 사진 여러 장은 내 폴더만" on public.posts;
create policy "guard: 사진 여러 장은 내 폴더만" on public.posts as restrictive for insert to authenticated
  with check (not exists (select 1 from unnest(pics) x where x is null or split_part(x, '/', 1) <> (select auth.uid())::text));
grant update (caption, audience, deco) on public.posts to authenticated;

alter table public.rooms add column if not exists pro jsonb not null default '{}'::jsonb;
alter table public.rooms drop constraint if exists rooms_pro_check;
alter table public.rooms add constraint rooms_pro_check check (jsonb_typeof(pro) = 'object' and char_length(pro::text) <= 2500);
drop policy if exists "guard: 프로필 금칙어" on public.rooms;
create policy "guard: 프로필 금칙어" on public.rooms as restrictive for insert to authenticated with check (not public.doory_bad(pro::text));
drop policy if exists "guard: 프로필 고치기 금칙어" on public.rooms;
create policy "guard: 프로필 고치기 금칙어" on public.rooms as restrictive for update to authenticated using (true) with check (not public.doory_bad(pro::text));

select conname, pg_get_constraintdef(oid) as d from pg_constraint where conrelid = 'public.posts'::regclass order by 1;
