-- 도어리 019: 피드 글은 설명(caption)만 고칠 수 있게
revoke update on public.posts from authenticated;
grant update (caption) on public.posts to authenticated;
