import type { PlanType } from './calculator';

export interface ParsedProposalScenario {
    planType: PlanType | null;
    units: number | null;
    priceOverride: number | null;
}

export interface ProposalScenario {
    planType: PlanType;
    units: number;
    priceOverride: number | null;
}

const parsePositiveInteger = (value: string | null) => {
    if (!value || !/^\d+$/.test(value)) return null;
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

export function parseProposalScenario(searchParams: URLSearchParams): ParsedProposalScenario {
    const plan = searchParams.get('plan');
    return {
        planType: plan === 'individual' || plan === 'family' ? plan : null,
        units: parsePositiveInteger(searchParams.get('units')),
        priceOverride: parsePositiveInteger(searchParams.get('price')),
    };
}

export function writeProposalScenario(searchParams: URLSearchParams, scenario: ProposalScenario): URLSearchParams {
    const next = new URLSearchParams(searchParams);
    next.set('plan', scenario.planType);
    next.set('units', String(scenario.units));
    if (scenario.priceOverride === null) next.delete('price');
    else next.set('price', String(scenario.priceOverride));
    return next;
}
