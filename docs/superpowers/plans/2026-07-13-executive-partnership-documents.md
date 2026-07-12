# Executive Partnership Documents Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign all four generated document types so the in-app preview, PDF, and editable Word output share a polished Sofia Technology Executive Partnership visual system.

**Architecture:** Preserve the existing `ProposalSnapshot -> ProposalDocumentData -> semantic sections -> renderer` pipeline. Add shared document design tokens and a small set of semantic presentation blocks, then implement those blocks independently in the preview, PDF, and DOCX renderers. Keep all generation browser-local and retain the current values, validation, references, filenames, and disclaimers.

**Tech Stack:** React 19, TypeScript, `@react-pdf/renderer`, `docx`, Vitest, Testing Library, JSZip, LibreOffice DOCX rendering, Poppler PDF rendering.

## Global Constraints

- Approved direction: Executive Partnership, Sofia Technology as the sole brand.
- A4 portrait, deterministic browser-local generation, no persistence or upload.
- Colors: deep emerald `#064E3B`, bright emerald `#10B981`, dark ink `#10231D`, muted text `#52645E`, pale mint `#F0F7F4`, rule `#D6E4DF`, white `#FFFFFF`.
- Helvetica/Arial-compatible typography; generated body text must never be smaller than 9 pt.
- Preserve current calculations, user-edited fields, estimate disclaimers, session references, and filenames.
- Proposal may span pages; invitation and executive summary target one page.
- Word preset: `narrative_proposal`, header pattern `proposal_centerpiece`, with one named `executive_partnership` override token map: A4; margins 42 pt top/right/bottom/left; header/footer distance 22 pt; Arial 10 pt body, 1.15 line spacing, 6 pt after; title 24 pt/700; H2 13 pt/700; H3 11 pt/700; table width 10,230 DXA; table indent 0; cell margins 100 DXA vertical and 140 DXA horizontal; header fill `064E3B`; alternating fill `F0F7F4`; thin rule `D6E4DF`.
- Essential meaning may not rely on color alone; generated text remains selectable and editable.

---

### Task 1: Shared Executive Partnership Model And Tokens

**Files:**
- Create: `documents/design.ts`
- Modify: `documents/types.ts`
- Modify: `documents/templates/proposal.ts`
- Modify: `documents/templates/quotation.ts`
- Modify: `documents/templates/invitation.ts`
- Modify: `documents/templates/executiveSummary.ts`
- Test: `documents/templates/templates.test.ts`

**Interfaces:**
- Produces: `DOCUMENT_DESIGN`, `DOCUMENT_PRESENTATION`, and new `DocumentSection` variants `metadata`, `metrics`, `total`, `agenda`, and `acceptance`.
- Consumes: existing `ProposalDocumentData` and `DocumentType`.

- [ ] **Step 1: Add failing structural tests for all four templates**

Add assertions equivalent to:

```ts
const kinds = (type: DocumentType) => buildDocumentSections(type, data).map((section) => section.kind);

expect(kinds('proposal')).toEqual(expect.arrayContaining(['metadata', 'metrics', 'table', 'note', 'signature']));
expect(kinds('quotation')).toEqual(expect.arrayContaining(['metadata', 'table', 'total', 'acceptance']));
expect(kinds('invitation')).toEqual(expect.arrayContaining(['metadata', 'agenda', 'signature']));
expect(kinds('executive-summary')).toEqual(expect.arrayContaining(['metrics', 'total', 'note']));
expect(buildDocumentSections('executive-summary', data)[0]).toMatchObject({ kind: 'heading', level: 1 });
```

- [ ] **Step 2: Run template tests and verify the new section kinds fail**

Run: `npm test -- --run documents/templates/templates.test.ts --reporter=dot`

Expected: FAIL because `metrics`, `total`, `agenda`, and `acceptance` are absent.

- [ ] **Step 3: Define exact shared tokens and semantic variants**

Create `documents/design.ts` with an immutable token object:

```ts
export const DOCUMENT_DESIGN = {
  colors: { primary: '#064E3B', accent: '#10B981', ink: '#10231D', muted: '#52645E', surface: '#F0F7F4', rule: '#D6E4DF', white: '#FFFFFF' },
  pdf: { pagePadding: 42, bodySize: 10, footerSize: 8, titleSize: 24, headingSize: 13 },
  docx: { pageMargin: 840, headerDistance: 440, footerDistance: 440, contentWidth: 10230, bodySize: 20, titleSize: 48, headingSize: 26 },
} as const;

export const DOCUMENT_PRESENTATION = {
  proposal: { kicker: 'LGU DIGITAL HEALTH PARTNERSHIP', footerLabel: 'Generated for discussion' },
  quotation: { kicker: 'FORMAL COMMERCIAL ESTIMATE', footerLabel: 'Generated for discussion' },
  invitation: { kicker: 'PARTNERSHIP PRESENTATION', footerLabel: 'Generated for discussion' },
  'executive-summary': { kicker: 'EXECUTIVE DECISION BRIEF', footerLabel: 'Generated for discussion' },
} as const;
```

Extend `DocumentSection` with:

```ts
| { kind: 'metadata'; rows: Array<[string, string]> }
| { kind: 'metrics'; items: Array<{ label: string; value: string }> }
| { kind: 'total'; label: string; value: string; supportingText?: string }
| { kind: 'agenda'; items: string[] }
| { kind: 'acceptance'; heading: string; lines: string[] }
```

- [ ] **Step 4: Restructure each template with the approved blocks**

Use the existing values to produce:

```ts
{ kind: 'metrics', items: [
  { label: 'Target units', value: data.proposal.units.toLocaleString('en-PH') },
  { label: 'Project estimate', value: money(data.financials.totalProjectCost) },
  { label: 'Estimated savings', value: money(data.financials.totalSavings) },
] }
```

Quotation must add `{ kind: 'total', label: 'Estimated project total', value: money(...) }` and `{ kind: 'acceptance', heading: 'Optional manual acceptance', lines: ['Authorized representative', 'Signature and date'] }`. Invitation agenda must list `Target population and coverage`, `Solution and implementation approach`, and `Commercial assumptions and next steps`. Executive summary must order title, metadata, metrics, opportunity paragraph, solution paragraph, financial table, total, next action, note, signature.

- [ ] **Step 5: Run template tests**

Run: `npm test -- --run documents/templates/templates.test.ts --reporter=dot`

Expected: PASS.

- [ ] **Step 6: Commit semantic model**

```bash
git add documents/design.ts documents/types.ts documents/templates
git commit -m "feat: define executive partnership document system"
```

---

### Task 2: Refined In-App Document Preview

**Files:**
- Modify: `components/DocumentPreview.tsx`
- Test: `components/DocumentPreview.test.tsx`

**Interfaces:**
- Consumes: `DOCUMENT_DESIGN`, `DOCUMENT_PRESENTATION`, and every `DocumentSection` variant from Task 1.
- Produces: a semantic `article` preview with visible brand band, metric strip, refined tables, totals, agenda, acceptance, and footer.

- [ ] **Step 1: Add failing preview tests**

Render proposal and quotation previews and assert:

```ts
expect(screen.getByText('SOFIA TECHNOLOGY')).toBeInTheDocument();
expect(screen.getByLabelText('Key proposal metrics')).toBeInTheDocument();
expect(screen.getByText('Generated for discussion')).toBeInTheDocument();
expect(screen.getByText('Optional manual acceptance')).toBeInTheDocument();
```

- [ ] **Step 2: Run preview tests and verify failure**

Run: `npm test -- --run components/DocumentPreview.test.tsx --reporter=dot`

Expected: FAIL because the current preview has no brand band or semantic metric/acceptance blocks.

- [ ] **Step 3: Implement reusable preview blocks**

Add local components `PreviewHeader`, `PreviewMetrics`, `PreviewTable`, `PreviewTotal`, `PreviewAgenda`, `PreviewAcceptance`, and `PreviewFooter`. Use a deep emerald first band, bright emerald metric strip, pale mint alternating table rows, right-aligned monetary cells, and a footer row. Keep the printable page constrained to `max-w-[794px]`, white, and square-cornered.

- [ ] **Step 4: Verify preview behavior**

Run: `npm test -- --run components/DocumentPreview.test.tsx components/DocumentCenter.test.tsx --reporter=dot`

Expected: PASS.

- [ ] **Step 5: Commit preview**

```bash
git add components/DocumentPreview.tsx components/DocumentPreview.test.tsx
git commit -m "feat: refine executive document preview"
```

---

### Task 3: Branded PDF Renderer

**Files:**
- Modify: `documents/renderers/pdf.tsx`
- Test: `documents/renderers/pdf.test.tsx`

**Interfaces:**
- Consumes: shared semantic sections and `DOCUMENT_DESIGN`.
- Produces: `renderDocumentPdf(type, data): Promise<Blob>` with A4 branded output and deterministic page furniture.

- [ ] **Step 1: Add failing PDF content tests for new blocks**

Extend the existing binary/text test to generate proposal, quotation, invitation, and executive summary PDFs and assert extracted text includes `SOFIA TECHNOLOGY`, `Generated for discussion`, template kicker, metric labels, and template-specific acceptance/agenda content.

- [ ] **Step 2: Run PDF tests and verify failure**

Run: `npm test -- --run documents/renderers/pdf.test.tsx --reporter=dot`

Expected: FAIL on the new branded labels and semantic blocks.

- [ ] **Step 3: Build the first-page header and repeated footer**

Use `@react-pdf/renderer` primitives only. Implement:

```tsx
<View style={styles.brandBand} wrap={false}>
  <Text style={styles.brandName}>SOFIA TECHNOLOGY</Text>
  <Text style={styles.kicker}>{presentation.kicker}</Text>
</View>
```

Use A4 with 42 pt margins, 10 pt Helvetica body, 24 pt first heading, 13 pt H2, deep emerald title band, 8 pt fixed footer, reference at left, `Generated for discussion` center, and `Page N of M` right.

- [ ] **Step 4: Render all semantic blocks with controlled breaks**

Metric strips, totals, signature, acceptance, and individual table rows use `wrap={false}`. Table header uses `fixed`. Numeric columns use right alignment. Alternate table rows use pale mint. Notes use a left emerald rule and pale surface, not a plain gray box.

- [ ] **Step 5: Run PDF tests**

Run: `npm test -- --run documents/renderers/pdf.test.tsx --reporter=dot`

Expected: PASS.

- [ ] **Step 6: Commit PDF renderer**

```bash
git add documents/renderers/pdf.tsx documents/renderers/pdf.test.tsx
git commit -m "feat: render branded proposal PDFs"
```

---

### Task 4: Editable Executive Partnership DOCX Renderer

**Files:**
- Modify: `documents/renderers/docx.ts`
- Test: `documents/renderers/docx.test.ts`

**Interfaces:**
- Consumes: semantic sections, `DOCUMENT_DESIGN`, and `DOCUMENT_PRESENTATION`.
- Produces: `renderDocumentDocx(type, data): Promise<Blob>` with native editable Word styles, A4 geometry, branded header/footer, and fixed tables.

- [ ] **Step 1: Add failing DOCX structure tests**

Inspect the generated OOXML with JSZip and assert:

```ts
expect(documentXml).toContain('SOFIA TECHNOLOGY');
expect(documentXml).toContain('Generated for discussion');
expect(documentXml).toContain('w:tblHeader');
expect(documentXml).toContain('w:shd w:fill="064E3B"');
expect(documentXml).toContain('w:pgSz w:w="11906" w:h="16838"');
expect(documentXml).toContain('Optional manual acceptance');
```

Also assert `styles.xml` defines Arial Normal, Title, Heading 1, and Heading 2 styles with explicit sizes/colors and that table grid widths sum to `10230` DXA.

- [ ] **Step 2: Run DOCX tests and verify failure**

Run: `npm test -- --run documents/renderers/docx.test.ts --reporter=dot`

Expected: FAIL because the current DOCX lacks branded shading, exact styles, repeating rows, and A4 page XML.

- [ ] **Step 3: Implement exact Word styles and A4 geometry**

Configure `DocxDocument.styles` for Arial 10 pt body, 24 pt title, 13 pt H2, and 11 pt H3. Configure A4 `11906 x 16838` DXA, 840 DXA margins, 440 DXA header/footer distances, and 10,230 DXA usable width. Use `Header` and `Footer` parts with Sofia label, reference, discussion label, and current page number.

- [ ] **Step 4: Implement native Word blocks**

Use fixed-width tables for metadata, metric strip, commercial tables, totals, and acceptance. Set every `Table`, `TableCell`, and grid column to matching DXA widths. Set `tableHeader: true`, header fill `064E3B`, white header text, alternating `F0F7F4` rows, 100/140 DXA cell margins, and right-aligned money values. Use Word paragraphs and tables only; do not rasterize text.

- [ ] **Step 5: Run DOCX tests**

Run: `npm test -- --run documents/renderers/docx.test.ts --reporter=dot`

Expected: PASS.

- [ ] **Step 6: Commit DOCX renderer**

```bash
git add documents/renderers/docx.ts documents/renderers/docx.test.ts
git commit -m "feat: render editable branded Word documents"
```

---

### Task 5: Long-Content And Cross-Format Regression Coverage

**Files:**
- Create: `documents/fixtures.ts`
- Create: `documents/renderers/artifacts.test.ts`
- Modify: `documents/renderers/pdf.test.tsx`
- Modify: `documents/renderers/docx.test.ts`
- Modify: `components/DocumentPreview.test.tsx`

**Interfaces:**
- Produces: `createDocumentFixture(overrides?)` and `createLongDocumentFixture()` shared by renderer and preview tests.
- Consumes: public renderer functions and semantic template builders.

- [ ] **Step 1: Add a long-field fixture and failing stress assertions**

The fixture must include a 120-character recipient office, 600-character introduction, 400-character inclusions, 250-character payment note, and 100-character signatory title. Assert all text survives in preview, PDF extraction, and DOCX XML, and assert generated blobs remain non-empty and correctly typed. Add `artifacts.test.ts` with a skipped-by-default artifact test that writes all renderer blobs only when `DOCUMENT_ARTIFACT_DIR` is defined.

- [ ] **Step 2: Run stress tests**

Run: `npm test -- --run components/DocumentPreview.test.tsx documents/renderers --reporter=dot`

Expected: FAIL until all renderers consume the shared fixture and preserve the long fields.

- [ ] **Step 3: Make minimal renderer spacing and wrapping corrections**

Adjust only block spacing, `wrap={false}` boundaries, Word row split controls, and column widths required by the failing fixture. Do not reduce generated body text below 9 pt or remove content.

- [ ] **Step 4: Run renderer and preview tests**

Run: `npm test -- --run components/DocumentPreview.test.tsx documents/renderers --reporter=dot`

Expected: PASS.

- [ ] **Step 5: Commit regression fixtures**

```bash
git add documents/fixtures.ts documents/renderers/artifacts.test.ts documents/renderers components/DocumentPreview.test.tsx
git commit -m "test: cover long branded document content"
```

---

### Task 6: Rendered Artifact QA And Production Verification

**Files:**
- Create: `tmp/pdfs/` outputs during QA; do not commit
- Create: `tmp/docx/` outputs during QA; do not commit
- Modify: renderer files only when visual inspection identifies a defect

**Interfaces:**
- Consumes: final PDF and DOCX blobs for all four document types using representative and long fixtures.
- Produces: visually verified final renderers; no committed binary artifacts.

- [ ] **Step 1: Load the bundled document/PDF runtime paths**

Use `codex_app__load_workspace_dependencies` and record the returned Python, Poppler, and LibreOffice paths for this session. Do not use unverified system binaries.

- [ ] **Step 2: Generate all eight representative artifacts**

Create proposal, quotation, invitation, and executive summary in both PDF and DOCX under `tmp/pdfs` and `tmp/docx`. Generate a second proposal and quotation with `createLongDocumentFixture()` by running:

```powershell
$env:DOCUMENT_ARTIFACT_DIR='tmp'; npm test -- --run documents/renderers/artifacts.test.ts --reporter=dot
```

- [ ] **Step 3: Render every PDF page to PNG**

Run the bundled Poppler equivalent of:

```bash
pdftoppm -png tmp/pdfs/proposal.pdf tmp/pdfs/proposal
```

Repeat for every PDF, then inspect every PNG at 100% zoom.

- [ ] **Step 4: Render every DOCX page to PNG**

Run:

```bash
python <documents-skill>/render_docx.py tmp/docx/proposal.docx --output_dir tmp/docx/proposal-render --emit_pdf
```

Repeat for every DOCX, then inspect every PNG at 100% zoom.

- [ ] **Step 5: Correct and re-render visual defects**

Treat clipping, overlap, blank trailing pages, broken peso glyphs, split totals, orphan headings, table overflow, inconsistent footer placement, and invitation/executive summary overflow beyond one page as failures. After each correction, rerun the affected automated test and render every affected artifact again.

- [ ] **Step 6: Run final repository verification**

Run:

```bash
npm test -- --reporter=dot
npm run build
npm audit --audit-level=low
git diff --check
```

Expected: all tests pass, build succeeds, zero audit vulnerabilities, and no diff errors. The existing lazy PDF/proposal chunk-size warning may remain if initial application JavaScript does not regress.

- [ ] **Step 7: Verify browser flow locally**

Open `/proposal?location=10`, open Generate Documents, inspect all four preview tabs, enter long editable fields, and verify PDF and Word export buttons produce files. Confirm no runtime CDN requests or live-data errors.

- [ ] **Step 8: Commit final visual corrections**

```bash
git add documents components
git commit -m "fix: polish generated document layouts"
```
