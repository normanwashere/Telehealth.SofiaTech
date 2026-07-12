import type { ProposalSnapshot } from '../features/proposal/types';
import { buildProposalDocumentData } from './documentData';
import type { DocumentFields, ProposalDocumentData } from './types';

const SNAPSHOT: ProposalSnapshot = {
    location: { locationId: 10, region: 'NATIONAL CAPITAL REGION', provinceCity: 'Quezon City', municipalityDistrict: '1st District' },
    datasetLabel: 'COMELEC-derived voter demographic data', planType: 'individual', units: 65_303,
    totalVoters: 217_676, bundlePrice: 999, includedHardwareSets: 73,
    totalProjectCost: 65_237_697, totalTraditionalValue: 861_999_600,
    totalSavings: 796_761_903, generatedAt: '2026-07-13T00:00:00.000Z',
};

const FIELDS: Partial<DocumentFields> = {
    recipientName: 'Mayor Sample', recipientOffice: 'Office of the Mayor',
    signatoryName: 'Sofia Technology', signatoryTitle: 'Authorized Representative',
    quotationValidityDays: '30', meetingPurpose: 'LGU digital health partnership presentation',
    meetingDate: '2026-08-01', meetingVenue: 'Quezon City Hall',
    contactDetails: 'partnerships@sofiatech.ph', paymentNotes: 'Commercial terms are subject to validation and mutual agreement.',
};

export function createDocumentFixture(fields: Partial<DocumentFields> = {}): ProposalDocumentData {
    return buildProposalDocumentData(SNAPSHOT, { ...FIELDS, ...fields }, new Date('2026-07-13T00:00:00Z'), 'ST-20260713-ABC123');
}

export function createLongDocumentFixture(): ProposalDocumentData {
    return createDocumentFixture({
        recipientOffice: 'Office of the City Mayor, Digital Transformation Council, Public Health Coordination Division, Community Partnerships and Special Projects Unit',
        introductoryMessage: 'Sofia Technology proposes a coordinated digital health access program that connects residents, local health teams, and implementation partners through a practical service model designed around verified demographic demand, accessible consultations, dependable digital records, implementation support, and responsible commercial validation. '.repeat(2),
        inclusions: 'The proposed scope includes teleconsultation access, digital health records, deployment planning, onboarding support, included hardware sets, connectivity coordination, operating orientation, usage reporting, implementation checkpoints, and transition assistance for designated LGU personnel. '.repeat(2),
        paymentNotes: 'Payment milestones, documentary requirements, delivery acceptance, tax treatment, implementation dependencies, and final commercial terms will be confirmed through the appropriate LGU review and procurement process before any binding agreement is executed. '.repeat(2),
        signatoryTitle: 'Authorized Representative for Strategic Partnerships, Public Sector Programs, Digital Health Deployment, and Implementation Coordination',
    });
}
