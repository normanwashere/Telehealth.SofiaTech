import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { buildProposalDocumentData } from '../documentData';
import { renderDocumentDocx } from './docx';
import type { ProposalSnapshot } from '../../features/proposal/types';

const snapshot: ProposalSnapshot = {
    location: { locationId: 9, region: 'REGION VII', provinceCity: 'CEBU', municipalityDistrict: 'CEBU CITY' },
    datasetLabel: 'COMELEC-derived voter demographic data', planType: 'individual', units: 50_000,
    totalVoters: 100_000, bundlePrice: 999, includedHardwareSets: 56,
    totalProjectCost: 49_950_000, totalTraditionalValue: 660_000_000,
    totalSavings: 610_050_000, generatedAt: '2026-07-12T00:00:00.000Z',
};
const data = buildProposalDocumentData(snapshot, { recipientName: 'Mayor Sample', signatoryName: 'Sofia Technology' }, new Date(), 'ST-20260712-ABC123');

describe('DOCX renderer', () => {
    it.each(['proposal', 'quotation', 'invitation', 'executive-summary'] as const)('renders %s as editable Word content', async (type) => {
        const blob = await renderDocumentDocx(type, data);
        const zip = await JSZip.loadAsync(await blob.arrayBuffer());
        const documentXml = await zip.file('word/document.xml')!.async('string');

        expect(blob.type).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        expect(documentXml).toContain('ST-20260712-ABC123');
        expect(documentXml).toContain('CEBU CITY');
    });
});
