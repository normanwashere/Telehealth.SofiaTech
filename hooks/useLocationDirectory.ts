import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchLocationDirectory } from '../services/locations';
import { supabase } from '../services/supabase';
import type { LocationDirectoryEntry } from '../types/location';

type DirectoryStatus = 'loading' | 'success' | 'error';
type DirectoryFetcher = () => Promise<LocationDirectoryEntry[]>;

const sortedUnique = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
const defaultDirectoryFetcher: DirectoryFetcher = () => fetchLocationDirectory(supabase);

export function useLocationDirectory(
    fetcher: DirectoryFetcher = defaultDirectoryFetcher,
) {
    const [entries, setEntries] = useState<LocationDirectoryEntry[]>([]);
    const [status, setStatus] = useState<DirectoryStatus>('loading');
    const [error, setError] = useState<unknown>(null);
    const [requestVersion, setRequestVersion] = useState(0);
    const requestToken = useRef(0);

    useEffect(() => {
        const token = ++requestToken.current;
        setStatus('loading');
        setError(null);

        fetcher().then(
            (nextEntries) => {
                if (token !== requestToken.current) return;
                setEntries(nextEntries);
                setStatus('success');
            },
            (nextError) => {
                if (token !== requestToken.current) return;
                setError(nextError);
                setStatus('error');
            },
        );

        return () => {
            if (token === requestToken.current) requestToken.current += 1;
        };
    }, [fetcher, requestVersion]);

    const regions = useMemo(() => sortedUnique(entries.map((entry) => entry.region)), [entries]);
    const provincesFor = useCallback(
        (region: string) => sortedUnique(entries.filter((entry) => entry.region === region).map((entry) => entry.provinceCity)),
        [entries],
    );
    const locationsFor = useCallback(
        (region: string, provinceCity: string) => entries
            .filter((entry) => entry.region === region && entry.provinceCity === provinceCity)
            .sort((a, b) => a.municipalityDistrict.localeCompare(b.municipalityDistrict) || a.locationId - b.locationId),
        [entries],
    );
    const retry = useCallback(() => setRequestVersion((version) => version + 1), []);

    return { entries, regions, provincesFor, locationsFor, status, error, retry };
}
