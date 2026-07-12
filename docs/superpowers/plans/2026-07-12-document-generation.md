# Proposal Document Generation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate full proposals, quotations, invitation letters, and one-page executive summaries as local PDF and editable Word files without saving or transmitting proposal data.

**Architecture:** A pure builder converts `ProposalSnapshot` plus document-only form fields into one validated `ProposalDocumentData` model. Four template definitions feed separate PDF and DOCX renderers, while an HTML preview uses the same model. Renderers format values but never recalculate them.

**Tech Stack:** React, TypeScript, @react-pdf/renderer 4.5.1, docx 9.7.1, Vitest, Testing Library.

## Global Constraints

- Generate entirely in the browser; do not upload or persist document data.
- Support PDF and `.docx` for all four templates.
- Financial and demographic figures are read-only copies of `ProposalSnapshot`.
- A generated session reference is not an official procurement or saved-record number.
- Closing the center discards document-only fields after confirming unsaved edits.
- Documents must not imply approval, signature, transmission, or official issuance.

---

## File Structure

- Create `documents/types.ts`, `documents/documentData.ts`, `documents/reference.ts`, and tests.
- Create `documents/templates/proposal.ts`, `quotation.ts`, `invitation.ts`, `executiveSummary.ts`, and `index.ts`.
- Create `documents/renderers/pdf.tsx`, `documents/renderers/docx.ts`, and renderer tests.
- Create `components/DocumentCenter.tsx`, `components/DocumentPreview.tsx`, and tests.
- Modify `features/proposal/ProposalOutcome.tsx`, `package.json`, and `styles/index.css`.

### Task 1: Shared Document Data And Validation

**Files:**
- Create: `documents/types.ts`
- Create: `documents/documentData.ts`
- Create: `documents/reference.ts`
- Test: `documents/documentData.test.ts`

**Interfaces:**
- Produces: `DocumentType = 'proposal' | 'quotation' | 'invitation' | 'executive-summary'`.
- Produces: `buildProposalDocumentData(snapshot, fields, now): ProposalDocumentData`.
- Produces: `validateDocumentData(type, data): DocumentValidationError[]`.

- [ ] Define typed recipient, signatory, quotation, meeting, source, calculation, and session-reference fields.
- [ ] Write failing tests for reference format, shared data mapping, required fields per template, immutable calculated values, and sanitized file names.
- [ ] Generate references as `ST-YYYYMMDD-XXXXXX` using `crypto.getRandomValues`; inject randomness in tests.
- [ ] Implement validation: recipient/signatory for all formal documents, validity for quotation, and meeting purpose/date/contact for invitation.
- [ ] Run `npm test -- documents/documentData.test.ts`; expect all cases to pass.
- [ ] Commit as `feat: add proposal document data model`.

### Task 2: Template Definitions And Preview Model

**Files:**
- Create: `documents/templates/proposal.ts`
- Create: `documents/templates/quotation.ts`
- Create: `documents/templates/invitation.ts`
- Create: `documents/templates/executiveSummary.ts`
- Create: `documents/templates/index.ts`
- Test: `documents/templates/templates.test.ts`

**Interfaces:**
- Produces: `buildDocumentSections(type, data): DocumentSection[]` with headings, paragraphs, key-value groups, tables, notes, and signature blocks.

- [ ] Write snapshot-independent structural tests for required sections and quotation totals.
- [ ] Implement proposal sections: overview, demographic context, solution, inclusions, schedule, financial summary, assumptions, signatures.
- [ ] Implement quotation sections: reference/recipient, itemized pricing, taxes/totals, validity, inclusions/exclusions, payment notes, signature.
- [ ] Implement invitation and one-page executive-summary sections exactly as specified.
- [ ] Verify every money value comes from `ProposalDocumentData`, not template arithmetic.
- [ ] Commit as `feat: add formal document templates`.

### Task 3: PDF Renderer

**Files:**
- Modify: `package.json`
- Create: `documents/renderers/pdf.tsx`
- Test: `documents/renderers/pdf.test.tsx`

**Interfaces:**
- Produces: `renderDocumentPdf(type, data): Promise<Blob>`.

- [ ] Install `@react-pdf/renderer@4.5.1` exactly.
- [ ] Test returned MIME type `application/pdf`, `%PDF` signature, document title metadata, and all template render promises.
- [ ] Implement shared A4 styles, header/footer with page numbers, controlled table rows, page wrapping, source note, and signature blocks.
- [ ] Keep the executive summary to one A4 page for representative maximum-length inputs; fail its test if a second page is emitted.
- [ ] Run PDF tests and commit as `feat: render proposal documents as PDF`.

### Task 4: Editable DOCX Renderer

**Files:**
- Modify: `package.json`
- Create: `documents/renderers/docx.ts`
- Test: `documents/renderers/docx.test.ts`

**Interfaces:**
- Produces: `renderDocumentDocx(type, data): Promise<Blob>`.

- [ ] Install `docx@9.7.1` exactly.
- [ ] Test MIME type, ZIP signature, required `word/document.xml`, readable template headings, tables, and reference value.
- [ ] Implement A4 sections, margins, heading styles, tables with repeating headers, page breaks, footer reference, and editable signature lines.
- [ ] Use the same `DocumentSection[]` as the PDF renderer and do no arithmetic in the renderer.
- [ ] Run DOCX tests and commit as `feat: render editable Word documents`.

### Task 5: Document Center Form And Preview

**Files:**
- Create: `components/DocumentCenter.tsx`
- Create: `components/DocumentPreview.tsx`
- Test: `components/DocumentCenter.test.tsx`
- Modify: `styles/index.css`

**Interfaces:**
- Consumes: `ProposalSnapshot`.
- Produces: validated PDF/DOCX download commands and no persistent state.

- [ ] Test template selection, template-specific fields, inline validation, immutable calculated values, export progress, export failure/retry, and dirty-close confirmation.
- [ ] Implement a dialog-based center with four template tabs, recipient/signatory fields, quotation validity/notes, invitation meeting fields, and live semantic preview.
- [ ] Disable export until required fields pass validation; keep user fields after a renderer error.
- [ ] Download blobs with an object URL, sanitized deterministic file name, temporary anchor, and immediate URL revocation after click scheduling.
- [ ] Clear all document-only state on confirmed close and component unmount.
- [ ] Run focused tests and commit as `feat: add document generation center`.

### Task 6: Proposal Integration And End-To-End Verification

**Files:**
- Modify: `features/proposal/ProposalOutcome.tsx`
- Modify: `views/ProposalSection.tsx`
- Test: `documents/document-flow.test.tsx`
- Modify: `README.md`

**Interfaces:**
- Produces: `Generate Documents` action for complete, non-custom proposal results.

- [ ] Write a flow test that selects a live fixture location, changes calculator inputs, opens each template, fills required fields, and asserts both renderers receive identical location and calculation data.
- [ ] Add `Generate Documents` beside share/request actions and pass an immutable snapshot created at open time.
- [ ] Verify changing the calculator after opening does not silently mutate the preview; show `Proposal values changed` with a Refresh Preview action.
- [ ] Document browser support and the no-storage/no-transmission behavior in README.
- [ ] Run `npm test`, `npm run build`, and browser checks for all eight exports at desktop and mobile widths.
- [ ] Inspect one PDF and one DOCX from each template for page breaks, totals, source note, reference, and editable text.
- [ ] Commit as `feat: generate LGU proposal documents`.
