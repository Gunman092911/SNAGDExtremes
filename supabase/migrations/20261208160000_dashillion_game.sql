-- SNALIST Dashillion-style Geometry Dash trivia game storage.
create extension if not exists pgcrypto;

create table if not exists public.snagd_dashillion_runs (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete set null,
    participant_key uuid not null,
    player_name text not null check (char_length(btrim(player_name)) between 1 and 32),
    mode text not null check (mode in ('daily','unlimited','pack','archive','versus')),
    challenge_key text not null check (char_length(challenge_key) between 1 and 48),
    pack_id text,
    room_code text,
    score smallint not null check (score between 0 and 700),
    meters integer not null check (meters between 0 and 7000 and meters = score * 10),
    answers jsonb not null default '[]'::jsonb check (jsonb_typeof(answers) = 'array' and pg_column_size(answers) <= 30000),
    completed_at timestamptz not null default now(),
    constraint snagd_dashillion_room_code_format check (room_code is null or room_code ~ '^[A-Z0-9]{6,10}$')
);
create index if not exists snagd_dashillion_runs_daily_idx on public.snagd_dashillion_runs (challenge_key, mode, score desc, completed_at asc);
create index if not exists snagd_dashillion_runs_user_idx on public.snagd_dashillion_runs (user_id, completed_at desc);
create index if not exists snagd_dashillion_runs_room_idx on public.snagd_dashillion_runs (room_code, score desc, completed_at asc);

create table if not exists public.snagd_dashillion_progress (
    user_id uuid not null references auth.users(id) on delete cascade,
    challenge_key text not null,
    state jsonb not null check (jsonb_typeof(state) = 'object' and pg_column_size(state) <= 30000),
    saved_at timestamptz not null default now(),
    primary key (user_id, challenge_key)
);

create table if not exists public.snagd_dashillion_rooms (
    room_code text primary key check (room_code ~ '^[A-Z0-9]{6,10}$'),
    prompt_ids text[] not null check (cardinality(prompt_ids) = 7),
    format text not null check (format in ('classic','blitz')),
    created_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    expires_at timestamptz not null,
    constraint snagd_dashillion_room_expiry check (expires_at > created_at and expires_at <= created_at + interval '14 days')
);
create index if not exists snagd_dashillion_rooms_expiry_idx on public.snagd_dashillion_rooms (expires_at);

alter table public.snagd_dashillion_runs enable row level security;
alter table public.snagd_dashillion_progress enable row level security;
alter table public.snagd_dashillion_rooms enable row level security;

grant select, insert on public.snagd_dashillion_runs to anon, authenticated;
grant select, insert, update, delete on public.snagd_dashillion_progress to authenticated;
grant select, insert on public.snagd_dashillion_rooms to anon, authenticated;

drop policy if exists "Public can read Dashillion run summaries" on public.snagd_dashillion_runs;
create policy "Public can read Dashillion run summaries"
on public.snagd_dashillion_runs for select to anon, authenticated using (true);

drop policy if exists "Players can save their own Dashillion runs" on public.snagd_dashillion_runs;
create policy "Players can save their own Dashillion runs"
on public.snagd_dashillion_runs for insert to anon, authenticated
with check (
    (user_id is null and (select auth.uid()) is null)
    or user_id = (select auth.uid())
);

drop policy if exists "Players can read their own Dashillion progress" on public.snagd_dashillion_progress;
create policy "Players can read their own Dashillion progress"
on public.snagd_dashillion_progress for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Players can create their own Dashillion progress" on public.snagd_dashillion_progress;
create policy "Players can create their own Dashillion progress"
on public.snagd_dashillion_progress for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "Players can update their own Dashillion progress" on public.snagd_dashillion_progress;
create policy "Players can update their own Dashillion progress"
on public.snagd_dashillion_progress for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "Players can delete their own Dashillion progress" on public.snagd_dashillion_progress;
create policy "Players can delete their own Dashillion progress"
on public.snagd_dashillion_progress for delete to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Players can view active Dashillion rooms" on public.snagd_dashillion_rooms;
create policy "Players can view active Dashillion rooms"
on public.snagd_dashillion_rooms for select to anon, authenticated
using (expires_at > now());

drop policy if exists "Anyone can create a Dashillion room" on public.snagd_dashillion_rooms;
create policy "Anyone can create a Dashillion room"
on public.snagd_dashillion_rooms for insert to anon, authenticated
with check (created_by is null or created_by = (select auth.uid()));

do $$
begin
    if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'snagd_dashillion_runs'
    ) then
        alter publication supabase_realtime add table public.snagd_dashillion_runs;
    end if;
end $$;

