# Proposal Workflow Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the live LGU proposal workflow reliable, shareable, accessible, and capable of exporting a complete local document package.

**Architecture:** Keep authoritative proposal state in `ProposalSection`, extract URL parsing into a pure scenario module, and reuse existing calculator and renderer contracts. Render the document center through `document.body`, then layer presets, retrieval metadata, validation accessibility, and ZIP packaging onto its existing local-only workflow.

**Tech Stack:** React 19, TypeScript, React Router, Tailwind CSS, Vitest, Testing Library, JSZip, existing PDF and DOCX renderers

## Global Constraints

- Continue using live location and demographic data with no fallback dataset.
- Do not persist proposals, form fields, or generated documents.
- Do not add a new UI framework or dependency.
- Reuse existing PDF, Word, Modal, routing, and styling patterns.
- Keep all changes local; do not push or deploy without explicit user permission.

---

### Task 1: Normalize Calculator Units And Scenario State

**Files:**
- Create: `features/proposal/scenario.ts`
- Create: `features/proposal/scenario.test.ts`
- Modify: `features/proposal/calculator.ts`
- Modify: `features/proposal/calculator.test.ts`
- Modify: `features/proposal/ProjectCalculator.tsx`
- Modify: `features/proposal/ProjectCalculator.test.tsx`

**Interfaces:**
- Produces: `normalizeUnits(value, minimum, maximum, step = 100): number`.
- Produces: `parseProposalScenario(searchParams): ParsedProposalScenario` and `writeProposalScenario(searchParams, scenario): URLSearchParams`.
- `ParsedProposalScenario` contains optional `planType`, `units`, and `priceOverride`; malformed values become `null`.

- [ ] **Step 1: Write failing normalization tests**

Add calculator tests that require the default 30% count to align to 100 and clamp correctly:

```ts
expect(getDefaultUnits('individual', 217_676)).toBe(65_300);
expect(normalizeUnits(65_303, 1_000, 217_676)).toBe(65_300);
expect(normalizeUnits(999_999, 1_000, 217_676)).toBe(217_600);
```

- [ ] **Step 2: Run the calculator tests and verify RED**

Run: `npm test -- features/proposal/calculator.test.ts`

Expected: FAIL because `normalizeUnits` is missing and the current default is `65_303`.

- [ ] **Step 3: Implement shared unit normalization**

Add this public helper and use it in `getDefaultUnits`:

```ts
export function normalizeUnits(value: number, minimum: number, maximum: number, step = 100) {
    const boundedMaximum = Math.max(minimum, Math.floor(maximum / step) * step);
    const rounded = Math.round(value / step) * step;
    return Math.min(Math.max(rounded, minimum), boundedMaximum);
}
```

Use the same helper for typed and preset values in `ProjectCalculator`.

- [ ] **Step 4: Write failing scenario parser tests**

Cover valid round-tripping and invalid values:

```ts
const parsed = parseProposalScenario(new URLSearchParams('location=10&plan=family&units=6000&price=3250'));
expect(parsed).toEqual({ planType: 'family', units: 6000, priceOverride: 3250 });
expect(parseProposalScenario(new URLSearchParams('plan=other&units=-2&price=nope')))
    .toEqual({ planType: null, units: null, priceOverride: null });
```

- [ ] **Step 5: Run scenario tests and verify RED**

Run: `npm test -- features/proposal/scenario.test.ts`

Expected: FAIL because `scenario.ts` does not exist.

- [ ] **Step 6: Implement the scenario module**

Use strict integer parsing, preserve unrelated query parameters, omit a null price, and serialize these exact keys: `plan`, `units`, and `price`.

- [ ] **Step 7: Run focused tests and verify GREEN**

Run: `npm test -- features/proposal/calculator.test.ts features/proposal/ProjectCalculator.test.tsx features/proposal/scenario.test.ts`

Expected: PASS.

### Task 2: Restore And Share Complete Proposal Scenarios

**Files:**
- Modify: `views/ProposalSection.tsx`
- Modify: `views/ProposalSection.test.tsx`
- Modify: `components/Layout.tsx`
- Modify: `components/Navigation.tsx`
- Modify: `features/proposal/ProjectCalculator.tsx`
- Modify: `features/proposal/ProposalOutcome.tsx`

**Interfaces:**
- Consumes: scenario parser and serializer from Task 1.
- Produces: URL state synchronized with `replace: true` after live demographic bounds exist.

- [ ] **Step 1: Write failing proposal restoration tests**

Render `/proposal?location=2&plan=family&units=1800&price=3250` and assert:

```ts
expect(await screen.findByRole('button', { name: 'Family Care Bundle' })).toHaveAttribute('aria-pressed', 'true');
expect(screen.getByRole('spinbutton', { name: 'Household count' })).toHaveValue(1_800);
expect(screen.getByRole('slider', { name: 'Family bundle price' })).toHaveValue('3250');
```

Add a change test asserting the URL contains normalized `plan`, `units`, and `price` without adding history entries.

- [ ] **Step 2: Run proposal tests and verify RED**

Run: `npm test -- views/ProposalSection.test.tsx`

Expected: FAIL because only `location` is restored.

- [ ] **Step 3: Wire scenario restoration and synchronization**

Parse scenario parameters once from `searchParams`. After demographics load, apply a valid explicit plan, normalized units, and a price within that plan's allowed range. Use one synchronization effect to update the URL with `setSearchParams(next, { replace: true })` when calculator state changes.

Add `aria-pressed` to both plan buttons and preserve location-only link behavior.

- [ ] **Step 4: Write failing navigation-clearance tests**

Assert the shell, calculator, and outcome expose shared safe-area classes:

```ts
expect(screen.getByRole('main')).toHaveClass('pb-[calc(8rem+env(safe-area-inset-bottom))]');
expect(screen.getByRole('region', { name: 'Project Calculator' })).toHaveClass('scroll-mb-36');
expect(screen.getByRole('region', { name: 'Proposal Ready' })).toHaveClass('scroll-mb-36');
```

- [ ] **Step 5: Implement footer-safe spacing**

Use a shared 8rem footer clearance plus safe-area inset in `Layout`. Add `scroll-mb-36` to calculator and outcome sections. Keep navigation routes and labels unchanged.

- [ ] **Step 6: Run focused tests and verify GREEN**

Run: `npm test -- views/ProposalSection.test.tsx features/proposal/ProjectCalculator.test.tsx features/proposal/ProposalOutcome.test.tsx App.test.tsx`

Expected: PASS.

### Task 3: Fix Document Center Viewport And Keyboard Behavior

**Files:**
- Modify: `components/DocumentCenter.tsx`
- Modify: `components/DocumentCenter.test.tsx`

**Interfaces:**
- Produces: a portal-rendered dialog with body lock, focus trap, Escape handling, and focus restoration.

- [ ] **Step 1: Write failing dialog-behavior tests**

Test portal placement and focus lifecycle:

```ts
const trigger = document.createElement('button');
document.body.append(trigger);
trigger.focus();
render(<DocumentCenter isOpen snapshot={snapshot} onClose={onClose} />);
expect(screen.getByRole('dialog').parentElement).toBe(document.body);
expect(screen.getByRole('button', { name: 'Close document center' })).toHaveFocus();
expect(document.body).toHaveStyle({ overflow: 'hidden' });
fireEvent.keyDown(document, { key: 'Escape' });
expect(onClose).toHaveBeenCalledOnce();
```

Rerender closed and assert body overflow and trigger focus are restored. Add Tab and Shift+Tab wrapping assertions.

- [ ] **Step 2: Run document-center tests and verify RED**

Run: `npm test -- components/DocumentCenter.test.tsx`

Expected: FAIL because the current dialog is not portaled and does not manage focus.

- [ ] **Step 3: Implement the portal and focus lifecycle**

Add `mounted`, `panelRef`, and `closeButtonRef`. Mirror the proven focusable selector and cleanup behavior in `components/Modal.tsx`. Render with:

```tsx
return createPortal(documentCenterContent, document.body);
```

Keep the existing dirty-state confirmation. When confirmation is visible, Escape closes confirmation first rather than discarding the full document center.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run: `npm test -- components/DocumentCenter.test.tsx components/Modal.test.tsx`

Expected: PASS.

### Task 4: Add Live Retrieval Metadata And Chart Summaries

**Files:**
- Modify: `hooks/useLocationDemographics.ts`
- Modify: `hooks/useLocationDemographics.test.tsx`
- Modify: `features/proposal/types.ts`
- Modify: `documents/types.ts`
- Modify: `documents/documentData.ts`
- Modify: `documents/documentData.test.ts`
- Modify: `components/DocumentPreview.tsx`
- Modify: `components/DocumentPreview.test.tsx`
- Modify: `views/ProposalSection.tsx`
- Modify: `views/ProposalSection.test.tsx`

**Interfaces:**
- Produces: `retrievedAt: string | null` from `useLocationDemographics`.
- Adds: `dataRetrievedAt: string` to `ProposalSnapshot` and `ProposalDocumentData`.

- [ ] **Step 1: Write failing hook timestamp tests**

After a successful fetch, assert `retrievedAt` is an ISO timestamp. Change location or reject a request and assert it clears to `null`.

- [ ] **Step 2: Run hook tests and verify RED**

Run: `npm test -- hooks/useLocationDemographics.test.tsx`

Expected: FAIL because the hook does not expose `retrievedAt`.

- [ ] **Step 3: Implement retrieval timestamp propagation**

Set `retrievedAt` only in the active request's success branch. Pass it through proposal snapshots and document data. Display `Retrieved <localized date and time>` near the dataset source and in document preview metadata.

- [ ] **Step 4: Write failing chart-summary tests**

Using mocked demographics, assert named summaries exist:

```ts
expect(screen.getByText(/Age distribution summary:/)).toHaveClass('sr-only');
expect(screen.getByText(/Gender summary: 5,200 female and 4,800 male/)).toBeInTheDocument();
```

- [ ] **Step 5: Implement chart summaries**

Derive summaries from existing memoized chart data. Add one `sr-only` paragraph per chart and reference it with `aria-describedby` on the chart container. Do not create a second demographic calculation path.

- [ ] **Step 6: Run focused tests and verify GREEN**

Run: `npm test -- hooks/useLocationDemographics.test.tsx documents/documentData.test.ts components/DocumentPreview.test.tsx views/ProposalSection.test.tsx`

Expected: PASS.

### Task 5: Add Presets And Accessible Validation

**Files:**
- Modify: `documents/documentData.ts`
- Modify: `documents/documentData.test.ts`
- Modify: `components/DocumentCenter.tsx`
- Modify: `components/DocumentCenter.test.tsx`

**Interfaces:**
- Produces: `createInitialDocumentFields(defaults?: Partial<DocumentFields>): DocumentFields`.
- Produces: recipient-office preset buttons that only change `recipientOffice`.

- [ ] **Step 1: Write failing initial-field and preset tests**

Require explicit defaults to produce a fresh complete field object:

```ts
expect(createInitialDocumentFields({
  signatoryName: 'Sofia Technology',
  signatoryTitle: 'Authorized Representative',
})).toMatchObject({
  signatoryName: 'Sofia Technology',
  signatoryTitle: 'Authorized Representative',
  recipientName: '',
});
```

Click `Office of the Mayor` and assert only Recipient office changes; Recipient name remains empty.

- [ ] **Step 2: Run tests and verify RED**

Run: `npm test -- documents/documentData.test.ts components/DocumentCenter.test.tsx`

Expected: FAIL because initial-field and preset behavior does not exist.

- [ ] **Step 3: Implement initial values and office presets**

Read `VITE_DOCUMENT_SIGNATORY_NAME` and `VITE_DOCUMENT_SIGNATORY_TITLE` in the component and merge them into a fresh field object each time the dialog opens. Add four compact preset buttons that update only `recipientOffice`.

- [ ] **Step 4: Write failing accessible-validation tests**

Attempt export with missing required fields and assert the first invalid field receives focus, has `aria-invalid="true"`, and points through `aria-describedby` to its message. Assert the message container has `role="alert"`.

- [ ] **Step 5: Implement accessible validation**

Give every field a stable ID based on its `DocumentFields` key. Map errors by field, render field-specific messages, and focus the first invalid input from a ref map when an export is attempted.

- [ ] **Step 6: Run focused tests and verify GREEN**

Run: `npm test -- documents/documentData.test.ts components/DocumentCenter.test.tsx`

Expected: PASS.

### Task 6: Export The Complete Document Package

**Files:**
- Create: `documents/package.ts`
- Create: `documents/package.test.ts`
- Modify: `documents/documentData.ts`
- Modify: `documents/documentData.test.ts`
- Modify: `components/DocumentCenter.tsx`
- Modify: `components/DocumentCenter.test.tsx`

**Interfaces:**
- Produces: `renderDocumentPackage(data, renderPdf, renderDocx): Promise<Blob>`.
- Produces: `validateDocumentPackage(data): DocumentValidationError[]`.

- [ ] **Step 1: Write failing package validation tests**

Require the union of validation errors across all four document types with no duplicate field messages.

- [ ] **Step 2: Run document-data tests and verify RED**

Run: `npm test -- documents/documentData.test.ts`

Expected: FAIL because `validateDocumentPackage` is missing.

- [ ] **Step 3: Implement package validation**

Call `validateDocumentData` for each `DocumentType`, flatten results, and de-duplicate by `field` and `message`.

- [ ] **Step 4: Write failing ZIP package tests**

Mock both renderers, call `renderDocumentPackage`, load the blob with JSZip, and assert eight filenames exist. Add a renderer rejection test asserting the promise rejects without producing a blob.

- [ ] **Step 5: Run package tests and verify RED**

Run: `npm test -- documents/package.test.ts`

Expected: FAIL because `documents/package.ts` does not exist.

- [ ] **Step 6: Implement all-or-nothing ZIP rendering**

Use the four `DocumentType` values and both formats. Await all renderers before creating the final ZIP blob. Use `createDocumentFileName` for entries and name the ZIP `SofiaTech_CompletePackage_<LOCATION>_<DATE>_<REFERENCE>.zip`.

- [ ] **Step 7: Add the package action to Document Center**

Render an `Export Complete Package` button below individual exports. Disable it when package validation fails or any export is active. Reuse the local download helper and show `Generating package...` while running.

- [ ] **Step 8: Run focused tests and verify GREEN**

Run: `npm test -- documents/package.test.ts documents/documentData.test.ts components/DocumentCenter.test.tsx`

Expected: PASS.

### Task 7: Full Local Verification

**Files:**
- Modify only when verification exposes a defect in files listed above.

**Interfaces:**
- Consumes: the locally running Vite application.
- Produces: verified desktop and mobile proposal and document workflows.

- [ ] **Step 1: Run all automated checks**

Run: `npm test`

Expected: all tests pass.

Run: `npm run build`

Expected: production build succeeds.

Run: `git diff --check`

Expected: no whitespace errors.

- [ ] **Step 2: Verify the desktop scenario flow**

Open `/proposal?location=10&plan=individual&units=65300`. Confirm the number input and slider both show `65,300`, change a preset, reload the copied URL, and verify the same scenario returns.

- [ ] **Step 3: Verify the document center from a scrolled page**

Scroll to Proposal Ready, open Generate Documents, and confirm the heading is inside the viewport. Verify initial focus, Tab containment, Escape behavior, body scroll lock, recipient preset behavior, and validation focus.

- [ ] **Step 4: Verify complete package generation**

Complete required fields, generate the ZIP, and inspect that it contains eight non-empty files with the expected PDF and DOCX extensions.

- [ ] **Step 5: Verify responsive behavior**

At 390x844 and a desktop viewport, confirm there is no horizontal overflow, footer-safe spacing keeps actions reachable, both document panes scroll internally, and no controls overlap.

- [ ] **Step 6: Check runtime errors**

Confirm there is no Vite error overlay and no new browser console errors during the complete flow.
