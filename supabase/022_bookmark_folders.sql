-- 도어리 022: 저장한 글 폴더(이름 12자까지, 비우면 '기본')
alter table public.bookmarks add column if not exists folder text not null default '' check (char_length(folder) <= 12);
grant update (folder) on public.bookmarks to authenticated;
