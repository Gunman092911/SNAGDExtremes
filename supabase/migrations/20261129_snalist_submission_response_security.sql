drop policy if exists "players_respond_to_proof_request" on public.snagd_submissions;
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

create or replace function public.guard_snagd_submission_moderation_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
    if auth.uid() is not null
       and not exists (
           select 1 from public.snagd_staff staff
           where staff.user_id = (select auth.uid())
       )
       and (
           new.status is distinct from old.status
           or new.reviewer_notes is distinct from old.reviewer_notes
           or new.reviewed_at is distinct from old.reviewed_at
           or new.requested_changes_at is distinct from old.requested_changes_at
       )
    then
        raise exception 'Only list staff can change moderation fields on submissions.'
            using errcode = '42501';
    end if;
    return new;
end;
$$;

revoke all on function public.guard_snagd_submission_moderation_fields() from public;

drop trigger if exists guard_snagd_submission_moderation_fields on public.snagd_submissions;
create trigger guard_snagd_submission_moderation_fields
before update on public.snagd_submissions
for each row
execute function public.guard_snagd_submission_moderation_fields();
