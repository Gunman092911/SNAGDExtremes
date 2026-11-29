-- Run once in Supabase Dashboard > SQL Editor.
-- Placement locks preserve the exact rank a level had when staff locked it.
create table if not exists public.snagd_placement_locks (
    level_key text primary key,
    position integer not null check (position >= 0),
    locked_by uuid references auth.users(id) on delete set null,
    locked_at timestamptz not null default now()
);

alter table public.snagd_placement_locks enable row level security;
grant select on public.snagd_placement_locks to anon, authenticated;
grant insert on public.snagd_placement_locks to authenticated;

drop policy if exists "Public can read placement locks" on public.snagd_placement_locks;
create policy "Public can read placement locks"
    on public.snagd_placement_locks for select
    to anon, authenticated
    using (true);

drop policy if exists "SNAGD staff can lock placements" on public.snagd_placement_locks;
create policy "SNAGD staff can lock placements"
    on public.snagd_placement_locks for insert
    to authenticated
    with check (
        locked_by = auth.uid()
        and exists (
            select 1 from public.snagd_staff
            where user_id = auth.uid()
        )
    );

-- Intentionally no UPDATE or DELETE policy: unlock requests go through the list owner.
