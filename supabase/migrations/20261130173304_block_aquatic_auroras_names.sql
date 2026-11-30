-- Protect the public submissions and unlisted-level request flows from Aquatic Auroras lookalikes.
create or replace function public.snagd_name_edit_distance(p_left text, p_right text)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
    v_left text := coalesce(p_left, '');
    v_right text := coalesce(p_right, '');
    v_left_len integer := char_length(coalesce(p_left, ''));
    v_right_len integer := char_length(coalesce(p_right, ''));
    v_previous integer[];
    v_current integer[];
    v_cost integer;
    v_i integer;
    v_j integer;
begin
    if v_left_len = 0 then return v_right_len; end if;
    if v_right_len = 0 then return v_left_len; end if;

    v_previous := array_fill(0, array[v_right_len + 1]);
    for v_j in 0..v_right_len loop
        v_previous[v_j + 1] := v_j;
    end loop;

    for v_i in 1..v_left_len loop
        v_current := array_fill(0, array[v_right_len + 1]);
        v_current[1] := v_i;
        for v_j in 1..v_right_len loop
            v_cost := case when substr(v_left, v_i, 1) = substr(v_right, v_j, 1) then 0 else 1 end;
            v_current[v_j + 1] := least(
                v_current[v_j] + 1,
                v_previous[v_j + 1] + 1,
                v_previous[v_j] + v_cost
            );
        end loop;
        v_previous := v_current;
    end loop;

    return v_previous[v_right_len + 1];
end;
$$;

create or replace function public.snagd_is_aquatic_auroras_name(p_name text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
    v_text text;
    v_compact text;
    v_tokens text[];
    v_token_count integer;
    v_i integer;
    v_j integer;
    v_k integer;
    v_phrase text;
    v_has_aquatic boolean := false;
    v_has_auroras boolean := false;
begin
    v_text := translate(lower(coalesce(p_name, '')), '0134578', 'oieastb');
    v_text := regexp_replace(v_text, '(.)\1+', '\1', 'g');
    v_compact := regexp_replace(v_text, '[^a-z0-9]+', '', 'g');

    if strpos(v_compact, 'aquaticauroras') > 0 then
        return true;
    end if;

    v_tokens := regexp_split_to_array(v_text, '[^a-z0-9]+');
    v_token_count := coalesce(array_length(v_tokens, 1), 0);

    for v_i in 1..v_token_count loop
        if char_length(v_tokens[v_i]) between 5 and 9
           and public.snagd_name_edit_distance(v_tokens[v_i], 'aquatic') <= 2 then
            v_has_aquatic := true;
        end if;
        if char_length(v_tokens[v_i]) between 5 and 9
           and public.snagd_name_edit_distance(v_tokens[v_i], 'auroras') <= 2 then
            v_has_auroras := true;
        end if;
        for v_j in v_i..least(v_i + 2, v_token_count) loop
            v_phrase := '';
            for v_k in v_i..v_j loop
                v_phrase := v_phrase || v_tokens[v_k];
            end loop;
            if char_length(v_phrase) between 10 and 18
               and public.snagd_name_edit_distance(v_phrase, 'aquaticauroras') <= 2 then
                return true;
            end if;
        end loop;
    end loop;

    return v_has_aquatic and v_has_auroras;
end;
$$;

create or replace function public.snagd_reject_aquatic_auroras_submission()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if public.snagd_is_aquatic_auroras_name(
        coalesce(new.level_name, '') || ' ' || coalesce(new.level_key, '')
    ) then
        raise exception 'Aquatic Auroras and level names resembling it cannot be submitted.'
            using errcode = '23514';
    end if;
    return new;
end;
$$;

create or replace function public.snagd_reject_aquatic_auroras_level_request()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if public.snagd_is_aquatic_auroras_name(new.level_name) then
        raise exception 'Aquatic Auroras and level names resembling it cannot be requested.'
            using errcode = '23514';
    end if;
    return new;
end;
$$;

drop trigger if exists snagd_submissions_block_aquatic_auroras_insert on public.snagd_submissions;
create trigger snagd_submissions_block_aquatic_auroras_insert
before insert on public.snagd_submissions
for each row execute function public.snagd_reject_aquatic_auroras_submission();

drop trigger if exists snagd_submissions_block_aquatic_auroras_update on public.snagd_submissions;
create trigger snagd_submissions_block_aquatic_auroras_update
before update of level_name, level_key on public.snagd_submissions
for each row execute function public.snagd_reject_aquatic_auroras_submission();

drop trigger if exists snagd_level_requests_block_aquatic_auroras_insert on public.snagd_level_requests;
create trigger snagd_level_requests_block_aquatic_auroras_insert
before insert on public.snagd_level_requests
for each row execute function public.snagd_reject_aquatic_auroras_level_request();

drop trigger if exists snagd_level_requests_block_aquatic_auroras_update on public.snagd_level_requests;
create trigger snagd_level_requests_block_aquatic_auroras_update
before update of level_name on public.snagd_level_requests
for each row execute function public.snagd_reject_aquatic_auroras_level_request();
