# Project Calculator Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stabilize live calculator interaction and add precise, accessible proposal controls without changing the surrounding proposal-page design.

**Architecture:** Extract calculator rendering into a focused React component while retaining proposal state in `ProposalSection`. Keep calculator and outcome containers mounted across pricing thresholds so slider updates do not change document height abruptly.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Vitest, Testing Library

## Global Constraints

- Continue using the live location and demographics source with no fallback data.
- Preserve existing proposal calculation formulas and pricing tiers.
- Keep changes local; do not push or deploy without explicit user permission.
- Do not add dependencies.

---

### Task 1: Accessible Project Calculator

**Files:**
- Create: `features/proposal/ProjectCalculator.tsx`
- Create: `features/proposal/ProjectCalculator.test.tsx`
- Modify: `views/ProposalSection.tsx`

**Interfaces:**
- Consumes: `PlanType`, `ProposalCalculationResult`, population totals, current units, price override, and setter callbacks.
- Produces: `ProjectCalculator`, a controlled component that emits validated unit and price changes.

- [ ] **Step 1: Write failing calculator interaction tests**

Test that the component exposes named sliders, applies coverage presets, clamps typed unit counts, and keeps the pricing status region present in custom-quotation mode.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- features/proposal/ProjectCalculator.test.tsx`

Expected: FAIL because `ProjectCalculator` does not exist.

- [ ] **Step 3: Implement the controlled calculator component**

Add labeled range and number controls, coverage presets, stable tier messaging, stable totals, and the existing hardware calculation disclosure. Use fixed/minimum dimensions for dynamic text regions and clamp typed values through a small local helper.

- [ ] **Step 4: Replace the inline calculator markup**

Render `ProjectCalculator` from `ProposalSection` using the existing state and calculation result. Remove only the superseded calculator markup and preserve the surrounding plan selector and page sections.

- [ ] **Step 5: Run focused tests and verify GREEN**

Run: `npm test -- features/proposal/ProjectCalculator.test.tsx views/ProposalSection.test.tsx`

Expected: PASS.

### Task 2: Stable Proposal Outcome

**Files:**
- Modify: `features/proposal/ProposalOutcome.tsx`
- Modify: `features/proposal/ProposalOutcome.test.tsx`
- Modify: `views/ProposalSection.tsx`

**Interfaces:**
- Consumes: optional complete `ProposalSnapshot` plus custom-quotation context containing location, plan, units, and threshold.
- Produces: an always-mounted decision package for a selected location, with priced document actions or a custom-quotation presentation action.

- [ ] **Step 1: Write a failing custom-quotation outcome test**

Render the outcome without a complete snapshot but with custom-quotation context. Assert that the decision package, selected volume, explanation, and request action remain visible while document generation is absent.

- [ ] **Step 2: Run the outcome test and verify RED**

Run: `npm test -- features/proposal/ProposalOutcome.test.tsx`

Expected: FAIL because the current component returns `null`.

- [ ] **Step 3: Implement the stable custom-quotation state**

Extend the props with a small discriminated context and render the same outer section in both modes. Preserve existing priced proposal actions and clipboard behavior.

- [ ] **Step 4: Wire custom-quotation context from the page**

Pass selected location, plan type, units, and threshold from `ProposalSection` while continuing to pass the complete snapshot when available.

- [ ] **Step 5: Run focused tests and verify GREEN**

Run: `npm test -- features/proposal/ProposalOutcome.test.tsx views/ProposalSection.test.tsx`

Expected: PASS.

### Task 3: Local Interaction Verification

**Files:**
- Modify only if verification exposes a defect in the files above.

**Interfaces:**
- Consumes: the locally running Vite application.
- Produces: evidence that the page remains usable at desktop and mobile widths.

- [ ] **Step 1: Run all automated checks**

Run: `npm test`

Expected: all tests pass.

Run: `npm run build`

Expected: production build succeeds.

- [ ] **Step 2: Verify the individual pricing threshold locally**

At `/proposal?location=10`, focus the beneficiary slider and move across 50,000. Confirm the slider stays focused, the result region remains mounted, and scroll position remains stable.

- [ ] **Step 3: Verify the family pricing threshold locally**

Switch to the family plan and move across 5,000 households. Confirm the same focus and scroll stability.

- [ ] **Step 4: Verify responsive layout and browser errors**

Check desktop and mobile widths for overflow, overlapping controls, and error overlays. Confirm direct entry and preset buttons remain usable.
