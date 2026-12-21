-- 도어리 006: 사진·영상 글에 배경음(BGM) 붙이기
alter table public.posts add column if not exists bgm text not null default '' check (bgm in ('','lofi','citypop','chip','piano','rain','dream','jazz','summer','waltz','arcade','lullaby'));
create index if not exists visits_day_idx on public.visits (day);
