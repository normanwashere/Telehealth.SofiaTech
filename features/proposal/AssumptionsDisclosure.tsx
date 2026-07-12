import React from 'react';
import { PROPOSAL_ASSUMPTIONS } from './calculator';

export function AssumptionsDisclosure() {
    return (
        <details className="mt-6 border-t border-white/10 pt-5 text-left">
            <summary className="cursor-pointer font-bold text-slate-200">Calculation assumptions</summary>
            <dl className="mt-4 grid gap-3 text-sm text-slate-400 sm:grid-cols-2">
                <div><dt>Individual consultations</dt><dd className="text-white">{PROPOSAL_ASSUMPTIONS.individualVisitsPerYear} per year</dd></div>
                <div><dt>Family consultations</dt><dd className="text-white">{PROPOSAL_ASSUMPTIONS.familyVisitsPerYear} per year</dd></div>
                <div><dt>Consultation value</dt><dd className="text-white">₱{PROPOSAL_ASSUMPTIONS.costPerConsult}</dd></div>
                <div><dt>Transport per visit</dt><dd className="text-white">₱{PROPOSAL_ASSUMPTIONS.transportCostPerVisit}</dd></div>
                <div><dt>Lost wage per visit</dt><dd className="text-white">₱{PROPOSAL_ASSUMPTIONS.dailyWage}</dd></div>
                <div><dt>Hardware ratio</dt><dd className="text-white">1 set per {PROPOSAL_ASSUMPTIONS.hardwareDivisor.toLocaleString()} units</dd></div>
            </dl>
        </details>
    );
}
