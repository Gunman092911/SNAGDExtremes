-- Expand fuzzy matching to include joined misspellings and close stems such as "Aqua Aurora".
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

    if char_length(v_compact) between 11 and 17
       and public.snagd_name_edit_distance(v_compact, 'aquaticauroras') <= 2 then
        return true;
    end if;

    v_tokens := regexp_split_to_array(v_text, '[^a-z0-9]+');
    v_token_count := coalesce(array_length(v_tokens, 1), 0);

    for v_i in 1..v_token_count loop
        if left(v_tokens[v_i], 4) = 'aqua'
           or (char_length(v_tokens[v_i]) between 5 and 10
               and public.snagd_name_edit_distance(v_tokens[v_i], 'aquatic') <= 2) then
            v_has_aquatic := true;
        end if;
        if left(v_tokens[v_i], 3) = 'aur'
           or (char_length(v_tokens[v_i]) between 5 and 10
               and public.snagd_name_edit_distance(v_tokens[v_i], 'auroras') <= 2) then
            v_has_auroras := true;
        end if;
        for v_j in v_i..least(v_i + 2, v_token_count) loop
            v_phrase := '';
            for v_k in v_i..v_j loop
                v_phrase := v_phrase || v_tokens[v_k];
            end loop;
            if char_length(v_phrase) between 10 and 18
               and public.snagd_name_edit_distance(v_phrase, 'aquaticauroras') <= 3 then
                return true;
            end if;
        end loop;
    end loop;

    return v_has_aquatic and v_has_auroras;
end;
$$;
