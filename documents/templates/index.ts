import type { DocumentSection, DocumentType, ProposalDocumentData } from '../types';
import { buildExecutiveSummarySections } from './executiveSummary';
import { buildInvitationSections } from './invitation';
import { buildProposalSections } from './proposal';
import { buildQuotationSections } from './quotation';

export function buildDocumentSections(type: DocumentType, data: ProposalDocumentData): DocumentSection[] {
    if (type === 'proposal') return buildProposalSections(data);
    if (type === 'quotation') return buildQuotationSections(data);
    if (type === 'invitation') return buildInvitationSections(data);
    return buildExecutiveSummarySections(data);
}
