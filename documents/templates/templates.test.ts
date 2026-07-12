import { describe, expect, it } from 'vitest';
import { buildProposalDocumentData } from '../documentData';
import { buildDocumentSections } from './index';
import type { ProposalSnapshot } from '../../features/proposal/types';
import type { DocumentType } from '../types';

const snapshot: ProposalSnapshot = {
    location: { locationId: 9, region: 'REGION VII', provinceCity: 'CEBU', municipalityDistrict: 'CEBU CITY' },
    datasetLabel: 'COMELEC-derived voter demographic data',
    planType: 'individual', units: 50_000, totalVoters: 100_000, bundlePrice: 999,
    includedHardwareSets: 56, totalProjectCost: 49_950_000,
    totalTraditionalValue: 660_000_000, totalSavings: 610_050_000,
    generatedAt: '2026-07-12T00:00:00.000Z',
};

const data = buildProposalDocumentData(snapshot, {
    recipientName: 'Mayor Sample', recipientOffice: 'Office of the Mayor',
    signatoryName: 'Sofia Technology', signatoryTitle: 'Authorized Representative',
    quotationValidityDays: '30', meetingPurpose: 'Partnership presentation',
    meetingDate: '2026-08-01', contactDetails: 'partnerships@example.com',
}, new Date('2026-07-12T00:00:00Z'), 'ST-20260712-ABC123');

describe('document templates', () => {
    it.each([
        ['proposal', 'LGU Digital Health Project Proposal'],
        ['quotation', 'Formal Quotation'],
        ['invitation', 'Invitation to a Digital Health Partnership Presentation'],
        ['executive-summary', 'Executive Summary'],
    ] as const)('builds required heading for %s', (type, heading) => {
        expect(buildDocumentSections(type, data)).toContainEqual({ kind: 'heading', text: heading, level: 1 });
    });

    it('uses shared financial values in the quotation without recalculation', () => {
        const sections = buildDocumentSections('quotation', data);
        const serialized = JSON.stringify(sections);
        expect(serialized).toContain('PHP 49,950,000');
        expect(serialized).toContain('ST-20260712-ABC123');
    });

    it('keeps the executive summary compact', () => {
        expect(buildDocumentSections('executive-summary', data).length).toBeLessThanOrEqual(10);
    });

    it('provides renderer-neutral presentation blocks for every document type', () => {
        const kinds = (type: DocumentType) => buildDocumentSections(type, data).map((section) => section.kind);

        expect(kinds('proposal')).toEqual(expect.arrayContaining(['metadata', 'metrics', 'table', 'note', 'signature']));
        expect(kinds('quotation')).toEqual(expect.arrayContaining(['metadata', 'table', 'total', 'acceptance']));
        expect(kinds('invitation')).toEqual(expect.arrayContaining(['metadata', 'agenda', 'signature']));
        expect(kinds('executive-summary')).toEqual(expect.arrayContaining(['metrics', 'total', 'note']));
        expect(buildDocumentSections('executive-summary', data)[0]).toMatchObject({ kind: 'heading', level: 1 });
    });
});
