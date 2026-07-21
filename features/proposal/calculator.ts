export type PlanType = 'individual' | 'family';

export interface ProposalCalculationInput {
    planType: PlanType;
    units: number;
    totalVoters: number;
    priceOverride: number | null;
}

export interface ProposalCalculationResult {
    bundlePrice: number;
    suggestedPrice: number | null;
    isCustomQuote: boolean;
    dailyCost: number;
    monthlyCost: number;
    traditionalCostPerUnit: number;
    includedHardwareSets: number;
    estimatedHouseholds: number;
    totalProjectCost: number | null;
    totalTraditionalValue: number | null;
    totalSavings: number | null;
}

export const PROPOSAL_ASSUMPTIONS = Object.freeze({
    individualVisitsPerYear: 12,
    familyVisitsPerYear: 60,
    costPerConsult: 500,
    transportCostPerVisit: 150,
    dailyWage: 400,
    mobileDataCostPerVisit: 50,
    householdSize: 5,
    hardwareDivisor: 900,
    defaultCoverageRate: 0.30,
});

export function normalizeUnits(value: number, minimum: number, maximum: number, step = 100): number {
    const boundedMaximum = Math.max(minimum, Math.floor(maximum / step) * step);
    const rounded = Math.round(value / step) * step;
    return Math.min(Math.max(rounded, minimum), boundedMaximum);
}

export function getSuggestedPrice(units: number, planType: PlanType): number | null {
    if (planType === 'individual') {
        if (units < 50_000) return null;
        if (units <= 100_000) return 999;
        if (units <= 150_000) return 969;
        if (units <= 200_000) return 929;
        return 899;
    }

    if (units < 5_000) return null;
    if (units <= 20_000) return 3_499;
    if (units <= 30_000) return 3_299;
    return 2_999;
}

export function getDefaultUnits(planType: PlanType, totalVoters: number): number {
    const populationUnits = planType === 'individual'
        ? totalVoters
        : totalVoters / PROPOSAL_ASSUMPTIONS.householdSize;
    const minimum = planType === 'individual' ? 1_000 : 200;
    const maximum = Math.max(Math.round(populationUnits), minimum);
    return normalizeUnits(populationUnits * PROPOSAL_ASSUMPTIONS.defaultCoverageRate, minimum, maximum);
}

export function calculateProposal(input: ProposalCalculationInput): ProposalCalculationResult {
    const suggestedPrice = getSuggestedPrice(input.units, input.planType);
    const isCustomQuote = suggestedPrice === null && input.priceOverride === null;
    const bundlePrice = input.priceOverride ?? suggestedPrice ?? (input.planType === 'individual' ? 999 : 3_499);
    const visitsPerYear = input.planType === 'individual'
        ? PROPOSAL_ASSUMPTIONS.individualVisitsPerYear
        : PROPOSAL_ASSUMPTIONS.familyVisitsPerYear;
    const traditionalCostPerUnit = visitsPerYear * (
        PROPOSAL_ASSUMPTIONS.costPerConsult
        + PROPOSAL_ASSUMPTIONS.transportCostPerVisit
        + PROPOSAL_ASSUMPTIONS.dailyWage
        + PROPOSAL_ASSUMPTIONS.mobileDataCostPerVisit
    );
    const estimatedHouseholds = Math.round(input.totalVoters / PROPOSAL_ASSUMPTIONS.householdSize);
    const totalProjectCost = isCustomQuote ? null : input.units * bundlePrice;
    const totalTraditionalValue = isCustomQuote ? null : input.units * traditionalCostPerUnit;

    return {
        bundlePrice,
        suggestedPrice,
        isCustomQuote,
        dailyCost: bundlePrice / 365,
        monthlyCost: bundlePrice / 12,
        traditionalCostPerUnit,
        includedHardwareSets: Math.ceil(input.units / PROPOSAL_ASSUMPTIONS.hardwareDivisor),
        estimatedHouseholds,
        totalProjectCost,
        totalTraditionalValue,
        totalSavings: totalProjectCost === null || totalTraditionalValue === null
            ? null
            : totalTraditionalValue - totalProjectCost,
    };
}
