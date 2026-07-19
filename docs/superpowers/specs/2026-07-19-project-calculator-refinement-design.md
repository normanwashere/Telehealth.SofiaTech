# Project Calculator Refinement Design

## Goal

Make the proposal calculator remain visually and interactively stable while its controls change, then improve precision, accessibility, and pricing clarity without redesigning the rest of the proposal page.

## Observed Problem

The beneficiary slider updates state in the page-level `ProposalSection`, so every movement rerenders the full proposal view and its charts. Crossing below a supported volume tier also disables the price control and removes the complete `ProposalOutcome` section because the snapshot becomes `null`. The resulting document-height change can trigger browser scroll anchoring and makes the page appear to lose focus or warp during interaction.

## Approved Approach

Create a focused `ProjectCalculator` component that receives the current plan, population, calculation, and update callbacks. Keep its layout dimensions stable between tiered and custom-quotation states. Continue updating calculations live, but avoid mounting or unmounting large calculator regions during a drag.

The parent will keep authoritative proposal state because the same values feed document generation. Existing charts and location data remain unchanged.

## Calculator Interaction

- Give both range inputs explicit accessible names and stable IDs.
- Add a numeric beneficiary/household input for precise entry.
- Clamp typed values to the current location's valid range on blur or Enter.
- Add coverage preset buttons for 10%, 30%, 50%, and 100% of the eligible population or household count.
- Show the valid minimum and maximum beside the coverage control.
- Show the active tier or custom-quotation threshold without removing the status region.
- Keep the price slider mounted. In custom-quotation mode it remains unavailable, but the neighboring layout does not collapse.
- Remove continuously pulsing financial text so changing values remain readable.

## Stable Outcome

`ProposalOutcome` will always render its outer section when location data exists. When pricing requires a custom quotation, it will show a stable custom-quotation state with the selected coverage and a presentation/contact action. Document generation remains unavailable until a priced tier or explicit override produces a complete proposal snapshot.

This preserves page height and gives users an understandable next step instead of making the decision package disappear.

## Component Boundaries

- `features/proposal/ProjectCalculator.tsx`: calculator controls, presets, tier status, and totals.
- `features/proposal/ProjectCalculator.test.tsx`: slider, numeric entry, clamping, presets, and accessible control tests.
- `features/proposal/ProposalOutcome.tsx`: priced and custom-quotation decision states.
- `features/proposal/ProposalOutcome.test.tsx`: stable custom-quotation rendering and existing priced actions.
- `views/ProposalSection.tsx`: state ownership and wiring only; existing location and chart behavior remains intact.

## Verification

- Run focused calculator and outcome tests.
- Run the complete Vitest suite and production build.
- Verify locally at desktop and mobile widths.
- Confirm slider focus remains on the active control and the scroll position does not jump across the individual 50,000 and family 5,000 thresholds.
- Do not push or deploy without explicit user permission.
