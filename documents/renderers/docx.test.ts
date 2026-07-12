import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { buildProposalDocumentData } from '../documentData';
import { createLongDocumentFixture } from '../fixtures';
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

    it('encodes the executive partnership styles and A4 document geometry', async () => {
        const blob = await renderDocumentDocx('quotation', data);
        const zip = await JSZip.loadAsync(await blob.arrayBuffer());
        const documentXml = await zip.file('word/document.xml')!.async('string');
        const stylesXml = await zip.file('word/styles.xml')!.async('string');
        const footerXml = await zip.file('word/footer1.xml')!.async('string');

        expect(documentXml).toContain('SOFIA TECHNOLOGY');
        expect(documentXml).toContain('OPTIONAL MANUAL ACCEPTANCE');
        expect(documentXml).toContain('w:tblHeader');
        expect(documentXml).toMatch(/w:fill="064E3B"/);
        expect(documentXml).toMatch(/w:pgSz[^>]*w:w="11906"[^>]*w:h="16838"/);
        expect(stylesXml).toContain('Arial');
        expect(stylesXml).toContain('064E3B');
        expect(footerXml).toContain('Generated for discussion');
    });

    it('preserves long editable content in native Word XML', async () => {
        const long = createLongDocumentFixture();
        const quotationBlob = await renderDocumentDocx('quotation', long);
        const quotationZip = await JSZip.loadAsync(await quotationBlob.arrayBuffer());
        const quotationXml = await quotationZip.file('word/document.xml')!.async('string');
        expect(quotationXml).toContain(long.fields.recipientOffice);
        expect(quotationXml).toContain(long.fields.inclusions);
        expect(quotationXml).toContain(long.fields.paymentNotes.slice(0, 120));
        expect(quotationXml).toContain('Prepared by: Sofia Technology');
        expect(quotationXml).toContain('Signature and date');

        const proposalBlob = await renderDocumentDocx('proposal', long);
        const proposalZip = await JSZip.loadAsync(await proposalBlob.arrayBuffer());
        const proposalXml = await proposalZip.file('word/document.xml')!.async('string');
        expect(proposalXml).toContain(long.fields.signatoryTitle);
    });
});
