import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildProposalDocumentData } from '../documents/documentData';
import { createLongDocumentFixture } from '../documents/fixtures';
import type { ProposalSnapshot } from '../features/proposal/types';
import { DocumentPreview } from './DocumentPreview';

const snapshot: ProposalSnapshot = {
    location: { locationId: 10, region: 'NATIONAL CAPITAL REGION', provinceCity: 'Quezon City', municipalityDistrict: '1st District' },
    datasetLabel: 'COMELEC-derived voter demographic data', planType: 'individual', units: 65_303,
    totalVoters: 217_676, bundlePrice: 999, includedHardwareSets: 73,
    totalProjectCost: 65_237_697, totalTraditionalValue: 861_999_600,
    totalSavings: 796_761_903, generatedAt: '2026-07-13T00:00:00.000Z',
};

const data = buildProposalDocumentData(snapshot, {
    recipientName: 'Mayor Sample', recipientOffice: 'Office of the Mayor',
    signatoryName: 'Sofia Technology', signatoryTitle: 'Authorized Representative',
    quotationValidityDays: '30', meetingPurpose: 'Partnership presentation',
    meetingDate: '2026-08-01', contactDetails: 'partnerships@example.com',
}, new Date('2026-07-13T00:00:00Z'), 'ST-20260713-ABC123');

describe('DocumentPreview', () => {
    it('renders the executive partnership brand and proposal metrics', () => {
        render(<DocumentPreview type="proposal" data={data} />);

        expect(screen.getByText('SOFIA TECHNOLOGY')).toBeInTheDocument();
        expect(screen.getByText('LGU DIGITAL HEALTH PARTNERSHIP')).toBeInTheDocument();
        expect(screen.getByLabelText('Key proposal metrics')).toBeInTheDocument();
        expect(screen.getByText('Generated for discussion')).toBeInTheDocument();
    });

    it('renders the quotation total and manual acceptance area', () => {
        render(<DocumentPreview type="quotation" data={data} />);

        expect(screen.getByText('Estimated project total')).toBeInTheDocument();
        expect(screen.getByText('Optional manual acceptance')).toBeInTheDocument();
    });

    it('renders long editable content without dropping fields', () => {
        const long = createLongDocumentFixture();
        render(<DocumentPreview type="proposal" data={long} />);
        expect(screen.getByText(long.fields.introductoryMessage.trim())).toBeInTheDocument();
        expect(screen.getByText(long.fields.inclusions.trim())).toBeInTheDocument();
        expect(screen.getByText(long.fields.signatoryTitle)).toBeInTheDocument();
    });
});
