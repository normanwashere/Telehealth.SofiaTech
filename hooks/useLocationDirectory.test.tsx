import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useLocationDirectory } from './useLocationDirectory';
import type { LocationDirectoryEntry } from '../types/location';

const entries: LocationDirectoryEntry[] = [
    { locationId: 3, region: 'REGION VII', provinceCity: 'CEBU', municipalityDistrict: 'CEBU CITY' },
    { locationId: 1, region: 'REGION III', provinceCity: 'BULACAN', municipalityDistrict: 'BULACAN' },
    { locationId: 2, region: 'REGION III', provinceCity: 'BULACAN', municipalityDistrict: 'BULACAN' },
];

describe('useLocationDirectory', () => {
    it('loads entries and derives a sorted hierarchy without merging duplicate IDs', async () => {
        const fetcher = vi.fn(async () => entries);
        const { result } = renderHook(() => useLocationDirectory(fetcher));

        expect(result.current.status).toBe('loading');
        await waitFor(() => expect(result.current.status).toBe('success'));

        expect(result.current.regions).toEqual(['REGION III', 'REGION VII']);
        expect(result.current.provincesFor('REGION III')).toEqual(['BULACAN']);
        expect(result.current.locationsFor('REGION III', 'BULACAN')).toHaveLength(2);
    });

    it('retries after a failed request', async () => {
        const fetcher = vi.fn()
            .mockRejectedValueOnce(new Error('offline'))
            .mockResolvedValueOnce(entries);
        const { result } = renderHook(() => useLocationDirectory(fetcher));

        await waitFor(() => expect(result.current.status).toBe('error'));
        act(() => result.current.retry());
        await waitFor(() => expect(result.current.status).toBe('success'));
        expect(fetcher).toHaveBeenCalledTimes(2);
    });
});
