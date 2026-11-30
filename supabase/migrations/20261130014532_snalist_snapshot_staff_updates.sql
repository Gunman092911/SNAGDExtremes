drop policy if exists "Staff can update SNALIST snapshots" on public.snagd_list_snapshots;
create policy "Staff can update SNALIST snapshots"
    on public.snagd_list_snapshots
    for update
    to authenticated
    using (
        exists (
            select 1 from public.snagd_staff staff
            where staff.user_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1 from public.snagd_staff staff
            where staff.user_id = (select auth.uid())
        )
    );