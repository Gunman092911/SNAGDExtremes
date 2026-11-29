-- Per-account SNAGD profile: independent display name and avatar for each authenticated user.
create table if not exists public.snagd_user_profiles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    display_name text not null check (char_length(display_name) between 1 and 32),
    avatar_url text,
    updated_at timestamptz not null default now()
);

alter table public.snagd_user_profiles enable row level security;

grant select on public.snagd_user_profiles to anon, authenticated;
grant insert, update on public.snagd_user_profiles to authenticated;

drop policy if exists "Public can read SNAGD user profiles" on public.snagd_user_profiles;
create policy "Public can read SNAGD user profiles"
on public.snagd_user_profiles for select
to anon, authenticated
using (true);

drop policy if exists "Users can insert their own SNAGD profile" on public.snagd_user_profiles;
create policy "Users can insert their own SNAGD profile"
on public.snagd_user_profiles for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update their own SNAGD profile" on public.snagd_user_profiles;
create policy "Users can update their own SNAGD profile"
on public.snagd_user_profiles for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());
