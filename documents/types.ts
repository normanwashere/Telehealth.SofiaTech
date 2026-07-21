import type { PlanType } from '../features/proposal/calculator';
import type { LocationDirectoryEntry } from '../types/location';

export type DocumentType = 'proposal' | 'quotation' | 'invitation' | 'executive-summary';
export type DocumentFormat = 'pdf' | 'docx';

export interface DocumentFields {
    recipientName: string;
    recipientOffice: string;
    subject: string;
    signatoryName: string;
    signatoryTitle: string;
    introductoryMessage: string;
    quotationValidityDays: string;
    paymentNotes: string;
    inclusions: string;
    exclusions: string;
    meetingPurpose: string;
    meetingDate: string;
    meetingVenue: string;
    contactDetails: string;
}

export interface ProposalDocumentData {
    reference: string;
    generatedDate: string;
    location: LocationDirectoryEntry;
    datasetLabel: string;
    dataRetrievedAt: string;
    proposal: {
        planType: PlanType;
        units: number;
        totalVoters: number;
        bundlePrice: number;
        includedHardwareSets: number;
    };
    financials: {
        totalProjectCost: number;
        totalTraditionalValue: number;
        totalSavings: number;
    };
    fields: DocumentFields;
}

export interface DocumentValidationError {
    field: keyof DocumentFields;
    message: string;
}

export type DocumentSection =
    | { kind: 'heading'; text: string; level: 1 | 2 }
    | { kind: 'paragraph'; text: string }
    | { kind: 'metadata'; rows: Array<[string, string]> }
    | { kind: 'metrics'; items: Array<{ label: string; value: string }> }
    | { kind: 'total'; label: string; value: string; supportingText?: string }
    | { kind: 'agenda'; items: string[] }
    | { kind: 'acceptance'; heading: string; lines: string[] }
    | { kind: 'keyValues'; rows: Array<[string, string]> }
    | { kind: 'table'; headers: string[]; rows: string[][] }
    | { kind: 'note'; text: string }
    | { kind: 'signature'; name: string; title: string };
