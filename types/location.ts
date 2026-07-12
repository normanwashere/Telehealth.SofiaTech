export interface LocationDirectoryEntry {
    locationId: number;
    region: string;
    provinceCity: string;
    municipalityDistrict: string;
}

export interface LocationDemographics {
    location_id: number;
    Region: string;
    'Province/City': string;
    'City/Municipality/District': string;
    'All Ages Both Sexes': number;
    'All Ages Male': number;
    'All Ages Female': number;
    [key: string]: string | number | null;
}

export type LocationDataErrorKind = 'network' | 'permission' | 'missing' | 'invalid';

export class LocationDataError extends Error {
    constructor(
        message: string,
        public readonly kind: LocationDataErrorKind,
        public readonly cause?: unknown,
    ) {
        super(message);
        this.name = 'LocationDataError';
    }
}
