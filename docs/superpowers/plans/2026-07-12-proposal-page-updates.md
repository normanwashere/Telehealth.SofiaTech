# Proposal And Page Updates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the pitch into an actionable, accessible proposal journey with transparent calculations and production-built styling/icons.

**Architecture:** Extract calculator rules into tested pure functions, present a shareable outcome after live data resolves, and preserve the current section design while fixing focus, modal, navigation, motion, and fixed-footer behavior. Move runtime CSS/icons into the Vite build and lazy-load route views.

**Tech Stack:** React, TypeScript, React Router, Framer Motion, Recharts, Tailwind CSS 3.4.19, PostCSS 8.5.17, Autoprefixer 10.5.2, Phosphor React 2.1.10, Vitest and Testing Library.

## Global Constraints

- Preserve the existing visual identity and seven routes.
- Label calculations as estimates and expose every assumption used.
- Do not imply partner endorsement, operational readiness, saved proposals, or official issuance.
- Meet keyboard, reduced-motion, mobile reflow, and meaningful accessible-name requirements.
- Do not add authentication, CRM submission, saved drafts, or new backend services.

---

## File Structure

- Create `features/proposal/calculator.ts`, `features/proposal/calculator.test.ts`, `features/proposal/ProposalOutcome.tsx`, and `features/proposal/AssumptionsDisclosure.tsx`.
- Create `components/JourneyActions.tsx` and `styles/index.css`.
- Modify `views/ProposalSection.tsx`, narrative view files, `components/Navigation.tsx`, `components/Modal.tsx`, `components/Layout.tsx`, `App.tsx`, `index.html`, `index.tsx`, `package.json`, and `README.md`.
- Create `tailwind.config.js` and `postcss.config.js`.

### Task 1: Extract And Test Proposal Calculations

**Files:**
- Create: `features/proposal/calculator.ts`
- Test: `features/proposal/calculator.test.ts`
- Modify: `views/ProposalSection.tsx`

**Interfaces:**
- Produces: `calculateProposal(input: ProposalCalculationInput): ProposalCalculationResult`.
- Produces: exported `PROPOSAL_ASSUMPTIONS` with visits, consult, transport, wage, data, household-size, and hardware-ratio values.

- [ ] Write table-driven failing tests for individual/family tiers, custom-quote thresholds, 30% defaults, hardware rounding, traditional value, and savings.
- [ ] Implement pure typed functions without React state or formatting.
- [ ] Replace inline arithmetic in `ProposalSection` with the result object.
- [ ] Run `npm test -- features/proposal/calculator.test.ts`; expect all cases to pass.
- [ ] Commit as `refactor: centralize proposal calculations`.

### Task 2: Outcome, Assumptions, And Shareable Controls

**Files:**
- Create: `features/proposal/ProposalOutcome.tsx`
- Create: `features/proposal/AssumptionsDisclosure.tsx`
- Modify: `views/ProposalSection.tsx`
- Test: `features/proposal/ProposalOutcome.test.tsx`

**Interfaces:**
- Consumes: selected location, calculation input/result, and dataset label.
- Produces: `ProposalSnapshot` for document generation in the next plan.

- [ ] Define `ProposalSnapshot` with location ID/hierarchy, mode, units, price, hardware, costs, savings, assumptions, and generated timestamp.
- [ ] Test that the outcome is hidden for missing location/custom quote and shown for a complete calculation.
- [ ] Implement summary cards, a semantic assumptions disclosure, `Copy proposal link`, and `Request presentation` using configured `VITE_PRESENTATION_CONTACT_URL`.
- [ ] Encode `location`, `plan`, `units`, and `price` query parameters; omit defaults and reject invalid values during restoration.
- [ ] Test clipboard success/failure messaging and query restoration.
- [ ] Run focused tests and commit as `feat: add transparent proposal outcome`.

### Task 3: Accessible Navigation, Controls, And Modals

**Files:**
- Modify: `components/Navigation.tsx`
- Modify: `components/Modal.tsx`
- Modify: `views/ProposalSection.tsx`
- Test: `components/Modal.test.tsx`
- Test: `components/Navigation.test.tsx`

**Interfaces:**
- Produces: keyboard-safe persistent navigation and WAI-ARIA dialog behavior.

- [ ] Test active `aria-current="page"`, visible focus classes, icon `aria-hidden`, associated labels, Escape close, initial close-button focus, Tab containment, and trigger-focus restoration.
- [ ] Replace interactive selector header `<div>` with a named `<button aria-expanded aria-controls>`.
- [ ] Add stable IDs/`htmlFor` to all selects and sliders and value text via `aria-describedby`.
- [ ] Add `role="dialog"`, `aria-modal="true"`, labelled title, focus cycling, body-scroll lock, and restoration to `Modal`.
- [ ] Run accessibility-focused tests and commit as `fix: improve keyboard and dialog accessibility`.

### Task 4: Build-Time Tailwind And React Icons

**Files:**
- Modify: `package.json`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `styles/index.css`
- Modify: `index.html`
- Modify: `index.tsx`
- Modify: all TSX files containing `ph-` icon classes.

**Interfaces:**
- Produces: no runtime Tailwind or icon-font CDN dependency.

- [ ] Install exact packages: `tailwindcss@3.4.19`, `postcss@8.5.17`, `autoprefixer@10.5.2`, and `@phosphor-icons/react@2.1.10`.
- [ ] Move the existing inline CSS into `styles/index.css` below Tailwind directives and configure content paths for root, `components`, `views`, and `features`.
- [ ] Remove both CDN scripts and inline style block from `index.html`; import the CSS from `index.tsx`.
- [ ] Replace icon-font `<i>` elements with the closest Phosphor React icons, marking decorative icons `aria-hidden`.
- [ ] Run `rg -n "cdn.tailwindcss|unpkg.com/phosphor|className=\"ph-|className=\{.*ph-" .`; expect no source matches.
- [ ] Run tests/build and commit as `build: bundle styles and icons locally`.

### Task 5: Route Splitting, Motion, And Responsive Footer

**Files:**
- Modify: `App.tsx`
- Modify: `components/Layout.tsx`
- Modify: `components/Navigation.tsx`
- Modify: `styles/index.css`
- Test: `components/Layout.test.tsx`

**Interfaces:**
- Produces: lazy route chunks, reduced-motion behavior, and unobscured mobile/desktop content.

- [ ] Test Suspense loading, reduced-motion variants, and content bottom padding equal to footer height.
- [ ] Convert route imports to `React.lazy` and wrap routes with a stable full-page Suspense fallback.
- [ ] Use Framer Motion `useReducedMotion` to remove translate/scale transitions when requested.
- [ ] Define a shared CSS custom property for footer height and apply it to main padding/scroll margin; verify cards and actions remain above the footer at 390x844 and 1280x720.
- [ ] Build and confirm route chunks are emitted separately and initial JS is below the previous 1.16 MB baseline.
- [ ] Commit as `perf: split routes and stabilize responsive layout`.

### Task 6: Trust Copy, Journey Actions, And Documentation

**Files:**
- Create: `components/JourneyActions.tsx`
- Modify: `views/VisionSection.tsx`, `views/GapSection.tsx`, `views/SolutionSection.tsx`, `views/WinSection.tsx`, `views/ProposalSection.tsx`
- Modify: `README.md`
- Test: `components/JourneyActions.test.tsx`

**Interfaces:**
- Produces: explicit next-step links and factual dataset/product-status language.

- [ ] Test each journey action destination and accessible name.
- [ ] Add next actions Gap to Solution, Solution to Impact/Proposal, and Impact to Proposal using real links.
- [ ] Replace `System Ready for Deployment` with `LGU Digital Health Proposal` unless overridden by `VITE_PRODUCT_STATUS_LABEL`.
- [ ] Add dataset label/date configuration and estimate disclaimers beside source and financial figures.
- [ ] Update README with setup, environment variables, tests, build, Supabase migration, and Vercel preview verification.
- [ ] Run full tests/build and commit as `feat: complete the LGU proposal journey`.
