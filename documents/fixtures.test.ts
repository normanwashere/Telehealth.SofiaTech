import { describe, expect, it } from 'vitest';
import { createDocumentFixture, createLongDocumentFixture } from './fixtures';

describe('document fixtures', () => {
    it('provides a representative live proposal snapshot', () => {
        const data = createDocumentFixture();
        expect(data.location.locationId).toBe(10);
        expect(data.reference).toBe('ST-20260713-ABC123');
    });

    it('stresses every long editable field without changing proposal values', () => {
        const regular = createDocumentFixture();
        const long = createLongDocumentFixture();
        expect(long.fields.recipientOffice.length).toBeGreaterThanOrEqual(120);
        expect(long.fields.introductoryMessage.length).toBeGreaterThanOrEqual(600);
        expect(long.fields.inclusions.length).toBeGreaterThanOrEqual(400);
        expect(long.fields.paymentNotes.length).toBeGreaterThanOrEqual(250);
        expect(long.fields.signatoryTitle.length).toBeGreaterThanOrEqual(100);
        expect(long.financials).toEqual(regular.financials);
    });
});
