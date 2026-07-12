import type { DocumentSection, ProposalDocumentData } from '../types';

const money = (value: number) => `₱${Math.round(value).toLocaleString('en-PH')}`;

export function buildExecutiveSummarySections(data: ProposalDocumentData): DocumentSection[] {
    return [
        { kind: 'heading', text: 'Executive Summary', level: 1 },
        { kind: 'keyValues', rows: [['Reference', data.reference], ['LGU', `${data.location.municipalityDistrict}, ${data.location.provinceCity}`], ['Data source', data.datasetLabel]] },
        { kind: 'paragraph', text: `A proposed ${data.proposal.planType === 'individual' ? 'individual' : 'family'} digital health program covering ${data.proposal.units.toLocaleString('en-PH')} units with teleconsultation, digital health records, deployment support, and ${data.proposal.includedHardwareSets.toLocaleString('en-PH')} included hardware sets.` },
        { kind: 'table', headers: ['Measure', 'Estimate'], rows: [['Project cost', money(data.financials.totalProjectCost)], ['Traditional value comparison', money(data.financials.totalTraditionalValue)], ['Estimated savings', money(data.financials.totalSavings)]] },
        { kind: 'note', text: 'Figures are estimates based on current calculator assumptions. Next action: validate requirements and commercial terms in an LGU partnership presentation.' },
        { kind: 'signature', name: data.fields.signatoryName, title: data.fields.signatoryTitle },
    ];
}
