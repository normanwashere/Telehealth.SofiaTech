import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchLocationDemographics } from '../services/locations';
import { supabase } from '../services/supabase';
import type { LocationDemographics } from '../types/location';

type DemographicStatus = 'idle' | 'loading' | 'success' | 'error';
type DemographicFetcher = (locationId: number) => Promise<LocationDemographics>;
const defaultDemographicFetcher: DemographicFetcher = (id) => fetchLocationDemographics(supabase, id);

export function useLocationDemographics(
    locationId: number | null,
    fetcher: DemographicFetcher = defaultDemographicFetcher,
) {
    const [demographics, setDemographics] = useState<LocationDemographics | null>(null);
    const [status, setStatus] = useState<DemographicStatus>('idle');
    const [error, setError] = useState<unknown>(null);
    const [retrievedAt, setRetrievedAt] = useState<string | null>(null);
    const [requestVersion, setRequestVersion] = useState(0);
    const requestToken = useRef(0);

    useEffect(() => {
        const token = ++requestToken.current;
        setError(null);
        setRetrievedAt(null);

        if (locationId === null) {
            setDemographics(null);
            setStatus('idle');
            return;
        }

        setStatus('loading');
        fetcher(locationId).then(
            (record) => {
                if (token !== requestToken.current) return;
                setDemographics(record);
                setRetrievedAt(new Date().toISOString());
                setStatus('success');
            },
            (nextError) => {
                if (token !== requestToken.current) return;
                setDemographics(null);
                setError(nextError);
                setStatus('error');
            },
        );

        return () => {
            if (token === requestToken.current) requestToken.current += 1;
        };
    }, [fetcher, locationId, requestVersion]);

    const retry = useCallback(() => setRequestVersion((version) => version + 1), []);

    return { demographics, status, error, retrievedAt, retry };
}
