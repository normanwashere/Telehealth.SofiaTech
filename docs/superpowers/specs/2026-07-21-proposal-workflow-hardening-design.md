# Proposal Workflow Hardening Design

## Goal

Make the live LGU proposal workflow reliable from location selection through document export, while keeping all calculator and document activity local to the browser and preserving the existing visual identity.

## Scope

This design covers eight audit recommendations:

1. Fix the document generator's viewport positioning and keyboard behavior.
2. Keep calculator count and slider values identical.
3. Prevent the fixed navigation from covering proposal controls.
4. Make copied proposal links restore the complete calculator scenario.
5. Export a complete local document package.
6. Add useful LGU recipient and Sofia signatory presets.
7. Display live-data provenance and retrieval time.
8. Improve chart summaries and document-form error accessibility.

Saving proposals or generated documents to a database remains out of scope.

## Delivery Structure

### Stage 1: Proposal Reliability

Stage 1 fixes the document dialog, calculator normalization, navigation overlap, and scenario URL state. These changes are independently useful and must be verified before document productivity features are added.

### Stage 2: Document Productivity And Accessibility

Stage 2 adds package export, form presets, retrieval metadata, chart summaries, and accessible validation behavior. It builds on the stable proposal snapshot produced by Stage 1.

## Document Center Architecture

`DocumentCenter` will render with `createPortal(..., document.body)`. It will not be positioned inside the animated route container, which currently creates a containing block for `position: fixed` and moves the dialog above the viewport when the proposal page is scrolled.

When open, the document center will:

- lock body scrolling and restore the previous overflow value when closed;
- focus its close button initially;
- trap Tab and Shift+Tab inside enabled dialog controls;
- close on Escape unless the discard-confirmation view is active;
- restore focus to the element that opened it;
- remain above the persistent navigation at every scroll position;
- use viewport-bounded height and internal scrolling for the form and preview panes.

The discard-confirmation state will remain inside the portal and retain its existing explicit confirmation behavior.

## Calculator Normalization

Coverage remains adjustable in increments of 100. `getDefaultUnits` will return a value aligned to that increment after applying the 30% default coverage rate and the minimum plan volume. Presets and typed values will use the same normalization helper so the number input, range control, calculations, proposal snapshot, and generated documents always contain one identical unit count.

Typed values will continue to clamp to the selected location's minimum and maximum. Explicit user values restored from a URL will also be normalized and clamped after live demographics load.

## Navigation Safety

The application shell will expose one shared navigation-clearance value that accounts for the fixed footer and `env(safe-area-inset-bottom)`. Main content will retain bottom clearance, while the calculator and proposal outcome will receive matching scroll margins so browser focus and programmatic scrolling do not place controls underneath the footer.

The document center portal will cover the navigation while open. Navigation content and routes remain unchanged.

## Shareable Scenario URLs

The proposal URL will support these query parameters:

- `location`: positive live location ID;
- `plan`: `individual` or `family`;
- `units`: positive integer normalized to the calculator increment and clamped to the live location range;
- `price`: optional positive integer within the selected plan's negotiated-price range.

A focused `features/proposal/scenario.ts` module will parse and serialize this state. Parsing will reject unknown or malformed values rather than silently coercing them. Location restoration occurs first. Plan, units, and price apply only after the live demographic record establishes valid bounds.

Calculator changes will update the current URL with `replace: true` so slider movement does not create hundreds of browser-history entries. `Copy Proposal Link` can continue copying `window.location.href`, because the URL will already contain the complete scenario.

Changing to a different location without explicit scenario parameters resets to that location's default individual plan. Existing links containing only `location` remain valid.

## Complete Package Export

The document center will add an `Export Complete Package` action. It will generate these eight files entirely in the browser:

- Proposal PDF and Word;
- Quotation PDF and Word;
- Invitation PDF and Word;
- Executive Summary PDF and Word.

The existing PDF and Word renderers remain the source of truth. A new `documents/package.ts` module will call them for each template, add the resulting blobs to JSZip, and return one ZIP blob with the same location, date, and reference naming conventions used by individual files.

Package export is enabled only when every template's required fields is valid. The UI will show the combined validation requirements before generation and an explicit generation error if any renderer fails. A failure will not download a partial package.

Individual PDF and Word export remains available for the selected template.

## Form Presets

Recipient presets will fill the recipient office, not invent a person's name. Available roles will be:

- Office of the Mayor;
- Office of the Governor;
- City or Municipal Health Office;
- Local Budget Office.

The user must still enter the recipient person's name when required. Sofia signatory name and title will initialize from `VITE_DOCUMENT_SIGNATORY_NAME` and `VITE_DOCUMENT_SIGNATORY_TITLE`, falling back to empty values when those variables are absent. Values remain session-only and editable.

## Live-Data Provenance

`useLocationDemographics` will expose `retrievedAt`, set only after a successful live fetch and cleared when the location changes or loading fails. `ProposalSnapshot` and `ProposalDocumentData` will carry this ISO timestamp.

The proposal page and generated document preview will display:

- the existing dataset label;
- the selected live location;
- a human-readable `Retrieved` timestamp.

This timestamp describes when the application fetched the record, not when the source dataset itself was published.

## Accessibility

### Document Form

Each input will have a stable ID. Invalid inputs will use `aria-invalid="true"` and `aria-describedby` pointing to the corresponding message. Validation messages will be announced through an alert region. Attempting an invalid export will focus the first invalid input rather than silently doing nothing.

The portal, focus trap, Escape handling, focus restoration, and body scroll lock will match the established behavior in `components/Modal.tsx`.

### Demographic Charts

Each chart group will receive a concise textual summary derived from the same live demographic data. Summaries will identify the total population and the largest age, generation, or sex segment. They will be available to assistive technology without duplicating the visual chart labels for sighted users.

## Error Handling

- Invalid scenario parameters are removed or replaced with normalized valid values after live bounds are known.
- Live data errors continue to show the existing retry state and do not use fallback records.
- Individual export errors remain scoped to the selected format.
- Package generation reports one package-level error and does not download partial output.
- Portal cleanup always restores body scrolling and previous focus, including component unmounts.

## Testing

Automated coverage will include:

- default and typed unit normalization;
- scenario parsing, serialization, restoration, and invalid-value handling;
- document center portal placement, focus trap, Escape close, focus restoration, and body lock;
- fixed-navigation clearance classes and proposal scroll margins;
- recipient presets and environment-backed signatory defaults;
- package contents, filenames, all-or-nothing failure behavior, and download action;
- retrieval timestamps in hooks, snapshots, previews, and document data;
- field error associations and first-invalid-field focus;
- chart-summary content derived from demographic records.

Final verification will run the full Vitest suite, production build, and local browser checks at desktop and mobile viewport sizes. Browser checks will open the document center from the scrolled proposal outcome and verify that its heading and controls remain inside the viewport.

## Constraints

- Continue using live location and demographic data with no fallback dataset.
- Do not persist proposals, form fields, or generated documents.
- Do not add a new UI framework.
- Reuse existing PDF, Word, Modal, routing, and styling patterns.
- Do not push or deploy without explicit user permission.
