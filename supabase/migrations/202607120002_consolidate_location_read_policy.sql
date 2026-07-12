drop policy if exists "Enable public read access for comelec_data2025"
    on public."CompleteComelecData2025";
drop policy if exists "Public read live Comelec demographics"
    on public."CompleteComelecData2025";

create policy "Public read live Comelec demographics"
    on public."CompleteComelecData2025"
    for select
    to anon, authenticated
    using (true);

revoke all on public."CompleteComelecData2025" from anon, authenticated;
grant select on public."CompleteComelecData2025" to anon, authenticated;
revoke all on public.v_location_directory from anon, authenticated;
grant select on public.v_location_directory to anon, authenticated;
