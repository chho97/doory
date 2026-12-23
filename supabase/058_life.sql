-- 도어리 058: 방 공개 범위(전체/열쇠친구만), 단골, 글 주제·투표·나만 보기, 직접 만드는 타임라인, 도전장
alter table public.rooms add column if not exists lock text not null default 'all' check (lock in ('all','friends'));
grant update (lock) on public.rooms to authenticated;
create or replace function doory_private.room_ok(p uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.rooms r where r.user_id = p and r.lock = 'friends' and r.user_id is distinct from (select auth.uid())
    and not exists (select 1 from public.ilchons i where i.status = 'accepted' and ((i.requester = p and i.target = (select auth.uid())) or (i.target = p and i.requester = (select auth.uid()))))) $$;
revoke all on function doory_private.room_ok(uuid) from public; grant execute on function doory_private.room_ok(uuid) to anon, authenticated;
drop policy if exists "guard: 열쇠친구만 들어오는 방" on public.rooms;
create policy "guard: 열쇠친구만 들어오는 방" on public.rooms as restrictive for select to anon, authenticated using (lock = 'all' or user_id = (select auth.uid()) or doory_private.room_ok(user_id));
do $$ declare t text; c text; begin
  foreach t in array array['notes:room','photos:owner','diaries:owner','pyeongs:room','stays:room'] loop
    c := split_part(t, ':', 2); t := split_part(t, ':', 1);
    execute format('drop policy if exists "guard: 친구만 방 보기" on public.%I', t);
    execute format('create policy "guard: 친구만 방 보기" on public.%I as restrictive for select to anon, authenticated using (%I = (select auth.uid()) or doory_private.room_ok(%I))', t, c, c);
  end loop;
  foreach t in array array['notes','pyeongs','stays'] loop
    execute format('drop policy if exists "guard: 친구만 방 남기기" on public.%I', t);
    execute format('create policy "guard: 친구만 방 남기기" on public.%I as restrictive for insert to authenticated with check (doory_private.room_ok(room))', t);
  end loop;
end $$;
-- 잠긴 방도 이름과 얼굴은 보여야 글·댓글에 누가 썼는지 알 수 있음
create or replace function public.room_faces(p_ids uuid[]) returns table (user_id uuid, name text, shirt int, hair int, wear jsonb, locked boolean) language sql stable security definer set search_path = '' as $$
  select r.user_id, r.name, r.shirt::int, r.hair::int, (select e - 'st' - 'voice' - 'bday' - 'greet' - 'outfits' from jsonb_array_elements(case when jsonb_typeof(r.items) = 'array' then r.items else '[]'::jsonb end) e where e->>'type' = '_wear' limit 1), not doory_private.room_ok(r.user_id)
  from public.rooms r where r.user_id = any(p_ids[1:100]) and not doory_private.blocked_by(r.user_id) $$;
revoke all on function public.room_faces(uuid[]) from public; grant execute on function public.room_faces(uuid[]) to anon, authenticated;
create or replace function doory_private.open_room(r public.rooms) returns boolean language sql stable security definer set search_path = '' as $$
  select r.lock = 'all' and jsonb_typeof(r.items) = 'array' and not exists (select 1 from jsonb_array_elements(r.items) e where e->>'type' = '_wear' and e->>'hidden' = 'true') and doory_private.reports_of('room', r.user_id::text) < 3 $$;

-- 단골(한쪽만 눌러도 되는 사이)
create table if not exists public.fans (fan uuid not null default auth.uid() references public.rooms(user_id) on delete cascade, room uuid not null references public.rooms(user_id) on delete cascade, created_at timestamptz not null default now(), primary key (fan, room), check (fan <> room));
create index if not exists fans_room on public.fans (room, created_at desc);
alter table public.fans enable row level security; revoke all on public.fans from anon, authenticated; grant select, delete on public.fans to authenticated; grant insert (room) on public.fans to authenticated;
drop policy if exists "단골: 내 것만 보기" on public.fans; create policy "단골: 내 것만 보기" on public.fans for select to authenticated using (fan = (select auth.uid()) or room = (select auth.uid()));
drop policy if exists "단골: 되기" on public.fans; create policy "단골: 되기" on public.fans for insert to authenticated with check (fan = (select auth.uid()) and not doory_private.blocked_by(room));
drop policy if exists "단골: 그만두기" on public.fans; create policy "단골: 그만두기" on public.fans for delete to authenticated using (fan = (select auth.uid()) or room = (select auth.uid()));
create or replace function public.fan_count(p_room uuid) returns int language sql stable security definer set search_path = '' as $$ select count(*)::int from public.fans f where f.room = p_room $$;
revoke all on function public.fan_count(uuid) from public; grant execute on function public.fan_count(uuid) to anon, authenticated;

-- 글: 주제, 투표, 나만 보기
alter table public.posts add column if not exists topic text not null default '' check (topic in ('','today','day','issue','worry','brag','ask','rec'));
alter table public.posts add column if not exists poll text[] not null default '{}';
alter table public.posts drop constraint if exists posts_poll_check;
alter table public.posts add constraint posts_poll_check check (cardinality(poll) in (0,2,3,4) and array_position(poll, null) is null and char_length(array_to_string(poll, '')) <= 80);
alter table public.posts drop constraint if exists posts_audience_check; alter table public.posts add constraint posts_audience_check check (audience in ('all','friends','me'));
create index if not exists posts_topic on public.posts (topic, created_at desc) where topic <> '';
drop policy if exists "posts: 공개 범위대로 보기" on public.posts;
create policy "posts: 공개 범위대로 보기" on public.posts for select to anon, authenticated using (audience = 'all' or owner = (select auth.uid()) or (audience = 'friends' and public.doory_is_friend(owner)));
drop policy if exists "guard: 투표 금칙어" on public.posts;
create policy "guard: 투표 금칙어" on public.posts as restrictive for insert to authenticated with check (not public.doory_bad(array_to_string(poll, ' ')));
grant insert (topic, poll) on public.posts to authenticated;
create table if not exists public.poll_votes (post uuid not null references public.posts(id) on delete cascade, uid uuid not null default auth.uid() references public.rooms(user_id) on delete cascade, opt smallint not null check (opt between 0 and 3), primary key (post, uid));
create index if not exists poll_votes_uid on public.poll_votes (uid);
alter table public.poll_votes enable row level security; revoke all on public.poll_votes from anon, authenticated;
create or replace function doory_private.post_ok(p uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.posts o where o.id = p and (o.owner = (select auth.uid()) or (doory_private.reports_of('post', o.id::text) < 3 and (o.audience = 'all' or (o.audience = 'friends' and exists (select 1 from public.ilchons i where i.status = 'accepted' and ((i.requester = o.owner and i.target = (select auth.uid())) or (i.target = o.owner and i.requester = (select auth.uid())))))))))  $$;
revoke all on function doory_private.post_ok(uuid) from public, anon, authenticated;
create or replace function public.poll_vote(p_post uuid, p_opt int) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); n int;
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms where user_id = me) then raise exception 'need_room'; end if;
  select cardinality(poll) into n from public.posts where id = p_post; if n is null or p_opt < 0 or p_opt >= n or not doory_private.post_ok(p_post) then raise exception 'gone'; end if;
  insert into public.poll_votes (post, uid, opt) values (p_post, me, p_opt) on conflict (post, uid) do update set opt = excluded.opt;
end $$;
create or replace function public.poll_counts(p_ids uuid[]) returns table (post uuid, opt smallint, n int, mine boolean) language sql stable security definer set search_path = '' as $$
  select v.post, v.opt, count(*)::int, bool_or(v.uid = (select auth.uid())) from public.poll_votes v where v.post = any(p_ids[1:100]) and doory_private.post_ok(v.post) group by v.post, v.opt $$;
revoke all on function public.poll_vote(uuid, int), public.poll_counts(uuid[]) from public, anon; grant execute on function public.poll_vote(uuid, int) to authenticated; grant execute on function public.poll_counts(uuid[]) to anon, authenticated;

-- 직접 만드는 타임라인
create table if not exists public.timelines (id uuid primary key default gen_random_uuid(), owner uuid not null default auth.uid() references public.rooms(user_id) on delete cascade, title text not null check (char_length(btrim(title)) between 1 and 20), color smallint not null default 0 check (color between 0 and 7), audience text not null default 'all' check (audience in ('all','friends','me')), created_at timestamptz not null default now());
create index if not exists timelines_owner on public.timelines (owner, created_at);
create table if not exists public.timeline_items (id bigint generated always as identity primary key, tl uuid not null references public.timelines(id) on delete cascade, owner uuid not null default auth.uid() references public.rooms(user_id) on delete cascade, day date not null, title text not null check (char_length(btrim(title)) between 1 and 40), body text not null default '' check (char_length(body) <= 300), photo text not null default '' check (char_length(photo) <= 200), created_at timestamptz not null default now());
create index if not exists timeline_items_tl on public.timeline_items (tl, day); create index if not exists timeline_items_owner on public.timeline_items (owner);
alter table public.timelines enable row level security; alter table public.timeline_items enable row level security;
revoke all on public.timelines, public.timeline_items from anon, authenticated; grant select on public.timelines, public.timeline_items to anon, authenticated;
grant insert (title, color, audience), update (title, color, audience), delete on public.timelines to authenticated; grant insert (tl, day, title, body, photo), update (day, title, body, photo), delete on public.timeline_items to authenticated;
drop policy if exists "타임라인: 공개 범위대로" on public.timelines; create policy "타임라인: 공개 범위대로" on public.timelines for select to anon, authenticated using (owner = (select auth.uid()) or (doory_private.reports_of('timeline', id::text) < 3 and not doory_private.blocked_by(owner) and doory_private.room_ok(owner) and (audience = 'all' or (audience = 'friends' and public.doory_is_friend(owner)))));
drop policy if exists "타임라인: 만들기" on public.timelines; create policy "타임라인: 만들기" on public.timelines for insert to authenticated with check (owner = (select auth.uid()) and not public.doory_bad(title));
drop policy if exists "타임라인: 고치기" on public.timelines; create policy "타임라인: 고치기" on public.timelines for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()) and not public.doory_bad(title));
drop policy if exists "타임라인: 지우기" on public.timelines; create policy "타임라인: 지우기" on public.timelines for delete to authenticated using (owner = (select auth.uid()));
drop policy if exists "순간: 보이는 타임라인만" on public.timeline_items; create policy "순간: 보이는 타임라인만" on public.timeline_items for select to anon, authenticated using (exists (select 1 from public.timelines t where t.id = tl));
drop policy if exists "순간: 더하기" on public.timeline_items; create policy "순간: 더하기" on public.timeline_items for insert to authenticated with check (owner = (select auth.uid()) and exists (select 1 from public.timelines t where t.id = tl and t.owner = (select auth.uid())) and (photo = '' or split_part(photo, '/', 1) = (select auth.uid())::text) and not public.doory_bad(title) and not public.doory_bad(body));
drop policy if exists "순간: 고치기" on public.timeline_items; create policy "순간: 고치기" on public.timeline_items for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()) and (photo = '' or split_part(photo, '/', 1) = (select auth.uid())::text) and not public.doory_bad(title) and not public.doory_bad(body));
drop policy if exists "순간: 지우기" on public.timeline_items; create policy "순간: 지우기" on public.timeline_items for delete to authenticated using (owner = (select auth.uid()));
create or replace function doory_private.tl_cap() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'timelines' then if (select count(*) from public.timelines t where t.owner = new.owner) >= 20 then raise exception 'full'; end if;
  elsif (select count(*) from public.timeline_items i where i.tl = new.tl) >= 200 then raise exception 'full'; end if; return new;
end $$;
revoke all on function doory_private.tl_cap() from public, anon, authenticated;
drop trigger if exists tl_cap on public.timelines; create trigger tl_cap before insert on public.timelines for each row execute function doory_private.tl_cap();
drop trigger if exists tl_cap on public.timeline_items; create trigger tl_cap before insert on public.timeline_items for each row execute function doory_private.tl_cap();
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon','dm','salonroom','stay','design','wish','photo','pcomment','diary','dcomment','chain','timeline'));

-- 도전장
alter table public.play_scores drop constraint if exists play_scores_game_check; alter table public.play_scores add constraint play_scores_game_check check (game in ('fish','ten'));
create table if not exists public.challenges (id bigint generated always as identity primary key, a uuid not null references public.rooms(user_id) on delete cascade, b uuid not null references public.rooms(user_id) on delete cascade, game text not null check (game in ('fish','ten')), a_score int not null check (a_score between 1 and 3000), b_score int check (b_score between 0 and 3000), created_at timestamptz not null default now(), done_at timestamptz, check (a <> b));
create index if not exists challenges_a on public.challenges (a, created_at desc); create index if not exists challenges_b on public.challenges (b, created_at desc);
alter table public.challenges enable row level security; revoke all on public.challenges from anon, authenticated; grant select on public.challenges to authenticated;
drop policy if exists "도전장: 주고받은 사람만" on public.challenges; create policy "도전장: 주고받은 사람만" on public.challenges for select to authenticated using (a = (select auth.uid()) or b = (select auth.uid()));
create or replace function public.chal_send(p_to uuid, p_game text, p_score int) returns bigint language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r bigint;
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms where user_id = me) then raise exception 'need_room'; end if;
  if p_to = me then raise exception 'self'; end if; if not exists (select 1 from public.rooms where user_id = p_to) or exists (select 1 from public.blocks x where (x.blocker = p_to and x.blocked = me) or (x.blocker = me and x.blocked = p_to)) then raise exception 'gone'; end if;
  perform pg_advisory_xact_lock(hashtext('chal:' || me::text));
  if (select count(*) from public.challenges c where c.a = me and c.created_at > now() - interval '1 day') >= 10 then raise exception 'enough'; end if;
  if exists (select 1 from public.challenges c where c.a = me and c.b = p_to and c.game = p_game and c.done_at is null and c.created_at > now() - interval '2 days') then raise exception 'open'; end if;
  insert into public.challenges (a, b, game, a_score) values (me, p_to, p_game, p_score) returning id into r; return r;
end $$;
create or replace function public.chal_play(p_id bigint, p_score int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c public.challenges;
begin
  update public.challenges x set b_score = p_score, done_at = now() where x.id = p_id and x.b = (select auth.uid()) and x.done_at is null and x.created_at > now() - interval '2 days' returning * into c;
  if c.id is null then raise exception 'gone'; end if; return jsonb_build_object('a', c.a_score, 'b', c.b_score);
end $$;
create or replace function public.chal_stat(p_room uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('win', count(*) filter (where (c.a = p_room and c.a_score > c.b_score) or (c.b = p_room and c.b_score > c.a_score)), 'lose', count(*) filter (where (c.a = p_room and c.a_score < c.b_score) or (c.b = p_room and c.b_score < c.a_score)), 'draw', count(*) filter (where c.a_score = c.b_score)) from public.challenges c where c.done_at is not null and (c.a = p_room or c.b = p_room) $$;
revoke all on function public.chal_send(uuid, text, int), public.chal_play(bigint, int), public.chal_stat(uuid) from public, anon; grant execute on function public.chal_send(uuid, text, int), public.chal_play(bigint, int) to authenticated; grant execute on function public.chal_stat(uuid) to anon, authenticated;
select (select count(*) from public.rooms where lock = 'all') as rooms, (select count(*) from pg_policies where policyname like 'guard: 친구만%') as g, (select count(*) from pg_tables where schemaname = 'public' and not rowsecurity) as norls;
