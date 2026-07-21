import { describe, expect, it } from 'vitest';
import { calculateProposal, getDefaultUnits, normalizeUnits, PROPOSAL_ASSUMPTIONS } from './calculator';

describe('proposal calculator', () => {
    it.each([
        [50_000, 999],
        [100_001, 969],
        [150_001, 929],
        [200_001, 899],
    ])('applies individual tier pricing for %i units', (units, expectedPrice) => {
        expect(calculateProposal({ planType: 'individual', units, totalVoters: 500_000, priceOverride: null }).bundlePrice).toBe(expectedPrice);
    });

    it('marks below-threshold volume as a custom quote', () => {
        const result = calculateProposal({ planType: 'individual', units: 49_999, totalVoters: 100_000, priceOverride: null });

        expect(result.isCustomQuote).toBe(true);
        expect(result.totalProjectCost).toBeNull();
    });

    it('uses the explicit price override and rounds hardware sets upward', () => {
        const result = calculateProposal({ planType: 'family', units: 5_401, totalVoters: 100_000, priceOverride: 3_250 });

        expect(result.bundlePrice).toBe(3_250);
        expect(result.includedHardwareSets).toBe(7);
        expect(result.totalProjectCost).toBe(17_553_250);
    });

    it('computes the traditional value and savings from published assumptions', () => {
        const result = calculateProposal({ planType: 'individual', units: 50_000, totalVoters: 100_000, priceOverride: null });
        const traditionalPerUnit = 12 * (500 + 150 + 400 + 50);

        expect(result.traditionalCostPerUnit).toBe(traditionalPerUnit);
        expect(result.totalTraditionalValue).toBe(50_000 * traditionalPerUnit);
        expect(result.totalSavings).toBe(result.totalTraditionalValue! - result.totalProjectCost!);
        expect(PROPOSAL_ASSUMPTIONS.hardwareDivisor).toBe(900);
    });

    it('defaults to 30 percent of the selected live population', () => {
        expect(getDefaultUnits('individual', 10_000)).toBe(3_000);
        expect(getDefaultUnits('family', 10_000)).toBe(600);
        expect(getDefaultUnits('individual', 217_676)).toBe(65_300);
    });

    it('normalizes coverage to the calculator step and live bounds', () => {
        expect(normalizeUnits(65_303, 1_000, 217_676)).toBe(65_300);
        expect(normalizeUnits(999_999, 1_000, 217_676)).toBe(217_600);
        expect(normalizeUnits(50, 1_000, 217_676)).toBe(1_000);
    });
});
