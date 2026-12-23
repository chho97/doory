-- 도어리 052: 주인 없는 파일 찾기(서버 기능만 부름)
create or replace function public.stray_files() returns table (bucket text, path text) language sql stable security definer set search_path = '' as $$
  select o.bucket_id, o.name from storage.objects o where o.bucket_id in ('photos', 'media') and o.created_at < now() - interval '1 hour'
    and not exists (select 1 from public.rooms r where r.user_id::text = split_part(o.name, '/', 1)) limit 200 $$;
revoke all on function public.stray_files() from public, anon, authenticated; grant execute on function public.stray_files() to service_role;
