-- 도어리 009: 방명록 답글(방 주인만, 답글 칸만 고칠 수 있음)
alter table public.notes add column if not exists reply text not null default '' check (char_length(reply) <= 60);
alter table public.notes add column if not exists replied_at timestamptz;
grant update (reply, replied_at) on public.notes to authenticated;
create policy "notes: 방 주인이 답글" on public.notes for update to authenticated
  using ((select auth.uid()) = room) with check ((select auth.uid()) = room);
create or replace function public.notes_reply_guard() returns trigger language plpgsql security invoker set search_path = public as $$
begin
  if new.room <> old.room or new.author <> old.author or new.who <> old.who or new.body <> old.body or new.color <> old.color or new.doodle <> old.doodle or new.created_at <> old.created_at then
    raise exception '답글만 고칠 수 있어요';
  end if;
  new.replied_at := case when new.reply = '' then null else now() end;
  return new;
end $$;
drop trigger if exists notes_reply_guard on public.notes;
create trigger notes_reply_guard before update on public.notes for each row execute function public.notes_reply_guard();
