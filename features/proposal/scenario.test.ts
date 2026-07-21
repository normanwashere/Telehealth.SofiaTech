import { describe, expect, it } from 'vitest';
import { parseProposalScenario, writeProposalScenario } from './scenario';

describe('proposal scenario URL state', () => {
    it('parses strict calculator values', () => {
        const parsed = parseProposalScenario(new URLSearchParams('location=10&plan=family&units=6000&price=3250'));

        expect(parsed).toEqual({
            planType: 'family',
            units: 6_000,
            priceOverride: 3_250,
        });
    });

    it('rejects malformed calculator values', () => {
        expect(parseProposalScenario(new URLSearchParams('plan=other&units=-2&price=nope'))).toEqual({
            planType: null,
            units: null,
            priceOverride: null,
        });
    });

    it('writes a complete scenario while preserving unrelated parameters', () => {
        const next = writeProposalScenario(new URLSearchParams('location=10&campaign=pilot'), {
            planType: 'individual',
            units: 65_300,
            priceOverride: null,
        });

        expect(next.toString()).toBe('location=10&campaign=pilot&plan=individual&units=65300');
    });

    it('writes and removes an explicit price override', () => {
        const priced = writeProposalScenario(new URLSearchParams('location=10'), {
            planType: 'family',
            units: 6_000,
            priceOverride: 3_250,
        });
        expect(priced.get('price')).toBe('3250');

        const tiered = writeProposalScenario(priced, {
            planType: 'family',
            units: 6_000,
            priceOverride: null,
        });
        expect(tiered.has('price')).toBe(false);
    });
});
