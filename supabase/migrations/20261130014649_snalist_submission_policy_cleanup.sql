drop policy if exists "Anyone can view approved submissions" on public.snagd_submissions;
drop policy if exists public_read_approved on public.snagd_submissions;
drop policy if exists players_read_own_submissions on public.snagd_submissions;
drop policy if exists staff_read_all on public.snagd_submissions;
drop policy if exists snagd_submissions_read_access on public.snagd_submissions;

create policy snagd_submissions_read_access
    on public.snagd_submissions
    for select
    to anon, authenticated
    using (
        status = 'approved'
        or user_id = (select auth.uid())
        or exists (
            select 1 from public.snagd_staff staff
            where staff.user_id = (select auth.uid())
        )
    );

drop policy if exists players_respond_to_proof_request on public.snagd_submissions;
drop policy if exists staff_review on public.snagd_submissions;
drop policy if exists snagd_submissions_update_access on public.snagd_submissions;

create policy snagd_submissions_update_access
    on public.snagd_submissions
    for update
    to authenticated
    using (
        exists (
            select 1 from public.snagd_staff staff
            where staff.user_id = (select auth.uid())
        )
        or (
            user_id = (select auth.uid())
            and status = 'needs_info'
        )
    )
    with check (
        exists (
            select 1 from public.snagd_staff staff
            where staff.user_id = (select auth.uid())
        )
        or (
            user_id = (select auth.uid())
            and status = 'needs_info'
        )
    );

create index if not exists snagd_submissions_user_id_idx
    on public.snagd_submissions (user_id);

create index if not exists snagd_list_snapshots_created_by_idx
    on public.snagd_list_snapshots (created_by);
