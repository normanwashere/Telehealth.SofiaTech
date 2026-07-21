import type { PlanType } from './calculator';
import type { LocationDirectoryEntry } from '../../types/location';

export interface ProposalSnapshot {
    location: LocationDirectoryEntry;
    datasetLabel: string;
    planType: PlanType;
    units: number;
    totalVoters: number;
    bundlePrice: number;
    includedHardwareSets: number;
    totalProjectCost: number;
    totalTraditionalValue: number;
    totalSavings: number;
    dataRetrievedAt?: string;
    generatedAt: string;
}
