alter table public.snagd_submissions
    add column if not exists reviewer_notes text,
    add column if not exists requested_changes_at timestamptz;

alter table public.snagd_submissions
    drop constraint if exists snagd_submissions_status_check;

alter table public.snagd_submissions
    add constraint snagd_submissions_status_check
    check (status = any (array[
        'pending'::text,
        'under_review'::text,
        'needs_info'::text,
        'approved'::text,
        'rejected'::text
    ]));

alter table public.snagd_submissions
    drop constraint if exists snagd_submissions_reviewer_notes_check;

alter table public.snagd_submissions
    add constraint snagd_submissions_reviewer_notes_check
    check (reviewer_notes is null or char_length(reviewer_notes) <= 1000);

alter table public.snagd_user_profiles
    add column if not exists bio text not null default '';

alter table public.snagd_user_profiles
    drop constraint if exists snagd_user_profiles_bio_check;

alter table public.snagd_user_profiles
    add constraint snagd_user_profiles_bio_check
    check (char_length(bio) <= 240);