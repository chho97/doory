-- 도어리 007: 방명록 그림 낙서
alter table public.notes add column if not exists doodle text not null default ''
  check (char_length(doodle) <= 200 and (doodle = '' or split_part(doodle, '/', 1) = author::text));
