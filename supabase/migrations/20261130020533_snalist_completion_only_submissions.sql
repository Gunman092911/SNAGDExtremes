create or replace function public.snagd_require_completion_submission()
returns trigger
language plpgsql
set search_path = public
as $$
begin
    if new.percent is distinct from 100 then
        raise exception 'Only 100%% completions can be submitted. Progress submissions are not accepted.'
            using errcode = '23514';
    end if;
    return new;
end;
$$;

revoke all on function public.snagd_require_completion_submission() from public, anon, authenticated;

drop trigger if exists snagd_submissions_completion_only_insert on public.snagd_submissions;
create trigger snagd_submissions_completion_only_insert
before insert on public.snagd_submissions
for each row
execute function public.snagd_require_completion_submission();

drop trigger if exists snagd_submissions_completion_only_percent_update on public.snagd_submissions;
create trigger snagd_submissions_completion_only_percent_update
before update of percent on public.snagd_submissions
for each row
execute function public.snagd_require_completion_submission();
