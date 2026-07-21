import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useLocationDemographics } from './useLocationDemographics';
import type { LocationDemographics } from '../types/location';

const record = (id: number): LocationDemographics => ({
    location_id: id,
    Region: 'REGION III',
    'Province/City': 'BULACAN',
    'City/Municipality/District': 'BULACAN',
    'All Ages Both Sexes': 100,
    'All Ages Male': 48,
    'All Ages Female': 52,
});

describe('useLocationDemographics', () => {
    it('does not request data without a location ID', () => {
        const fetcher = vi.fn();
        const { result } = renderHook(() => useLocationDemographics(null, fetcher));

        expect(result.current.status).toBe('idle');
        expect(fetcher).not.toHaveBeenCalled();
    });

    it('ignores a stale response after the selected ID changes', async () => {
        let resolveFirst!: (value: LocationDemographics) => void;
        const first = new Promise<LocationDemographics>((resolve) => { resolveFirst = resolve; });
        const fetcher = vi.fn((id: number) => id === 1 ? first : Promise.resolve(record(2)));
        const { result, rerender } = renderHook(
            ({ id }) => useLocationDemographics(id, fetcher),
            { initialProps: { id: 1 as number | null } },
        );

        rerender({ id: 2 });
        await waitFor(() => expect(result.current.demographics?.location_id).toBe(2));
        await act(async () => resolveFirst(record(1)));

        expect(result.current.demographics?.location_id).toBe(2);
    });

    it('retries the selected record after an error', async () => {
        const fetcher = vi.fn()
            .mockRejectedValueOnce(new Error('offline'))
            .mockResolvedValueOnce(record(4));
        const { result } = renderHook(() => useLocationDemographics(4, fetcher));

        await waitFor(() => expect(result.current.status).toBe('error'));
        act(() => result.current.retry());
        await waitFor(() => expect(result.current.status).toBe('success'));
        expect(result.current.demographics?.location_id).toBe(4);
    });

    it('records when the live demographic record was retrieved', async () => {
        const fetcher = vi.fn(async () => record(7));
        const { result } = renderHook(() => useLocationDemographics(7, fetcher));

        await waitFor(() => expect(result.current.status).toBe('success'));
        expect(result.current.retrievedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
});
