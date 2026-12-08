-- Count each player's accepted answer to a given prompt at most once per daily reset window.
create table if not exists public.snagd_dashillion_answer_pick_limits (
    player_key text not null check (char_length(player_key) between 1 and 64),
    question_id text not null,
    game_day date not null,
    primary key (player_key, question_id, game_day)
);
alter table public.snagd_dashillion_answer_pick_limits enable row level security;
revoke all on table public.snagd_dashillion_answer_pick_limits from anon, authenticated;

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
    v_player_key text;
    v_game_day date;
    v_seen_questions text[] := array[]::text[];
begin
    if jsonb_typeof(new.answers) is distinct from 'array' then
        return new;
    end if;

    v_player_key := coalesce(new.user_id::text, new.participant_key::text);
    v_game_day := ((new.completed_at at time zone 'UTC') - interval '3 hours')::date;

    for answer_row in select value from jsonb_array_elements(new.answers)
    loop
        v_question_id := nullif(btrim(answer_row ->> 'questionId'), '');
        v_answer_name := nullif(btrim(answer_row ->> 'answer'), '');
        if v_question_id is null or v_answer_name is null then
            continue;
        end if;
        if v_question_id = any(v_seen_questions) then
            continue;
        end if;

        v_answer_key := lower(regexp_replace(v_answer_name, '[^a-zA-Z0-9]', '', 'g'));
        select answer_name into v_answer_name
        from public.snagd_dashillion_answer_bank
        where question_id = v_question_id and answer_key = v_answer_key;
        if not found then
            continue;
        end if;

        insert into public.snagd_dashillion_answer_pick_limits (player_key, question_id, game_day)
        values (v_player_key, v_question_id, v_game_day)
        on conflict do nothing;
        if not found then
            continue;
        end if;

        v_seen_questions := array_append(v_seen_questions, v_question_id);
        insert into public.snagd_dashillion_answer_stats
            (question_id, answer_key, answer_name, pick_count, updated_at)
        values (v_question_id, v_answer_key, v_answer_name, 1, now())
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
