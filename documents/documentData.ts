import type { ProposalSnapshot } from '../features/proposal/types';
import { createSessionReference } from './reference';
import type {
    DocumentFields,
    DocumentFormat,
    DocumentType,
    DocumentValidationError,
    ProposalDocumentData,
} from './types';

export const EMPTY_DOCUMENT_FIELDS: DocumentFields = {
    recipientName: '',
    recipientOffice: '',
    subject: '',
    signatoryName: '',
    signatoryTitle: '',
    introductoryMessage: '',
    quotationValidityDays: '',
    paymentNotes: '',
    inclusions: 'Teleconsultation access, digital health records, deployment support, and included hardware',
    exclusions: 'Items not expressly listed in the inclusions',
    meetingPurpose: '',
    meetingDate: '',
    meetingVenue: '',
    contactDetails: '',
};

export function createInitialDocumentFields(defaults: Partial<DocumentFields> = {}): DocumentFields {
    return { ...EMPTY_DOCUMENT_FIELDS, ...defaults };
}

export function buildProposalDocumentData(
    snapshot: ProposalSnapshot,
    fields: Partial<DocumentFields>,
    now = new Date(),
    reference = createSessionReference(now),
): ProposalDocumentData {
    return {
        reference,
        generatedDate: now.toISOString().slice(0, 10),
        location: { ...snapshot.location },
        datasetLabel: snapshot.datasetLabel,
        dataRetrievedAt: snapshot.dataRetrievedAt ?? snapshot.generatedAt,
        proposal: {
            planType: snapshot.planType,
            units: snapshot.units,
            totalVoters: snapshot.totalVoters,
            bundlePrice: snapshot.bundlePrice,
            includedHardwareSets: snapshot.includedHardwareSets,
        },
        financials: {
            totalProjectCost: snapshot.totalProjectCost,
            totalTraditionalValue: snapshot.totalTraditionalValue,
            totalSavings: snapshot.totalSavings,
        },
        fields: { ...EMPTY_DOCUMENT_FIELDS, ...fields },
    };
}

function requireField(
    errors: DocumentValidationError[],
    data: ProposalDocumentData,
    field: keyof DocumentFields,
    message: string,
) {
    if (!data.fields[field].trim()) errors.push({ field, message });
}

export function validateDocumentData(type: DocumentType, data: ProposalDocumentData): DocumentValidationError[] {
    const errors: DocumentValidationError[] = [];
    requireField(errors, data, 'recipientName', 'Recipient name is required.');
    requireField(errors, data, 'signatoryName', 'Signatory name is required.');

    if (type === 'quotation') {
        requireField(errors, data, 'quotationValidityDays', 'Quotation validity is required.');
    }
    if (type === 'invitation') {
        requireField(errors, data, 'meetingPurpose', 'Meeting purpose is required.');
        requireField(errors, data, 'meetingDate', 'Meeting date is required.');
        requireField(errors, data, 'contactDetails', 'Contact details are required.');
    }
    return errors;
}

export function validateDocumentPackage(data: ProposalDocumentData): DocumentValidationError[] {
    const documentTypes: DocumentType[] = ['proposal', 'quotation', 'invitation', 'executive-summary'];
    const unique = new Map<string, DocumentValidationError>();
    documentTypes.flatMap((documentType) => validateDocumentData(documentType, data)).forEach((error) => {
        unique.set(`${error.field}:${error.message}`, error);
    });
    return Array.from(unique.values());
}

const typeNames: Record<DocumentType, string> = {
    proposal: 'Proposal',
    quotation: 'Quotation',
    invitation: 'Invitation',
    'executive-summary': 'ExecutiveSummary',
};

const sanitizePart = (value: string) => value
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toUpperCase();

export function createDocumentFileName(
    type: DocumentType,
    data: ProposalDocumentData,
    format: DocumentFormat,
) {
    const location = sanitizePart(data.location.municipalityDistrict) || `LOCATION_${data.location.locationId}`;
    return `SofiaTech_${typeNames[type]}_${location}_${data.generatedDate}_${data.reference}.${format}`;
}

export function createDocumentPackageFileName(data: ProposalDocumentData) {
    const location = sanitizePart(data.location.municipalityDistrict) || `LOCATION_${data.location.locationId}`;
    return `SofiaTech_CompletePackage_${location}_${data.generatedDate}_${data.reference}.zip`;
}
