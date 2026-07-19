import React, { useEffect, useState } from 'react';
import type { PlanType, ProposalCalculationResult } from './calculator';

interface ProjectCalculatorProps {
    planType: PlanType;
    units: number;
    totalVoters: number;
    priceOverride: number | null;
    calculation: ProposalCalculationResult;
    onUnitsChange: (units: number) => void;
    onPriceOverrideChange: (price: number | null) => void;
}

const formatCurrency = (value: number | null) => value === null
    ? 'Pending quote'
    : new Intl.NumberFormat('en-PH', {
        style: 'currency', currency: 'PHP', maximumFractionDigits: 0,
    }).format(value);

const clamp = (value: number, minimum: number, maximum: number) => Math.min(Math.max(value, minimum), maximum);

export function ProjectCalculator({
    planType, units, totalVoters, priceOverride, calculation, onUnitsChange, onPriceOverrideChange,
}: ProjectCalculatorProps) {
    const [draftUnits, setDraftUnits] = useState(String(units));
    const isIndividual = planType === 'individual';
    const minimumUnits = isIndividual ? 1_000 : 200;
    const estimatedHouseholds = Math.round(totalVoters / 5);
    const maximumUnits = Math.max(isIndividual ? totalVoters : estimatedHouseholds, minimumUnits);
    const minimumPrice = isIndividual ? 899 : 2_499;
    const maximumPrice = isIndividual ? 999 : 3_999;
    const quoteThreshold = isIndividual ? 50_000 : 5_000;
    const coverageBase = isIndividual ? totalVoters : estimatedHouseholds;
    const unitLabel = isIndividual ? 'Beneficiary' : 'Household';

    useEffect(() => setDraftUnits(String(units)), [units]);

    const commitDraftUnits = () => {
        const parsed = Number.parseInt(draftUnits.replace(/,/g, ''), 10);
        const nextUnits = clamp(Number.isFinite(parsed) ? parsed : units, minimumUnits, maximumUnits);
        setDraftUnits(String(nextUnits));
        onUnitsChange(nextUnits);
    };

    const applyCoveragePreset = (percentage: number) => {
        const rawUnits = Math.round((coverageBase * percentage) / 100 / 100) * 100;
        onUnitsChange(clamp(rawUnits, minimumUnits, maximumUnits));
    };

    const coveragePercent = coverageBase > 0 ? (units / coverageBase) * 100 : 0;

    return (
        <section className="mt-12 glass-strong border border-emerald-500/30 rounded-2xl p-6 md:p-10 shadow-2xl" aria-labelledby="project-calculator-title">
            <header className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20" aria-hidden="true">
                    <i className="ph ph-calculator text-2xl font-bold" />
                </div>
                <div>
                    <h3 id="project-calculator-title" className="text-2xl font-black text-white">Project Calculator</h3>
                    <p className="text-slate-400 text-sm">Set rollout coverage and review the live project estimate.</p>
                </div>
            </header>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
                        <div>
                            <label htmlFor="coverage-count" className="text-slate-300 text-sm font-bold uppercase tracking-widest">{unitLabel} count</label>
                            <p className="mt-1 text-xs text-slate-500">
                                {coverageBase > 0
                                    ? `${coveragePercent.toFixed(1)}% coverage · ${minimumUnits.toLocaleString()} to ${maximumUnits.toLocaleString()}`
                                    : 'Select an LGU to calculate coverage'}
                            </p>
                        </div>
                        <input
                            id="coverage-count"
                            aria-label={`${unitLabel} count`}
                            type="number"
                            inputMode="numeric"
                            min={minimumUnits}
                            max={maximumUnits}
                            step="100"
                            value={draftUnits}
                            onChange={(event) => setDraftUnits(event.target.value)}
                            onBlur={commitDraftUnits}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    commitDraftUnits();
                                    event.currentTarget.blur();
                                }
                            }}
                            className="w-36 border border-slate-700 bg-slate-950 px-3 py-2 text-right text-xl font-black text-white outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
                        />
                    </div>
                    <div className="h-12 flex items-center">
                        <input
                            id="coverage-slider"
                            aria-label={`${unitLabel} coverage`}
                            type="range"
                            min={minimumUnits}
                            max={maximumUnits}
                            step="100"
                            value={units}
                            onChange={(event) => onUnitsChange(Number.parseInt(event.target.value, 10))}
                            className="w-full"
                        />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2" aria-label="Coverage presets">
                        {[10, 30, 50, 100].map((percentage) => (
                            <button
                                key={percentage}
                                type="button"
                                aria-label={`Set coverage to ${percentage}%`}
                                onClick={() => applyCoveragePreset(percentage)}
                                className="border border-slate-700 px-3 py-2 text-xs font-bold text-slate-300 hover:border-emerald-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                            >
                                {percentage}%
                            </button>
                        ))}
                    </div>
                    <div className="mt-4 min-h-16 border border-slate-700/60 bg-slate-950/60 p-4 flex items-center gap-3">
                        <i className="ph ph-info text-emerald-400" aria-hidden="true" />
                        <p className="text-xs text-slate-400">
                            Includes <span className="text-white font-bold">{calculation.includedHardwareSets}</span> hardware sets (1 per 900 {isIndividual ? 'beneficiaries' : 'households'}).
                        </p>
                    </div>
                </div>

                <div className="min-w-0">
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
                        <div>
                            <label htmlFor="price-slider" className="text-slate-300 text-sm font-bold uppercase tracking-widest">
                                {isIndividual ? 'Unit price' : 'Family bundle price'}
                            </label>
                            <div className="min-h-6">
                                {priceOverride !== null && (
                                    <button type="button" onClick={() => onPriceOverrideChange(null)} className="mt-1 text-xs font-bold uppercase text-amber-400 hover:text-amber-300">
                                        Reset to tier
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="text-right">
                            <span className={`block text-3xl font-black leading-none ${calculation.isCustomQuote ? 'text-amber-400' : 'text-emerald-400'}`}>
                                {calculation.isCustomQuote ? 'Custom' : formatCurrency(calculation.bundlePrice)}
                            </span>
                            <span className="text-xs text-slate-500">Per {isIndividual ? 'person' : 'family'} / year</span>
                        </div>
                    </div>
                    <div className="h-12 flex items-center">
                        <input
                            id="price-slider"
                            aria-label={isIndividual ? 'Unit price' : 'Family bundle price'}
                            type="range"
                            min={minimumPrice}
                            max={maximumPrice}
                            step="1"
                            value={calculation.bundlePrice}
                            onChange={(event) => onPriceOverrideChange(Number.parseInt(event.target.value, 10))}
                            disabled={calculation.isCustomQuote}
                            className="w-full disabled:cursor-not-allowed disabled:opacity-30"
                        />
                    </div>
                    <div className="mt-3 min-h-20 border border-slate-700/60 bg-slate-950/60 p-4" role="status" aria-label="Pricing status">
                        {calculation.isCustomQuote ? (
                            <>
                                <p className="font-bold text-amber-300">Custom quotation required</p>
                                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                    Standard tier pricing begins at {quoteThreshold.toLocaleString()} {isIndividual ? 'beneficiaries' : 'households'}. Your coverage selection is preserved.
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="font-bold text-emerald-300">Volume tier applied</p>
                                <p className="mt-1 text-xs leading-relaxed text-slate-400">Adjust the price only when preparing a negotiated scenario.</p>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="min-h-32 border border-slate-800 bg-slate-950 p-5 text-center flex flex-col justify-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Total project cost</p>
                    <p className="mt-3 text-xl md:text-2xl font-black text-white">{formatCurrency(calculation.totalProjectCost)}</p>
                </div>
                <div className="min-h-32 border border-slate-800 bg-slate-950 p-5 text-center flex flex-col justify-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-red-400/70">Traditional value</p>
                    <p className="mt-3 text-xl md:text-2xl font-black text-red-400/80">{formatCurrency(calculation.totalTraditionalValue)}</p>
                </div>
                <div className="min-h-32 border border-amber-500/30 bg-amber-500/10 p-5 text-center flex flex-col justify-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">Estimated savings</p>
                    <p className="mt-3 text-xl md:text-2xl font-black text-amber-400">{formatCurrency(calculation.totalSavings)}</p>
                </div>
            </div>
        </section>
    );
}
