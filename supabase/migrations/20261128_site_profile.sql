-- Shared SNAGD list profile picture settings.
create table if not exists public.snagd_site_profile (
    id integer primary key check (id = 1),
    avatar_url text,
    updated_by uuid references auth.users(id) on delete set null,
    updated_at timestamptz not null default now()
);

alter table public.snagd_site_profile enable row level security;
grant select on public.snagd_site_profile to anon, authenticated;
grant insert, update on public.snagd_site_profile to authenticated;

drop policy if exists "Public can read SNAGD site profile" on public.snagd_site_profile;
create policy "Public can read SNAGD site profile"
    on public.snagd_site_profile for select
    to anon, authenticated
    using (true);

drop policy if exists "SNAGD staff can manage site profile" on public.snagd_site_profile;
create policy "SNAGD staff can manage site profile"
    on public.snagd_site_profile for all
    to authenticated
    using (
        exists (
            select 1 from public.snagd_staff
            where user_id = auth.uid()
        )
    )
    with check (
        updated_by = auth.uid()
        and exists (
            select 1 from public.snagd_staff
            where user_id = auth.uid()
        )
    );
