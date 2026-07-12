# Executive Partnership Document Refinement

## Objective

Refine the proposal application's generated PDF, editable Word document, and in-app preview from plain functional output into a coherent Sofia Technology document system suitable for LGU decision-makers. Preserve the existing live proposal data, estimates, disclaimers, validation, local-only generation, and four document types.

## Approved Direction

Use the **Executive Partnership** visual direction with **Sofia Technology as the sole brand**. Do not include partner logos or imply partner endorsement. The documents should feel confident, formal, and decision-ready without resembling a marketing brochure.

## Visual System

- Primary ink: deep emerald (`#064E3B`)
- Action/accent: bright emerald (`#10B981`)
- Dark text: near-black green (`#10231D`)
- Secondary text: muted slate green (`#52645E`)
- Soft surface: pale mint (`#F0F7F4`)
- Rules: light neutral green-gray (`#D6E4DF`)
- White content background
- Typography: Helvetica/Arial-compatible sans serif for deterministic PDF and Word output
- Strong title hierarchy, compact labels, generous section spacing, and no decorative gradients or ornamental graphics

The first page uses a deep emerald brand band and a bright emerald outcome strip. Interior pages use restrained section markers, clean tables, compact metric panels, and consistent footer furniture.

## Shared Document Anatomy

All document types use reusable presentation blocks:

1. Brand header or first-page cover band
2. Document title and context subtitle
3. Reference/date/recipient metadata panel
4. Outcome or key-metric strip when financial or coverage data is relevant
5. Section heading with compact emerald marker
6. Narrative paragraph block
7. Key-value facts block
8. Branded table with repeatable header, alternating rows, and emphasized totals
9. Disclaimer/source callout
10. Signature block
11. Footer containing the document reference, `Generated for discussion`, and page numbering

PDF, DOCX, and browser preview must consume the same semantic document sections and design tokens. Format-specific renderers may implement layout differently, but they must preserve hierarchy, color roles, content order, and emphasis.

## Template Structures

### Proposal

- Branded cover treatment with title, LGU/location, recipient, reference, and date
- Outcome strip showing target units, project estimate, and estimated savings
- Executive overview
- Coverage and demographic facts
- Solution scope and inclusions
- Three-phase implementation timeline
- Financial case with an emphasized total/savings treatment
- Source and estimate assumptions
- Recommended next step and signature

The proposal may span multiple pages. Avoid a mostly empty standalone cover page; the first page should also begin the executive content.

### Quotation

- Formal Sofia letterhead treatment rather than a proposal-style cover
- Quote number/reference, issue date, validity, recipient, office, and subject
- Commercial line-item table with right-aligned numeric values
- Prominent estimated project total
- Inclusions, exclusions, and payment notes in distinct sections
- Discussion-only disclaimer
- Prepared-by signature area and acceptance area labeled as optional/manual completion

No generated procurement number, approval, or signature may be implied.

### Invitation

- Formal letter format with Sofia header
- Recipient and office block
- Clear invitation headline and purpose
- Meeting-details panel for date, venue, and contact
- Short proposed agenda derived from the existing presentation scope
- Confirmation instructions
- Signatory block

The invitation should normally remain one page.

### Executive Summary

- One-page decision brief
- Location-specific headline and short proposition
- Three headline metrics: target units, project estimate, estimated savings
- Opportunity and proposed solution summary
- Compact financial comparison
- Implementation timing and recommended next action
- Source/assumptions note and signature

If content exceeds one page, reduce spacing within approved minimums before allowing a second page. Do not reduce body text below 9 pt.

## Data And Content Rules

- Continue using the existing `ProposalDocumentData` snapshot as the single source of truth.
- Preserve user edits for proposal introduction, quotation subject, inclusions, exclusions, payment notes, meeting details, recipient, and signatory.
- Preserve current financial calculations and estimate disclaimers verbatim unless a layout-specific label requires a shorter equivalent.
- Display Philippine peso values consistently and right-align monetary table columns.
- Continue generating files entirely in the browser without persistence or upload.
- Keep filenames and session references deterministic under the existing conventions.

## Architecture

Introduce a shared document design module containing exact colors, spacing, type sizes, labels, and document-type presentation metadata. Extend the semantic section model only where necessary for explicit metric strips, metadata, totals, and acceptance blocks; avoid encoding visual layout directly in template content.

The render path remains:

`ProposalSnapshot -> ProposalDocumentData -> semantic template sections -> preview/PDF/DOCX renderer`

Renderer responsibilities:

- **Preview:** responsive visual approximation of the printable page, including first-page and interior treatments.
- **PDF:** deterministic A4 layout, repeated headers/footers, controlled page breaks, repeatable table headers, and no clipped content.
- **DOCX:** A4 layout with explicit margins, style definitions, table geometry, header/footer parts, and editable native Word content.

## Accessibility And Robustness

- Maintain readable contrast and a minimum 9 pt body size in generated files.
- Use actual heading hierarchy in DOCX.
- Mark DOCX table header rows and repeat them across page breaks.
- Prevent table rows, metric blocks, signature areas, and disclaimer callouts from splitting when practical.
- Never place essential meaning in color alone.
- Keep all generated text selectable and editable; branding must not flatten document content into an image.

## Testing And Visual QA

Automated tests must verify:

- All four templates include their required structural blocks.
- PDF and DOCX renderers receive identical proposal values.
- Totals, references, disclaimers, and edited fields remain present.
- Template-specific one-page targets are represented in renderer constraints.
- Generated files remain valid PDF and DOCX binaries.

Visual QA must use a representative live-data snapshot and long-field stress cases:

1. Generate all four PDF outputs and render every page to PNG.
2. Generate all four DOCX outputs, render every page to PNG through LibreOffice, and inspect at 100% zoom.
3. Verify no clipping, overlap, orphan headings, broken currency glyphs, table overflow, awkward page breaks, or blank trailing pages.
4. Compare PDF, DOCX, and browser preview for consistent hierarchy and emphasis.
5. Re-run the application test suite and production build.

## Out Of Scope

- Document persistence, server storage, approval workflow, and electronic signatures
- Partner logos or partner endorsement language
- LGU logo upload or per-LGU branding
- New pricing calculations or database changes
- Procurement numbering or official approval status
