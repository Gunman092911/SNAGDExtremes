revoke select on table public.snagd_user_profiles from anon;
grant select (display_name, avatar_url, bio)
    on table public.snagd_user_profiles to anon;
