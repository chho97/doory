-- 도어리 048: 사랑방 놀이(끝말잇기, 둘 중 하나, 붕어빵 굽기)
create table if not exists public.chain_words (
  id bigint generated always as identity primary key,
  uid uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  name text not null default '',
  word text not null check (word ~ '^[가-힣]{2,7}$'),
  fresh boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists chain_words_uid on public.chain_words (uid);
create index if not exists chain_words_word on public.chain_words (word, id desc);
alter table public.chain_words enable row level security;
revoke all on public.chain_words from anon, authenticated;
grant select on public.chain_words to anon, authenticated;
grant insert (word, fresh), delete on public.chain_words to authenticated;
-- 앞 낱말의 끝 글자로 시작할 수 있는 글자(두음법칙까지)
create or replace function doory_private.chain_ok(prev text, nxt text) returns boolean language plpgsql immutable set search_path = '' as $$
declare a text := right(prev, 1); b text := left(nxt, 1); c int := ascii(right(prev, 1)) - 44032; i int; m int; f int;
begin
  if a = b then return true; end if; if c < 0 or c > 11171 then return false; end if;
  i := c / 588; m := (c % 588) / 28; f := c % 28;
  if i = 5 then return b = chr(44032 + (case when m in (2,3,6,7,12,17,20) then 11 else 2 end) * 588 + m * 28 + f); end if;
  if i = 2 and m in (6,12,17,20) then return b = chr(44032 + 11 * 588 + m * 28 + f); end if;
  return false;
end $$;
create or replace function doory_private.chain_last() returns bigint language sql stable security definer set search_path = '' as $$
  select max(c.id) from public.chain_words c where doory_private.reports_of('chain', c.id::text) < 3 $$;
create or replace function doory_private.chain_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); p public.chain_words; run bigint;
begin
  if me is null then raise exception 'login'; end if;
  perform pg_advisory_xact_lock(48001);
  select left(r.name, 12) into new.name from public.rooms r where r.user_id = me; if new.name is null then raise exception 'need_room'; end if;
  new.uid := me; new.word := btrim(new.word); new.created_at := now();
  if public.doory_bad(new.word) then raise exception 'bad'; end if;
  select * into p from public.chain_words c where c.id = doory_private.chain_last();
  if p.id is null then new.fresh := true; return new; end if;
  if new.fresh then if p.created_at > now() - interval '2 hours' then raise exception 'not_yet'; end if; return new; end if;
  if p.uid = me and p.created_at > now() - interval '10 minutes' then raise exception 'twice'; end if;
  if not doory_private.chain_ok(p.word, new.word) then raise exception 'no_match'; end if;
  select coalesce(max(c.id), 0) into run from public.chain_words c where c.fresh;
  if exists (select 1 from public.chain_words c where c.word = new.word and c.id >= run) then raise exception 'used'; end if;
  return new;
end $$;
revoke all on function doory_private.chain_before() from public, anon, authenticated;
revoke all on function doory_private.chain_ok(text, text) from public, anon, authenticated;
revoke all on function doory_private.chain_last() from public; grant execute on function doory_private.chain_last() to authenticated;
drop trigger if exists chain_before on public.chain_words;
create trigger chain_before before insert on public.chain_words for each row execute function doory_private.chain_before();
drop policy if exists "끝말: 보기" on public.chain_words;
create policy "끝말: 보기" on public.chain_words for select to anon, authenticated using (uid = (select auth.uid()) or doory_private.reports_of('chain', id::text) < 3);
drop policy if exists "끝말: 잇기" on public.chain_words;
create policy "끝말: 잇기" on public.chain_words for insert to authenticated with check (uid = (select auth.uid()));
drop policy if exists "끝말: 마지막 내 낱말 거두기" on public.chain_words;
create policy "끝말: 마지막 내 낱말 거두기" on public.chain_words for delete to authenticated using (uid = (select auth.uid()) and id = (select doory_private.chain_last()));

create table if not exists public.balance_votes (
  day date not null default ((now() at time zone 'Asia/Seoul')::date),
  uid uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  side smallint not null check (side in (0, 1)), primary key (day, uid)
);
create index if not exists balance_votes_uid on public.balance_votes (uid);
alter table public.balance_votes enable row level security;
revoke all on public.balance_votes from anon, authenticated;
grant select, insert (side), update (side) on public.balance_votes to authenticated;
drop policy if exists "둘 중 하나: 내 것만 보기" on public.balance_votes;
create policy "둘 중 하나: 내 것만 보기" on public.balance_votes for select to authenticated using (uid = (select auth.uid()));
drop policy if exists "둘 중 하나: 고르기" on public.balance_votes;
create policy "둘 중 하나: 고르기" on public.balance_votes for insert to authenticated with check (uid = (select auth.uid()) and day = (now() at time zone 'Asia/Seoul')::date);
drop policy if exists "둘 중 하나: 바꾸기" on public.balance_votes;
create policy "둘 중 하나: 바꾸기" on public.balance_votes for update to authenticated using (uid = (select auth.uid()) and day = (now() at time zone 'Asia/Seoul')::date) with check (uid = (select auth.uid()));
-- 누가 골랐는지는 숨기고, 고른 사람에게 수만 알려 줘요
create or replace function public.balance_counts() returns table (a bigint, b bigint) language sql stable security definer set search_path = '' as $$
  select count(*) filter (where v.side = 0), count(*) filter (where v.side = 1) from public.balance_votes v
  where v.day = (now() at time zone 'Asia/Seoul')::date and exists (select 1 from public.balance_votes m where m.uid = (select auth.uid()) and m.day = (now() at time zone 'Asia/Seoul')::date) $$;
revoke all on function public.balance_counts() from public, anon; grant execute on function public.balance_counts() to authenticated;

create table if not exists public.play_scores (
  uid uuid not null default auth.uid() references public.rooms(user_id) on delete cascade,
  game text not null check (game in ('fish')),
  week date not null default '2000-01-03',
  name text not null default '', score int not null check (score between 1 and 3000),
  updated_at timestamptz not null default now(), primary key (uid, game, week)
);
create index if not exists play_scores_rank on public.play_scores (game, week, score desc);
alter table public.play_scores enable row level security;
revoke all on public.play_scores from anon, authenticated;
grant select on public.play_scores to anon, authenticated; grant insert (game, score) on public.play_scores to authenticated;
create or replace function doory_private.score_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); w date := date_trunc('week', now() at time zone 'Asia/Seoul')::date;
begin
  if me is null then raise exception 'login'; end if;
  select left(r.name, 12) into new.name from public.rooms r where r.user_id = me; if new.name is null then raise exception 'need_room'; end if;
  new.uid := me; new.week := w; new.updated_at := now();
  update public.play_scores s set score = greatest(s.score, new.score), name = new.name, updated_at = case when new.score > s.score then now() else s.updated_at end where s.uid = me and s.game = new.game and s.week = w;
  if found then return null; end if; return new;
end $$;
revoke all on function doory_private.score_before() from public, anon, authenticated;
drop trigger if exists score_before on public.play_scores;
create trigger score_before before insert on public.play_scores for each row execute function doory_private.score_before();
drop policy if exists "점수: 보기" on public.play_scores;
create policy "점수: 보기" on public.play_scores for select to anon, authenticated using (true);
drop policy if exists "점수: 내 점수 남기기" on public.play_scores;
create policy "점수: 내 점수 남기기" on public.play_scores for insert to authenticated with check (uid = (select auth.uid()));
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon','dm','salonroom','stay','design','wish','photo','pcomment','diary','dcomment','chain'));
select doory_private.chain_ok('나무','무지개') as a, doory_private.chain_ok('겨울','울음') as b, doory_private.chain_ok('요리','이름') as c, doory_private.chain_ok('미래','내일') as d, doory_private.chain_ok('소녀','여름') as e, doory_private.chain_ok('나무','사과') as f, (select count(*) from pg_policies where tablename in ('chain_words','balance_votes','play_scores')) as pols;
