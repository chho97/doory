-- 도어리 071: 그림 맞히기 — 그려 두면 이웃이 나중에 와서 맞혀요. 답은 맞힌 사람에게만 알려 줘요
create table if not exists public.draw_quiz (id uuid primary key default gen_random_uuid(), author uuid not null references public.rooms(user_id) on delete cascade, name text not null check (char_length(name) between 1 and 12), word text not null check (word ~ '^[가-힣]{1,8}$'), art jsonb not null check (jsonb_typeof(art) = 'array' and jsonb_array_length(art) between 1 and 400 and pg_column_size(art) < 60000), created_at timestamptz not null default now());
create table if not exists public.draw_tries (quiz uuid not null references public.draw_quiz(id) on delete cascade, uid uuid not null references public.rooms(user_id) on delete cascade, n int not null default 0, ok boolean not null default false, at timestamptz not null default now(), primary key (quiz, uid));
create index if not exists draw_quiz_at on public.draw_quiz (created_at desc); create index if not exists draw_quiz_author on public.draw_quiz (author, created_at desc); create index if not exists draw_tries_uid on public.draw_tries (uid);
alter table public.draw_quiz enable row level security; alter table public.draw_tries enable row level security; revoke all on public.draw_quiz, public.draw_tries from public, anon, authenticated;
create or replace function public.draw_post(p_word text, p_art jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); nm text; i uuid;
begin
  if me is null then raise exception 'login'; end if; select left(r.name, 12) into nm from public.rooms r where r.user_id = me; if nm is null then raise exception 'need_room'; end if;
  if public.doory_bad(p_word) then raise exception 'bad_words'; end if; if octet_length(p_art::text) > 40000 then raise exception 'too_big'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 71)); if (select count(*) from public.draw_quiz q where q.author = me and q.created_at > now() - interval '1 day') >= 6 then raise exception 'enough'; end if;
  insert into public.draw_quiz (author, name, word, art) values (me, nm, p_word, p_art) returning id into i; return i;
end $$;
create or replace function public.draw_list() returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select (select auth.uid()) as id) select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'by', q.author, 'who', q.name, 'at', q.created_at, 'art', q.art, 'len', char_length(q.word), 'n', coalesce(t.n, 0), 'ok', coalesce(t.ok, false), 'mine', coalesce(q.author = me.id, false),
    'word', case when q.author = me.id or t.ok or t.n >= 8 then q.word end, 'hint', case when t.n >= 4 then left(q.word, 1) end, 'solved', (select count(*) from public.draw_tries x where x.quiz = q.id and x.ok), 'first', (select r.name from public.draw_tries x join public.rooms r on r.user_id = x.uid where x.quiz = q.id and x.ok order by x.at limit 1)) order by q.created_at desc), '[]'::jsonb)
  from me, (select * from public.draw_quiz d where (d.author = (select auth.uid()) or (doory_private.reports_of('draw', d.id::text) < 3 and not doory_private.blocked_by(d.author) and not exists (select 1 from public.blocks b where b.blocker = (select auth.uid()) and b.blocked = d.author))) order by d.created_at desc limit 40) q left join public.draw_tries t on t.quiz = q.id and t.uid = (select auth.uid()) $$;
create or replace function public.draw_guess(p_id uuid, p_word text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); q public.draw_quiz; k int; hit boolean; done boolean;
begin
  if me is null then raise exception 'login'; end if; if not exists (select 1 from public.rooms r where r.user_id = me) then raise exception 'need_room'; end if;
  select * into q from public.draw_quiz d where d.id = p_id; if not found or doory_private.blocked_by(q.author) then raise exception 'gone'; end if; if q.author = me then raise exception 'mine'; end if;
  hit := regexp_replace(coalesce(p_word, ''), '\s', '', 'g') = q.word;
  insert into public.draw_tries as t (quiz, uid, n, ok) values (p_id, me, 1, hit) on conflict (quiz, uid) do update set n = t.n + 1, ok = hit, at = now() where not t.ok and t.n < 8 returning n into k; if k is null then raise exception 'done'; end if;
  if hit then perform doory_private.push_add(q.author, me, 'draw'); end if;
  return jsonb_build_object('ok', hit, 'n', k, 'left', 8 - k, 'word', case when hit or k >= 8 then q.word end, 'hint', case when k >= 4 then left(q.word, 1) end, 'solved', (select count(*) from public.draw_tries x where x.quiz = p_id and x.ok));
end $$;
create or replace function public.draw_del(p_id uuid) returns void language sql security definer set search_path = '' as $$ delete from public.draw_quiz q where q.id = p_id and q.author = (select auth.uid()) $$;
revoke all on function public.draw_post(text, jsonb), public.draw_list(), public.draw_guess(uuid, text), public.draw_del(uuid) from public, anon; grant execute on function public.draw_post(text, jsonb), public.draw_list(), public.draw_guess(uuid, text), public.draw_del(uuid) to authenticated; grant execute on function public.draw_list() to anon;
alter table public.reports drop constraint reports_kind_check; alter table public.reports add constraint reports_kind_check check (kind in ('room','post','comment','story','note','salon','dm','salonroom','stay','design','wish','photo','pcomment','diary','dcomment','chain','timeline','draw'));
select jsonb_typeof(public.draw_list()) as t, (select count(*) from pg_proc where proname like 'draw\_%') as fn, has_table_privilege('authenticated','public.draw_quiz','select') as leak;
