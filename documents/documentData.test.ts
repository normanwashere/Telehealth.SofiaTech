import { describe, expect, it } from 'vitest';
import type { ProposalSnapshot } from '../features/proposal/types';
import {
    buildProposalDocumentData,
    createInitialDocumentFields,
    createDocumentFileName,
    validateDocumentData,
    validateDocumentPackage,
} from './documentData';
import { createSessionReference } from './reference';

const snapshot: ProposalSnapshot = {
    location: { locationId: 9, region: 'REGION VII', provinceCity: 'CEBU', municipalityDistrict: 'CEBU CITY' },
    datasetLabel: 'COMELEC-derived voter demographic data',
    planType: 'individual',
    units: 50_000,
    totalVoters: 100_000,
    bundlePrice: 999,
    includedHardwareSets: 56,
    totalProjectCost: 49_950_000,
    totalTraditionalValue: 660_000_000,
    totalSavings: 610_050_000,
    dataRetrievedAt: '2026-07-11T23:58:00.000Z',
    generatedAt: '2026-07-12T00:00:00.000Z',
};

describe('document data', () => {
    it('generates a session-only reference with the expected format', () => {
        const bytes = new Uint8Array([0, 1, 2, 3]);
        expect(createSessionReference(new Date('2026-07-12T00:00:00Z'), () => bytes)).toMatch(/^ST-20260712-[A-Z0-9]{6}$/);
    });

    it('maps immutable proposal figures into the shared document model', () => {
        const data = buildProposalDocumentData(snapshot, {
            recipientName: 'Mayor Sample',
            recipientOffice: 'Office of the Mayor',
            signatoryName: 'Sofia Technology',
            signatoryTitle: 'Authorized Representative',
        }, new Date('2026-07-12T00:00:00Z'), 'ST-20260712-ABC123');

        expect(data.financials.totalProjectCost).toBe(49_950_000);
        expect(data.location.locationId).toBe(9);
        expect(data.reference).toBe('ST-20260712-ABC123');
        expect(data.dataRetrievedAt).toBe('2026-07-11T23:58:00.000Z');
    });

    it('requires quotation validity and invitation meeting details', () => {
        const data = buildProposalDocumentData(snapshot, {}, new Date(), 'ST-20260712-ABC123');

        expect(validateDocumentData('quotation', data).map((error) => error.field)).toEqual(
            expect.arrayContaining(['recipientName', 'signatoryName', 'quotationValidityDays']),
        );
        expect(validateDocumentData('invitation', data).map((error) => error.field)).toEqual(
            expect.arrayContaining(['meetingPurpose', 'meetingDate', 'contactDetails']),
        );
    });

    it('creates a sanitized deterministic file name', () => {
        const data = buildProposalDocumentData(snapshot, {}, new Date('2026-07-12T00:00:00Z'), 'ST-20260712-ABC123');
        expect(createDocumentFileName('executive-summary', data, 'docx')).toBe(
            'SofiaTech_ExecutiveSummary_CEBU_CITY_2026-07-12_ST-20260712-ABC123.docx',
        );
    });

    it('creates fresh initial fields with explicit signatory defaults', () => {
        const fields = createInitialDocumentFields({
            signatoryName: 'Sofia Technology',
            signatoryTitle: 'Authorized Representative',
        });

        expect(fields).toMatchObject({
            recipientName: '',
            signatoryName: 'Sofia Technology',
            signatoryTitle: 'Authorized Representative',
        });
        expect(fields).not.toBe(createInitialDocumentFields());
    });

    it('validates every template required by a complete package without duplicates', () => {
        const data = buildProposalDocumentData(snapshot, {}, new Date(), 'ST-20260712-ABC123');
        const errors = validateDocumentPackage(data);

        expect(errors.map((error) => error.field)).toEqual(expect.arrayContaining([
            'recipientName', 'signatoryName', 'quotationValidityDays', 'meetingPurpose', 'meetingDate', 'contactDetails',
        ]));
        expect(new Set(errors.map((error) => `${error.field}:${error.message}`)).size).toBe(errors.length);
    });
});
