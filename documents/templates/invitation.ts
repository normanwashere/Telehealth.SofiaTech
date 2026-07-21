import type { DocumentSection, ProposalDocumentData } from '../types';

export function buildInvitationSections(data: ProposalDocumentData): DocumentSection[] {
    return [
        { kind: 'heading', text: 'Invitation to a Digital Health Partnership Presentation', level: 1 },
        { kind: 'metadata', rows: [['Reference', data.reference], ['Date', data.generatedDate], ['To', data.fields.recipientName], ['Office', data.fields.recipientOffice], ['Live data retrieved', data.dataRetrievedAt]] },
        { kind: 'paragraph', text: `We respectfully invite your office to discuss ${data.fields.meetingPurpose} for ${data.location.municipalityDistrict}, ${data.location.provinceCity}.` },
        { kind: 'metadata', rows: [['Proposed date', data.fields.meetingDate], ['Venue', data.fields.meetingVenue || 'To be agreed'], ['Contact', data.fields.contactDetails]] },
        { kind: 'agenda', items: ['Target population and coverage', 'Solution and implementation approach', 'Commercial assumptions and next steps'] },
        { kind: 'paragraph', text: data.fields.introductoryMessage || 'The session will review the target population, proposed digital health coverage, implementation approach, and estimated financial impact.' },
        { kind: 'paragraph', text: 'Please contact us using the details above to confirm attendance or propose an alternative schedule.' },
        { kind: 'signature', name: data.fields.signatoryName, title: data.fields.signatoryTitle },
    ];
}
