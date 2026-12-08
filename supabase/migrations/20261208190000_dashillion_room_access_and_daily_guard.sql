-- Make shared rooms addressable by code without exposing the entire active room directory.
drop policy if exists "Players can view active Dashillion rooms" on public.snagd_dashillion_rooms;
revoke select on public.snagd_dashillion_rooms from anon, authenticated;

create or replace function public.snagd_dashillion_get_room(p_room_code text)
returns table (
    room_code text,
    prompt_ids text[],
    format text,
    expires_at timestamptz
)
language sql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
    select r.room_code, r.prompt_ids, r.format, r.expires_at
    from public.snagd_dashillion_rooms as r
    where r.room_code = upper(btrim(p_room_code))
      and r.expires_at > now()
    limit 1
$$;
revoke all on function public.snagd_dashillion_get_room(text) from public, anon, authenticated;
grant execute on function public.snagd_dashillion_get_room(text) to anon, authenticated;

-- Enforce the one-attempt daily and archive rules at the database layer too.
create unique index if not exists snagd_dashillion_user_daily_archive_once
    on public.snagd_dashillion_runs (user_id, challenge_key)
    where user_id is not null and mode in ('daily', 'archive');

create unique index if not exists snagd_dashillion_guest_daily_archive_once
    on public.snagd_dashillion_runs (participant_key, challenge_key)
    where user_id is null and mode in ('daily', 'archive');
