begin;

do $$
declare
    directory_rows bigint;
    null_ids bigint;
    distinct_ids bigint;
    region_count bigint;
begin
    select count(*), count(*) filter (where location_id is null), count(distinct location_id)
    into directory_rows, null_ids, distinct_ids
    from public.v_location_directory;

    select count(distinct region)
    into region_count
    from public.v_location_directory;

    if directory_rows < 1782 then
        raise exception 'Expected at least 1782 live locations, found %', directory_rows;
    end if;
    if null_ids <> 0 then
        raise exception 'Expected no null location IDs, found %', null_ids;
    end if;
    if distinct_ids <> directory_rows then
        raise exception 'Expected unique location IDs: % rows, % IDs', directory_rows, distinct_ids;
    end if;
    if region_count < 18 then
        raise exception 'Expected at least 18 regions, found %', region_count;
    end if;
    if not has_table_privilege('anon', 'public."CompleteComelecData2025"', 'select') then
        raise exception 'anon must have SELECT on CompleteComelecData2025';
    end if;
    if has_table_privilege('anon', 'public."CompleteComelecData2025"', 'insert, update, delete') then
        raise exception 'anon must not have write access to CompleteComelecData2025';
    end if;
end $$;

rollback;
