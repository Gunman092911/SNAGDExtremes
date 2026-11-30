alter table public.snagd_submissions
    add column if not exists response_notes text,
    add column if not exists response_proof_url text,
    add column if not exists responded_at timestamptz;

alter table public.snagd_submissions
    drop constraint if exists snagd_submissions_response_notes_check;
alter table public.snagd_submissions
    add constraint snagd_submissions_response_notes_check
    check (response_notes is null or char_length(response_notes) <= 1000);

alter table public.snagd_submissions
    drop constraint if exists snagd_submissions_response_proof_url_check;
alter table public.snagd_submissions
    add constraint snagd_submissions_response_proof_url_check
    check (response_proof_url is null or response_proof_url ~* '^https?://'::text);

revoke update on table public.snagd_submissions from authenticated;
grant update (status, reviewer_notes, reviewed_at, requested_changes_at, response_notes, response_proof_url, responded_at)
    on table public.snagd_submissions to authenticated;

drop policy if exists "players_respond_to_proof_request" on public.snagd_submissions;
create policy "players_respond_to_proof_request"
    on public.snagd_submissions
    for update
    to authenticated
    using (
        user_id = (select auth.uid())
        and status = 'needs_info'
    )
    with check (
        user_id = (select auth.uid())
        and status = 'pending'
    );

do $$
begin
    if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'snagd_submissions'
    ) then
        alter publication supabase_realtime add table public.snagd_submissions;
    end if;
end $$;
