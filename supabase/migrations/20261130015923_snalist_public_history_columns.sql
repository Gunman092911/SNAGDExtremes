revoke select on table public.snagd_list_snapshots from anon;
grant select (
    snapshot_date,
    snapshot_at,
    level_count,
    levels,
    created_at
) on table public.snagd_list_snapshots to anon;

revoke select on table public.snagd_placement_history from anon;
grant select (
    id,
    level_key,
    level_name,
    event_type,
    previous_rank,
    new_rank,
    reason,
    changed_at
) on table public.snagd_placement_history to anon;
