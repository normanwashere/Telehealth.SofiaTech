import { describe, expect, it } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { buildProposalDocumentData } from '../documentData';
import { createLongDocumentFixture } from '../fixtures';
import { ProposalPdf, renderDocumentPdf } from './pdf';
import type { ProposalSnapshot } from '../../features/proposal/types';

const snapshot: ProposalSnapshot = {
    location: { locationId: 9, region: 'REGION VII', provinceCity: 'CEBU', municipalityDistrict: 'CEBU CITY' },
    datasetLabel: 'COMELEC-derived voter demographic data', planType: 'individual', units: 50_000,
    totalVoters: 100_000, bundlePrice: 999, includedHardwareSets: 56,
    totalProjectCost: 49_950_000, totalTraditionalValue: 660_000_000,
    totalSavings: 610_050_000, generatedAt: '2026-07-12T00:00:00.000Z',
};
const data = buildProposalDocumentData(snapshot, { recipientName: 'Mayor Sample', signatoryName: 'Sofia Technology' }, new Date(), 'ST-20260712-ABC123');

function collectText(node: ReactNode): string {
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(collectText).join(' ');
    if (!isValidElement(node)) return '';
    if (typeof node.type === 'function') return collectText(node.type(node.props));
    return collectText((node.props as { children?: ReactNode }).children);
}

describe('PDF renderer', () => {
    it.each(['proposal', 'quotation', 'invitation', 'executive-summary'] as const)('renders %s as a PDF blob', async (type) => {
        const blob = await renderDocumentPdf(type, data);
        const signature = new TextDecoder().decode((await blob.arrayBuffer()).slice(0, 4));
        expect(blob.type).toBe('application/pdf');
        expect(signature).toBe('%PDF');
    });

    it.each([
        ['proposal', 'LGU DIGITAL HEALTH PARTNERSHIP', 'Target units'],
        ['quotation', 'FORMAL COMMERCIAL ESTIMATE', 'Optional manual acceptance'],
        ['invitation', 'PARTNERSHIP PRESENTATION', 'Proposed agenda'],
        ['executive-summary', 'EXECUTIVE DECISION BRIEF', 'Estimated savings'],
    ] as const)('maps %s content into the branded PDF tree', (type, kicker, content) => {
        const text = collectText(ProposalPdf({ type, data }));
        expect(text).toContain('SOFIA TECHNOLOGY');
        expect(text).toContain(kicker);
        expect(text).toContain(content);
        expect(text).toContain('Generated for discussion');
    });

    it('preserves long editable content in the PDF tree', () => {
        const long = createLongDocumentFixture();
        const text = collectText(ProposalPdf({ type: 'proposal', data: long }));
        expect(text).toContain(long.fields.introductoryMessage);
        expect(text).toContain(long.fields.inclusions);
        expect(text).toContain(long.fields.signatoryTitle);
    });
});
