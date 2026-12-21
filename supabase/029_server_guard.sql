-- 도어리 029: 서버에서도 금칙어 막기 + 신고 3번 쌓인 글 자동 가리기
create or replace function public.doory_bad(t text) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(t, '') ~* '(씨발|시발|씨빨|시빨|ㅅㅂ|ㅆㅂ|개새|개색|병신|븅신|ㅂㅅ|좆|존나|졸라|ㅈㄴ|닥쳐|꺼져|미친놈|미친년|fuck|shit|bitch)'
      or regexp_replace(coalesce(t, ''), '[[:space:][:digit:][:punct:]]', '', 'g') ~* '(씨발|시발|씨빨|시빨|ㅅㅂ|ㅆㅂ|개새|개색|병신|븅신|ㅂㅅ|좆|존나|졸라|ㅈㄴ|닥쳐|꺼져|미친놈|미친년|fuck|shit|bitch)'
$$;

-- 새로 쓰는 글(이미 있는 글은 그대로)
drop policy if exists "guard: 쪽지 금칙어" on public.notes;
create policy "guard: 쪽지 금칙어" on public.notes as restrictive for insert to authenticated with check (not public.doory_bad(body));
drop policy if exists "guard: 쪽지 답글 금칙어" on public.notes;
create policy "guard: 쪽지 답글 금칙어" on public.notes as restrictive for update to authenticated using (true) with check (not public.doory_bad(reply));
drop policy if exists "guard: 댓글 금칙어" on public.post_comments;
create policy "guard: 댓글 금칙어" on public.post_comments as restrictive for insert to authenticated with check (not public.doory_bad(body));
drop policy if exists "guard: 글 금칙어" on public.posts;
create policy "guard: 글 금칙어" on public.posts as restrictive for insert to authenticated with check (not public.doory_bad(caption));
drop policy if exists "guard: 글 고치기 금칙어" on public.posts;
create policy "guard: 글 고치기 금칙어" on public.posts as restrictive for update to authenticated using (true) with check (not public.doory_bad(caption));
drop policy if exists "guard: 스토리 금칙어" on public.stories;
create policy "guard: 스토리 금칙어" on public.stories as restrictive for insert to authenticated with check (not public.doory_bad(caption));
drop policy if exists "guard: 다이어리 금칙어" on public.diaries;
create policy "guard: 다이어리 금칙어" on public.diaries as restrictive for insert to authenticated with check (not public.doory_bad(body));
drop policy if exists "guard: 한마디 금칙어" on public.pyeongs;
create policy "guard: 한마디 금칙어" on public.pyeongs as restrictive for insert to authenticated with check (not public.doory_bad(body));
drop policy if exists "guard: 한마디 고치기 금칙어" on public.pyeongs;
create policy "guard: 한마디 고치기 금칙어" on public.pyeongs as restrictive for update to authenticated using (true) with check (not public.doory_bad(body));
drop policy if exists "guard: 그룹 금칙어" on public.groups;
create policy "guard: 그룹 금칙어" on public.groups as restrictive for insert to authenticated with check (not public.doory_bad(name) and not public.doory_bad(intro));

-- 신고 3명 이상이면 쓴 사람 말고는 안 보이게(신고 수는 바깥에 안 드러나는 곳에서 셈)
create schema if not exists doory_private;
revoke all on schema doory_private from public;
grant usage on schema doory_private to anon, authenticated;
create or replace function doory_private.reports_of(k text, t text) returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.reports r where r.kind = k and r.target = t
$$;
revoke all on function doory_private.reports_of(text, text) from public;
grant execute on function doory_private.reports_of(text, text) to anon, authenticated;
create index if not exists reports_target_idx on public.reports (kind, target);
drop policy if exists "guard: 신고 많은 글 가리기" on public.posts;
create policy "guard: 신고 많은 글 가리기" on public.posts as restrictive for select to anon, authenticated
  using (owner = (select auth.uid()) or doory_private.reports_of('post', id::text) < 3);
drop policy if exists "guard: 신고 많은 댓글 가리기" on public.post_comments;
create policy "guard: 신고 많은 댓글 가리기" on public.post_comments as restrictive for select to anon, authenticated
  using (author = (select auth.uid()) or doory_private.reports_of('comment', id::text) < 3);
drop policy if exists "guard: 신고 많은 스토리 가리기" on public.stories;
create policy "guard: 신고 많은 스토리 가리기" on public.stories as restrictive for select to anon, authenticated
  using (owner = (select auth.uid()) or doory_private.reports_of('story', id::text) < 3);
