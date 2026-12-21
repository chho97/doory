-- 도어리 020: 댓글 답글(한 단계), 댓글 좋아요
alter table public.post_comments add column if not exists parent uuid references public.post_comments(id) on delete cascade;
create or replace function public.doory_comment_parent_check() returns trigger language plpgsql set search_path = public as $$
begin
  if new.parent is not null and not exists (select 1 from public.post_comments c where c.id = new.parent and c.post_id = new.post_id and c.parent is null) then
    raise exception '답글은 같은 글의 댓글에만 달 수 있어요';
  end if;
  return new;
end $$;
drop trigger if exists comment_parent_check on public.post_comments;
create trigger comment_parent_check before insert on public.post_comments for each row execute function public.doory_comment_parent_check();
create table if not exists public.comment_likes (
  comment_id uuid not null references public.post_comments(id) on delete cascade,
  liker uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, liker)
);
alter table public.comment_likes enable row level security;
drop policy if exists "comment_likes: 누구나 세기" on public.comment_likes;
create policy "comment_likes: 누구나 세기" on public.comment_likes for select to anon, authenticated using (true);
drop policy if exists "comment_likes: 내 좋아요" on public.comment_likes;
create policy "comment_likes: 내 좋아요" on public.comment_likes for insert to authenticated with check ((select auth.uid()) = liker);
drop policy if exists "comment_likes: 내 좋아요 취소" on public.comment_likes;
create policy "comment_likes: 내 좋아요 취소" on public.comment_likes for delete to authenticated using ((select auth.uid()) = liker);
grant select on public.comment_likes to anon, authenticated;
grant insert, delete on public.comment_likes to authenticated;
