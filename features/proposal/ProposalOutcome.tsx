import React, { useState } from 'react';
import type { ProposalSnapshot } from './types';
import { AssumptionsDisclosure } from './AssumptionsDisclosure';
import type { LocationDirectoryEntry } from '../../types/location';
import type { PlanType } from './calculator';

interface CustomQuoteContext {
    location: LocationDirectoryEntry;
    planType: PlanType;
    units: number;
    threshold: number;
}

interface ProposalOutcomeProps {
    snapshot: ProposalSnapshot | null;
    customQuote?: CustomQuoteContext | null;
    onGenerateDocuments: (snapshot: ProposalSnapshot) => void;
}

const formatCurrency = (value: number) => new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
}).format(value);

export function ProposalOutcome({ snapshot, customQuote = null, onGenerateDocuments }: ProposalOutcomeProps) {
    const [copyMessage, setCopyMessage] = useState('');
    if (!snapshot && !customQuote) return null;

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopyMessage('Proposal link copied.');
        } catch {
            setCopyMessage('The proposal link could not be copied.');
        }
    };

    const contactUrl = import.meta.env.VITE_PRESENTATION_CONTACT_URL || 'mailto:partnerships@sofiatech.ph';

    if (!snapshot && customQuote) {
        const unitLabel = customQuote.planType === 'individual' ? 'beneficiaries' : 'households';

        return (
            <section className="scroll-mb-36 glass-strong min-h-[560px] border border-amber-500/30 rounded-2xl p-8 md:p-12 flex flex-col justify-between" aria-labelledby="custom-quotation-title">
                <div>
                    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Decision package</p>
                            <h2 id="custom-quotation-title" className="mt-2 text-3xl font-black text-white">Custom quotation required</h2>
                            <p className="mt-2 text-slate-400">{customQuote.location.municipalityDistrict}, {customQuote.location.provinceCity}</p>
                        </div>
                        <p className="text-sm text-slate-500">Coverage selection preserved</p>
                    </div>

                    <div className="mt-8 grid gap-4 sm:grid-cols-3">
                        <div className="min-h-28 border border-white/10 p-5 flex flex-col justify-center">
                            <p className="text-xs uppercase text-slate-500">Selected coverage</p>
                            <p className="mt-2 text-2xl font-black text-white">{customQuote.units.toLocaleString()} {unitLabel}</p>
                        </div>
                        <div className="min-h-28 border border-white/10 p-5 flex flex-col justify-center">
                            <p className="text-xs uppercase text-slate-500">Standard tier</p>
                            <p className="mt-2 text-2xl font-black text-white">{customQuote.threshold.toLocaleString()}+</p>
                        </div>
                        <div className="min-h-28 border border-amber-500/30 p-5 flex flex-col justify-center">
                            <p className="text-xs uppercase text-amber-300">Next step</p>
                            <p className="mt-2 text-lg font-black text-amber-400">Commercial review</p>
                        </div>
                    </div>

                    <p className="mt-6 text-sm leading-relaxed text-slate-400">
                        Standard pricing begins at {customQuote.threshold.toLocaleString()} {unitLabel}. Request a presentation so the team can validate scope, rollout requirements, and a tailored commercial offer.
                    </p>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                    <a href={contactUrl} className="bg-amber-400 px-5 py-3 font-bold text-slate-950">Request Presentation</a>
                    <button type="button" onClick={copyLink} className="border border-white/15 px-5 py-3 font-bold text-white">Copy Proposal Link</button>
                    <p className="basis-full min-h-5 text-sm text-emerald-300" role="status">{copyMessage}</p>
                </div>
            </section>
        );
    }

    return (
        <section className="scroll-mb-36 glass-strong min-h-[560px] border border-emerald-500/30 rounded-2xl p-8 md:p-12" aria-labelledby="proposal-ready-title">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Decision package</p>
                    <h2 id="proposal-ready-title" className="mt-2 text-3xl font-black text-white">Proposal Ready</h2>
                    <p className="mt-2 text-slate-400">{snapshot.location.municipalityDistrict}, {snapshot.location.provinceCity}</p>
                </div>
                <p className="text-sm text-slate-500">Source: {snapshot.datasetLabel}{snapshot.dataRetrievedAt ? ` | Retrieved ${new Date(snapshot.dataRetrievedAt).toLocaleString()}` : ''}</p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="border border-white/10 p-5"><p className="text-xs uppercase text-slate-500">Project cost</p><p className="mt-2 text-2xl font-black text-white">{formatCurrency(snapshot.totalProjectCost)}</p></div>
                <div className="border border-white/10 p-5"><p className="text-xs uppercase text-slate-500">Estimated traditional value</p><p className="mt-2 text-2xl font-black text-white">{formatCurrency(snapshot.totalTraditionalValue)}</p></div>
                <div className="border border-amber-500/30 p-5"><p className="text-xs uppercase text-amber-300">Estimated savings</p><p className="mt-2 text-2xl font-black text-amber-400">{formatCurrency(snapshot.totalSavings)}</p></div>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-slate-500">Financial figures are estimates based on the disclosed assumptions and current calculator inputs. They are not an approved procurement amount.</p>
            <AssumptionsDisclosure />

            <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={() => onGenerateDocuments(snapshot)} className="bg-emerald-500 px-5 py-3 font-bold text-slate-950">Generate Documents</button>
                <button type="button" onClick={copyLink} className="border border-white/15 px-5 py-3 font-bold text-white">Copy Proposal Link</button>
                <a href={contactUrl} className="border border-white/15 px-5 py-3 font-bold text-white">Request Presentation</a>
            </div>
            <p className="mt-3 min-h-5 text-sm text-emerald-300" role="status">{copyMessage}</p>
        </section>
    );
}
