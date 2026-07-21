import type { DocumentSection, ProposalDocumentData } from '../types';

const money = (value: number) => `PHP ${Math.round(value).toLocaleString('en-PH')}`;

export function buildProposalSections(data: ProposalDocumentData): DocumentSection[] {
    return [
        { kind: 'heading', text: 'LGU Digital Health Project Proposal', level: 1 },
        { kind: 'metadata', rows: [['Reference', data.reference], ['Prepared for', data.fields.recipientName], ['Location', `${data.location.municipalityDistrict}, ${data.location.provinceCity}`], ['Date', data.generatedDate], ['Live data retrieved', data.dataRetrievedAt]] },
        { kind: 'metrics', items: [{ label: 'Target units', value: data.proposal.units.toLocaleString('en-PH') }, { label: 'Project estimate', value: money(data.financials.totalProjectCost) }, { label: 'Estimated savings', value: money(data.financials.totalSavings) }] },
        { kind: 'heading', text: 'Executive Overview', level: 2 },
        { kind: 'paragraph', text: data.fields.introductoryMessage || `Sofia Technology proposes a digital health access program for ${data.location.municipalityDistrict}, designed around live voter demographic data and the selected rollout assumptions.` },
        { kind: 'heading', text: 'Target Population And Coverage', level: 2 },
        { kind: 'metadata', rows: [['Live demographic base', data.proposal.totalVoters.toLocaleString('en-PH')], ['Proposed units', data.proposal.units.toLocaleString('en-PH')], ['Coverage type', data.proposal.planType === 'individual' ? 'Individual coverage' : 'Family care bundle'], ['Included hardware sets', data.proposal.includedHardwareSets.toLocaleString('en-PH')]] },
        { kind: 'heading', text: 'Solution And Inclusions', level: 2 },
        { kind: 'paragraph', text: data.fields.inclusions },
        { kind: 'heading', text: 'Implementation Schedule', level: 2 },
        { kind: 'table', headers: ['Phase', 'Activity', 'Indicative timing'], rows: [['1', 'Validation and LGU alignment', 'Weeks 1-2'], ['2', 'Configuration, connectivity, and onboarding', 'Weeks 3-8'], ['3', 'Launch and operational transition', 'Weeks 9-12']] },
        { kind: 'heading', text: 'Financial Summary', level: 2 },
        { kind: 'table', headers: ['Measure', 'Estimated amount'], rows: [['Project cost', money(data.financials.totalProjectCost)], ['Traditional value comparison', money(data.financials.totalTraditionalValue)], ['Estimated savings', money(data.financials.totalSavings)]] },
        { kind: 'total', label: 'Recommended next step', value: 'Validate requirements and commercial terms', supportingText: 'Proceed to an LGU partnership presentation and implementation scoping session.' },
        { kind: 'note', text: `Source: ${data.datasetLabel}. Financial figures are estimates based on current calculator assumptions and are not an approved procurement amount.` },
        { kind: 'signature', name: data.fields.signatoryName, title: data.fields.signatoryTitle },
    ];
}
