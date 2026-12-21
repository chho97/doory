-- 도어리 004: 숏폼 영상·사진 글, 좋아요, 댓글, 스토리, 그룹, 차단, 열쇠코인·상점
-- 모든 표는 행 단위 보안(RLS)을 켜고, 쓰기는 본인 것만 허용한다.

-- ───────── 글(숏폼 영상 · 사진) ─────────
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('video','photo')),
  path text not null check (char_length(path) <= 200),
  caption text not null default '' check (char_length(caption) <= 150),
  group_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists posts_owner_idx on public.posts (owner, created_at desc);
create index if not exists posts_new_idx on public.posts (created_at desc);
alter table public.posts enable row level security;
create policy "posts: 누구나 보기" on public.posts for select to anon, authenticated using (true);
create policy "posts: 내 글 올리기" on public.posts for insert to authenticated
  with check ((select auth.uid()) = owner and split_part(path, '/', 1) = (select auth.uid())::text);
create policy "posts: 내 글 고치기" on public.posts for update to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "posts: 내 글 지우기" on public.posts for delete to authenticated using ((select auth.uid()) = owner);

-- ───────── 좋아요 ─────────
create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  liker uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, liker)
);
alter table public.post_likes enable row level security;
create policy "likes: 누구나 세기" on public.post_likes for select to anon, authenticated using (true);
create policy "likes: 내 좋아요" on public.post_likes for insert to authenticated with check ((select auth.uid()) = liker);
create policy "likes: 내 좋아요 취소" on public.post_likes for delete to authenticated using ((select auth.uid()) = liker);

-- ───────── 댓글 ─────────
create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author uuid not null references auth.users(id) on delete cascade,
  who text not null check (char_length(who) between 1 and 10),
  body text not null check (char_length(body) between 1 and 100),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.post_comments (post_id, created_at);
alter table public.post_comments enable row level security;
create policy "comments: 누구나 읽기" on public.post_comments for select to anon, authenticated using (true);
create policy "comments: 내 이름으로 쓰기" on public.post_comments for insert to authenticated with check ((select auth.uid()) = author);
create policy "comments: 쓴 사람이나 글 주인이 지우기" on public.post_comments for delete to authenticated
  using ((select auth.uid()) = author or (select auth.uid()) = (select p.owner from public.posts p where p.id = post_id));

-- ───────── 스토리(24시간) ─────────
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('video','photo')),
  path text not null check (char_length(path) <= 200),
  caption text not null default '' check (char_length(caption) <= 60),
  created_at timestamptz not null default now()
);
create index if not exists stories_new_idx on public.stories (created_at desc);
alter table public.stories enable row level security;
create policy "stories: 24시간 동안 보기" on public.stories for select to anon, authenticated using (created_at > now() - interval '24 hours');
create policy "stories: 내 스토리 올리기" on public.stories for insert to authenticated
  with check ((select auth.uid()) = owner and split_part(path, '/', 1) = (select auth.uid())::text);
create policy "stories: 내 스토리 지우기" on public.stories for delete to authenticated using ((select auth.uid()) = owner);

-- ───────── 그룹 ─────────
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  intro text not null default '' check (char_length(intro) <= 80),
  emoji text not null default '🏠' check (char_length(emoji) <= 4),
  created_at timestamptz not null default now()
);
alter table public.groups enable row level security;
create policy "groups: 누구나 보기" on public.groups for select to anon, authenticated using (true);
create policy "groups: 만들기" on public.groups for insert to authenticated with check ((select auth.uid()) = owner);
create policy "groups: 주인이 고치기" on public.groups for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "groups: 주인이 지우기" on public.groups for delete to authenticated using ((select auth.uid()) = owner);

create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  member uuid not null references auth.users(id) on delete cascade,
  who text not null check (char_length(who) between 1 and 10),
  joined_at timestamptz not null default now(),
  primary key (group_id, member)
);
alter table public.group_members enable row level security;
create policy "members: 누구나 보기" on public.group_members for select to anon, authenticated using (true);
create policy "members: 내가 들어가기" on public.group_members for insert to authenticated with check ((select auth.uid()) = member);
create policy "members: 나가기 또는 주인이 내보내기" on public.group_members for delete to authenticated
  using ((select auth.uid()) = member or (select auth.uid()) = (select g.owner from public.groups g where g.id = group_id));

-- 그룹에 올리는 글은 그 그룹 멤버만
alter table public.posts add constraint posts_group_fk foreign key (group_id) references public.groups(id) on delete set null;
create policy "posts: 그룹 글은 멤버만" on public.posts as restrictive for insert to authenticated
  with check (group_id is null or exists (select 1 from public.group_members m where m.group_id = posts.group_id and m.member = (select auth.uid())));

-- ───────── 차단 ─────────
create table if not exists public.blocks (
  blocker uuid not null references auth.users(id) on delete cascade,
  blocked uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);
alter table public.blocks enable row level security;
create policy "blocks: 내 차단 목록만 보기" on public.blocks for select to authenticated using ((select auth.uid()) = blocker or (select auth.uid()) = blocked);
create policy "blocks: 차단하기" on public.blocks for insert to authenticated with check ((select auth.uid()) = blocker);
create policy "blocks: 차단 풀기" on public.blocks for delete to authenticated using ((select auth.uid()) = blocker);

-- 나를 차단한 사람에게는 쪽지·댓글·일촌평을 남길 수 없음
create policy "notes: 차단당하면 못 붙임" on public.notes as restrictive for insert to authenticated
  with check (not exists (select 1 from public.blocks b where b.blocker = notes.room and b.blocked = (select auth.uid())));
create policy "comments: 차단당하면 못 씀" on public.post_comments as restrictive for insert to authenticated
  with check (not exists (select 1 from public.blocks b join public.posts p on p.owner = b.blocker where p.id = post_comments.post_id and b.blocked = (select auth.uid())));

-- ───────── 열쇠코인 · 상점 ─────────
create table if not exists public.shop_items (
  id text primary key,
  kind text not null check (kind in ('bgm','furniture')),
  name text not null,
  price int not null check (price >= 0)
);
alter table public.shop_items enable row level security;
create policy "shop: 누구나 보기" on public.shop_items for select to anon, authenticated using (true);
insert into public.shop_items (id, kind, name, price) values
  ('bgm:jazz','bgm','심야 재즈바',30), ('bgm:summer','bgm','여름 바다',30), ('bgm:waltz','bgm','회전목마 왈츠',40),
  ('bgm:arcade','bgm','오락실 보스전',40), ('bgm:lullaby','bgm','별빛 자장가',50)
on conflict (id) do nothing;

create table if not exists public.purchases (
  buyer uuid not null references auth.users(id) on delete cascade,
  item text not null references public.shop_items(id),
  price int not null default 0,
  created_at timestamptz not null default now(),
  primary key (buyer, item)
);
alter table public.purchases enable row level security;
create policy "purchases: 내 구매만 보기" on public.purchases for select to authenticated using ((select auth.uid()) = buyer);
create policy "purchases: 내가 사기" on public.purchases for insert to authenticated with check ((select auth.uid()) = buyer);

-- 열쇠코인: 서버에 이미 있는 활동 기록으로 계산(따로 저장하지 않아 조작할 수 없음)
create or replace function public.doory_coins(uid uuid) returns int
language sql stable security invoker set search_path = public as $$
  select 20
    + (select count(*) from public.visits v where v.room = uid and v.visitor <> uid)::int
    + 2 * (select count(*) from public.notes n where n.room = uid and n.author <> uid)::int
    + 3 * (select count(distinct (d.created_at at time zone 'Asia/Seoul')::date) from public.diaries d where d.owner = uid)::int
    + 2 * (select count(distinct (p.created_at at time zone 'Asia/Seoul')::date) from public.posts p where p.owner = uid)::int
    + (select count(*) from public.post_likes l join public.posts p on p.id = l.post_id where p.owner = uid and l.liker <> uid)::int
    - coalesce((select sum(price) from public.purchases b where b.buyer = uid), 0)::int
$$;

create or replace function public.doory_buy_check() returns trigger
language plpgsql security invoker set search_path = public as $$
declare p int;
begin
  select price into p from public.shop_items where id = new.item;
  if p is null then raise exception '없는 상품'; end if;
  new.price := p;
  if public.doory_coins(new.buyer) < p then raise exception '열쇠코인이 모자라요'; end if;
  return new;
end $$;
drop trigger if exists doory_buy_check on public.purchases;
create trigger doory_buy_check before insert on public.purchases for each row execute function public.doory_buy_check();

-- ───────── 영상·사진 저장소(공개 읽기, 15MB) ─────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640, array['video/mp4','video/webm','video/quicktime','image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "media: 내 폴더에 올리기" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "media: 내 폴더 읽기" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "media: 내 파일 지우기" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 새 댓글·좋아요 알림(실시간)
alter publication supabase_realtime add table public.post_comments;
alter publication supabase_realtime add table public.post_likes;

grant select on public.posts, public.post_likes, public.post_comments, public.stories, public.groups, public.group_members, public.shop_items to anon, authenticated;
grant insert, update, delete on public.posts, public.post_likes, public.post_comments, public.stories, public.groups, public.group_members, public.blocks, public.purchases to authenticated;
grant select on public.blocks, public.purchases to authenticated;
grant execute on function public.doory_coins(uuid) to anon, authenticated;
