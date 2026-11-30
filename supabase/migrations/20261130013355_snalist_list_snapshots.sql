create table if not exists public.snagd_list_snapshots (
    snapshot_date date primary key,
    snapshot_at timestamptz not null default now(),
    level_count integer not null default 0 check (level_count >= 0),
    levels jsonb not null default '[]'::jsonb check (jsonb_typeof(levels) = 'array'),
    created_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now()
);

create index if not exists snagd_list_snapshots_snapshot_at_idx
    on public.snagd_list_snapshots (snapshot_at desc);

alter table public.snagd_list_snapshots enable row level security;

revoke all on table public.snagd_list_snapshots from anon, authenticated;
grant select on table public.snagd_list_snapshots to anon, authenticated;
grant insert, update on table public.snagd_list_snapshots to authenticated;

drop policy if exists "Public can read SNALIST snapshots" on public.snagd_list_snapshots;
create policy "Public can read SNALIST snapshots"
    on public.snagd_list_snapshots
    for select
    to anon, authenticated
    using (true);

drop policy if exists "Staff can create SNALIST snapshots" on public.snagd_list_snapshots;
create policy "Staff can create SNALIST snapshots"
    on public.snagd_list_snapshots
    for insert
    to authenticated
    with check (
        created_by = (select auth.uid())
        and exists (
            select 1 from public.snagd_staff staff
            where staff.user_id = (select auth.uid())
        )
    );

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
        created_by = (select auth.uid())
        and exists (
            select 1 from public.snagd_staff staff
            where staff.user_id = (select auth.uid())
        )
    );
