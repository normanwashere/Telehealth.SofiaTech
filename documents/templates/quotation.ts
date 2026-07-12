import type { DocumentSection, ProposalDocumentData } from '../types';

const money = (value: number) => `₱${Math.round(value).toLocaleString('en-PH')}`;

export function buildQuotationSections(data: ProposalDocumentData): DocumentSection[] {
    return [
        { kind: 'heading', text: 'Formal Quotation', level: 1 },
        { kind: 'metadata', rows: [['Reference', data.reference], ['Prepared for', data.fields.recipientName], ['Office', data.fields.recipientOffice], ['Date', data.generatedDate], ['Validity', `${data.fields.quotationValidityDays} days`]] },
        { kind: 'paragraph', text: data.fields.subject || `Digital health coverage for ${data.location.municipalityDistrict}` },
        { kind: 'table', headers: ['Item', 'Quantity', 'Unit price', 'Amount'], rows: [[data.proposal.planType === 'individual' ? 'Annual individual coverage' : 'Annual family care bundle', data.proposal.units.toLocaleString('en-PH'), money(data.proposal.bundlePrice), money(data.financials.totalProjectCost)], ['Included hardware sets', data.proposal.includedHardwareSets.toLocaleString('en-PH'), 'Included', 'Included']] },
        { kind: 'total', label: 'Estimated project total', value: money(data.financials.totalProjectCost), supportingText: `Reference ${data.reference}` },
        { kind: 'heading', text: 'Inclusions', level: 2 },
        { kind: 'paragraph', text: data.fields.inclusions },
        { kind: 'heading', text: 'Exclusions And Payment Notes', level: 2 },
        { kind: 'paragraph', text: `${data.fields.exclusions}${data.fields.paymentNotes ? ` Payment notes: ${data.fields.paymentNotes}` : ''}` },
        { kind: 'note', text: 'This generated quotation is an estimate for discussion. It is not approved, accepted, signed, or assigned an official procurement number by this application.' },
        { kind: 'signature', name: data.fields.signatoryName, title: data.fields.signatoryTitle },
        { kind: 'acceptance', heading: 'Optional manual acceptance', lines: ['Authorized representative', 'Signature and date'] },
    ];
}
