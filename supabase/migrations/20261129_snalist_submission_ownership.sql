drop policy if exists "public_submit_pending" on public.snagd_submissions;
create policy "public_submit_pending"
on public.snagd_submissions
for insert
to anon, authenticated
with check (
    status = 'pending'
    and reviewed_at is null
    and (user_id is null or user_id = (select auth.uid()))
);