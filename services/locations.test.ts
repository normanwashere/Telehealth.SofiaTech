import { describe, expect, it, vi } from 'vitest';
import { fetchLocationDemographics, fetchLocationDirectory } from './locations';
import { LocationDataError } from '../types/location';

const directoryRows = [
    { location_id: 1, region: 'REGION III', province_city: 'BULACAN', municipality_district: 'BULACAN' },
    { location_id: 2, region: 'REGION III', province_city: 'BULACAN', municipality_district: 'BULACAN' },
];

function directoryClient(pages: Array<{ data: unknown[] | null; error: unknown }>) {
    const range = vi.fn(async () => pages.shift() ?? { data: [], error: null });
    const order = vi.fn(() => ({ range }));
    const select = vi.fn(() => ({ order }));
    return { client: { from: vi.fn(() => ({ select })) }, range, order };
}

describe('fetchLocationDirectory', () => {
    it('paginates until a short page and preserves duplicate display names by ID', async () => {
        const { client, range, order } = directoryClient([
            { data: directoryRows, error: null },
            { data: [{ location_id: 3, region: 'REGION VII', province_city: 'CEBU', municipality_district: 'CEBU CITY' }], error: null },
        ]);

        const result = await fetchLocationDirectory(client as never, 2);

        expect(order).toHaveBeenCalledWith('location_id', { ascending: true });
        expect(range).toHaveBeenNthCalledWith(1, 0, 1);
        expect(range).toHaveBeenNthCalledWith(2, 2, 3);
        expect(result).toEqual([
            { locationId: 1, region: 'REGION III', provinceCity: 'BULACAN', municipalityDistrict: 'BULACAN' },
            { locationId: 2, region: 'REGION III', provinceCity: 'BULACAN', municipalityDistrict: 'BULACAN' },
            { locationId: 3, region: 'REGION VII', provinceCity: 'CEBU', municipalityDistrict: 'CEBU CITY' },
        ]);
    });

    it('rejects duplicate location IDs', async () => {
        const { client } = directoryClient([{ data: [directoryRows[0], directoryRows[0]], error: null }]);

        await expect(fetchLocationDirectory(client as never, 10)).rejects.toMatchObject({ kind: 'invalid' });
    });

    it('classifies permission errors', async () => {
        const { client } = directoryClient([{ data: null, error: { code: '42501', message: 'permission denied' } }]);

        await expect(fetchLocationDirectory(client as never)).rejects.toEqual(
            expect.objectContaining<LocationDataError>({ kind: 'permission' }),
        );
    });
});

describe('fetchLocationDemographics', () => {
    it('requests one record by stable location ID', async () => {
        const row = {
            location_id: 44,
            Region: 'REGION IV-A',
            'Province/City': 'RIZAL',
            'City/Municipality/District': 'CITY OF ANTIPOLO',
            'All Ages Both Sexes': 1000,
            'All Ages Male': 480,
            'All Ages Female': 520,
        };
        const single = vi.fn(async () => ({ data: row, error: null }));
        const eq = vi.fn(() => ({ single }));
        const select = vi.fn(() => ({ eq }));
        const client = { from: vi.fn(() => ({ select })) };

        await expect(fetchLocationDemographics(client as never, 44)).resolves.toEqual(row);
        expect(eq).toHaveBeenCalledWith('location_id', 44);
        expect(single).toHaveBeenCalledOnce();
        expect(select.mock.calls[0][0]).not.toContain('*');
    });

    it('classifies a missing record', async () => {
        const single = vi.fn(async () => ({ data: null, error: { code: 'PGRST116', message: '0 rows' } }));
        const client = { from: vi.fn(() => ({ select: () => ({ eq: () => ({ single }) }) })) };

        await expect(fetchLocationDemographics(client as never, 9999)).rejects.toMatchObject({ kind: 'missing' });
    });
});
