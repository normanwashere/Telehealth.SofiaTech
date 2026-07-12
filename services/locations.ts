import type { SupabaseClient } from '@supabase/supabase-js';
import {
    LocationDataError,
    type LocationDemographics,
    type LocationDirectoryEntry,
} from '../types/location';

type QueryClient = Pick<SupabaseClient, 'from'>;

interface DirectoryRow {
    location_id: number;
    region: string;
    province_city: string;
    municipality_district: string;
}

interface QueryError {
    code?: string;
    message?: string;
}

const quoteColumn = (column: string) => `"${column}"`;

const demographicColumns = [
    'location_id',
    'Region',
    'Province/City',
    'City/Municipality/District',
    'All Ages Both Sexes',
    'All Ages Male',
    'All Ages Female',
    ...Array.from({ length: 42 }, (_, index) => index + 18).flatMap((age) => [
        `${age} Years Old Both Sexes`,
        `${age} Years Old Male`,
        `${age} Years Old Female`,
    ]),
    '60 Years Old & Above Both Sexes',
    '60 Years Old & Above Male',
    '60 Years Old & Above Female',
];

export const DEMOGRAPHIC_SELECT = demographicColumns.map(quoteColumn).join(',');

function classifyError(error: QueryError, fallbackMessage: string): LocationDataError {
    if (error.code === '42501') {
        return new LocationDataError('Live location data is not available.', 'permission', error);
    }
    if (error.code === 'PGRST116') {
        return new LocationDataError('No live demographic record is available for this location.', 'missing', error);
    }
    return new LocationDataError(fallbackMessage, 'network', error);
}

function mapDirectoryRow(row: DirectoryRow): LocationDirectoryEntry {
    if (!Number.isSafeInteger(row.location_id) || row.location_id <= 0) {
        throw new LocationDataError('The location directory returned an invalid ID.', 'invalid', row);
    }
    return {
        locationId: row.location_id,
        region: row.region ?? '',
        provinceCity: row.province_city ?? '',
        municipalityDistrict: row.municipality_district ?? '',
    };
}

export async function fetchLocationDirectory(
    client: QueryClient,
    pageSize = 500,
): Promise<LocationDirectoryEntry[]> {
    if (!Number.isSafeInteger(pageSize) || pageSize <= 0) {
        throw new LocationDataError('Directory page size must be a positive integer.', 'invalid');
    }

    const entries: LocationDirectoryEntry[] = [];
    const seenIds = new Set<number>();
    let offset = 0;

    while (true) {
        const { data, error } = await client
            .from('v_location_directory')
            .select('location_id,region,province_city,municipality_district')
            .order('location_id', { ascending: true })
            .range(offset, offset + pageSize - 1);

        if (error) {
            throw classifyError(error, 'Live location data could not be loaded.');
        }

        const rows = (data ?? []) as DirectoryRow[];
        for (const row of rows) {
            const entry = mapDirectoryRow(row);
            if (seenIds.has(entry.locationId)) {
                throw new LocationDataError(`Duplicate location ID ${entry.locationId}.`, 'invalid', row);
            }
            seenIds.add(entry.locationId);
            entries.push(entry);
        }

        if (rows.length < pageSize) break;
        offset += pageSize;
    }

    return entries;
}

export async function fetchLocationDemographics(
    client: QueryClient,
    locationId: number,
): Promise<LocationDemographics> {
    if (!Number.isSafeInteger(locationId) || locationId <= 0) {
        throw new LocationDataError('A valid live location ID is required.', 'invalid');
    }

    const { data, error } = await client
        .from('CompleteComelecData2025')
        .select(DEMOGRAPHIC_SELECT)
        .eq('location_id', locationId)
        .single();

    if (error) {
        throw classifyError(error, 'Live demographic data could not be loaded.');
    }
    if (!data) {
        throw new LocationDataError('No live demographic record is available for this location.', 'missing');
    }

    return data as unknown as LocationDemographics;
}
