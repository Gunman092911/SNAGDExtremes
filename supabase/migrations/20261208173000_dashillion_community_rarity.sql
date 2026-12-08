-- Privacy-safe answer pick aggregation for SNALIST's own community rarity tiers.
create table if not exists public.snagd_dashillion_answer_stats (
    question_id text not null check (char_length(question_id) between 1 and 64),
    answer_key text not null check (char_length(answer_key) between 1 and 96),
    answer_name text not null check (char_length(answer_name) between 1 and 100),
    pick_count bigint not null default 0 check (pick_count >= 0),
    updated_at timestamptz not null default now(),
    primary key (question_id, answer_key)
);

alter table public.snagd_dashillion_answer_stats enable row level security;
grant select on public.snagd_dashillion_answer_stats to anon, authenticated;

drop policy if exists "Public can read aggregate Dashillion answer rarity" on public.snagd_dashillion_answer_stats;
create policy "Public can read aggregate Dashillion answer rarity"
on public.snagd_dashillion_answer_stats
for select to anon, authenticated using (true);

create or replace function public.snagd_dashillion_record_answer_picks()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
    answer_row jsonb;
    v_question_id text;
    v_answer_name text;
    v_answer_key text;
begin
    if jsonb_typeof(new.answers) is distinct from 'array' then
        return new;
    end if;

    for answer_row in
        select value from jsonb_array_elements(new.answers)
    loop
        v_question_id := nullif(btrim(answer_row ->> 'questionId'), '');
        v_answer_name := nullif(btrim(answer_row ->> 'answer'), '');
        if v_question_id is null or v_answer_name is null then
            continue;
        end if;

        v_answer_key := lower(regexp_replace(v_answer_name, '[^a-zA-Z0-9]', '', 'g'));
        if v_answer_key = '' then
            continue;
        end if;

        insert into public.snagd_dashillion_answer_stats
            (question_id, answer_key, answer_name, pick_count, updated_at)
        values
            (v_question_id, v_answer_key, v_answer_name, 1, now())
        on conflict (question_id, answer_key)
        do update set
            pick_count = public.snagd_dashillion_answer_stats.pick_count + 1,
            answer_name = excluded.answer_name,
            updated_at = now();
    end loop;

    return new;
end;
$$;

revoke all on function public.snagd_dashillion_record_answer_picks() from public, anon, authenticated;

drop trigger if exists snagd_dashillion_collect_answer_picks on public.snagd_dashillion_runs;
create trigger snagd_dashillion_collect_answer_picks
after insert on public.snagd_dashillion_runs
for each row execute function public.snagd_dashillion_record_answer_picks();
