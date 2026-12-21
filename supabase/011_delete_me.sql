-- 도어리 011: 계정 탈퇴(본인 계정만 지움 — 방·쪽지·글 등은 연결된 행이 함께 지워짐)
create or replace function public.doory_delete_me() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception '로그인이 필요해요'; end if;
  delete from auth.users where id = me;
end $$;
revoke all on function public.doory_delete_me() from public, anon;
grant execute on function public.doory_delete_me() to authenticated;
