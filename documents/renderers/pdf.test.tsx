import { describe, expect, it } from 'vitest';
import { buildProposalDocumentData } from '../documentData';
import { renderDocumentPdf } from './pdf';
import type { ProposalSnapshot } from '../../features/proposal/types';

const snapshot: ProposalSnapshot = {
    location: { locationId: 9, region: 'REGION VII', provinceCity: 'CEBU', municipalityDistrict: 'CEBU CITY' },
    datasetLabel: 'COMELEC-derived voter demographic data', planType: 'individual', units: 50_000,
    totalVoters: 100_000, bundlePrice: 999, includedHardwareSets: 56,
    totalProjectCost: 49_950_000, totalTraditionalValue: 660_000_000,
    totalSavings: 610_050_000, generatedAt: '2026-07-12T00:00:00.000Z',
};
const data = buildProposalDocumentData(snapshot, { recipientName: 'Mayor Sample', signatoryName: 'Sofia Technology' }, new Date(), 'ST-20260712-ABC123');

describe('PDF renderer', () => {
    it.each(['proposal', 'quotation', 'invitation', 'executive-summary'] as const)('renders %s as a PDF blob', async (type) => {
        const blob = await renderDocumentPdf(type, data);
        const signature = new TextDecoder().decode((await blob.arrayBuffer()).slice(0, 4));
        expect(blob.type).toBe('application/pdf');
        expect(signature).toBe('%PDF');
    });
});
