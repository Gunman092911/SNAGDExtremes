revoke select on table public.snagd_submissions from anon;
grant select (
    id,
    username,
    level_key,
    level_name,
    percent,
    hz,
    proof_url,
    status,
    created_at,
    reviewed_at
) on table public.snagd_submissions to anon;
