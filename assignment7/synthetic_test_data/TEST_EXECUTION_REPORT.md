# Assignment 7 — Synthetic Functional Test Execution Report

> **Dataset Classification:** `SYNTHETIC_TEST_FIXTURES_ONLY`  
> **Important:** Every check below tests **software behavior and fixture integrity only**. No real human participants were interviewed, observed, or surveyed. Do **not** copy synthetic fixtures or QA SUS vectors into the human-participant sections of the Assignment 7 submission.

---

## 1. Repository & Branch Information

- **Repository:** `parthsingh23/loopback-point`
- **Working branch:** `assignment7` (tracking `origin/assignment7`)
- **Baseline branch:** `main` (Version 1, untouched)
- **Previous commit:** `4a4a35a` (*Assignment 7: complete functional validation and documentation*)
- **Scope note:** Untracked `submission/` folder was preserved and excluded from all commits.

---

## 2. Environment & Tooling

- **OS / Shell:** Windows, PowerShell 5.1 (`npm.cmd` used due to script execution policy)
- **Node.js:** `v26.15.1` (native TypeScript type-stripping imports `.ts` production modules directly)
- **Framework:** Next.js `16.5.3` (Turbopack), React `19.3.1`, TypeScript `7.1.2`, Tailwind CSS `4.3.5`
- **Test dependencies added:** None (built-in `node:assert/strict` and `node:fs` only; no Playwright/Cypress installed)

---

## 3. Architecture Upgrade (Zero Duplicated Test Logic)

Previously, `run_functional_tests.mjs` reimplemented four transition helpers (`dropOffTransition`, `operatorActionTransition`, `resolveIssueTransition`, `reportIssueTransition`).

Those duplicated test implementations have been **removed** and replaced with a single shared production module:

- **`src/lib/loopbackTransitions.ts`** — pure state-transition and selector functions used identically by both the Next.js app and the Node test suite:
  - `validateDropOff`
  - `applyDropOff`
  - `applyReportIssue`
  - `applyResolveIssue`
  - `applyOperatorAction`
  - `applySaveReminder`
  - `applyTogglePauseReminder`
  - `applyDeleteReminder`
  - `filterStations`
  - `filterIssues`
  - `getOperatorKpis`
- **`src/hooks/useLoopBackState.ts`** now delegates state updates to these pure functions and keeps only React state, `localStorage` sync, toast notifications, and scroll behavior.
- **`src/components/screens/DiscoverScreen.tsx`** now uses `filterStations`.
- **`src/components/screens/OperatorScreen.tsx`** now uses `filterIssues` and `getOperatorKpis`.
- **`tsconfig.json`** added `"allowImportingTsExtensions": true` (already `noEmit: true`) so TypeScript, Next.js Turbopack, and Node 26 native TS execution share the exact same source files with zero build step duplication.

---

## 4. Test Execution Summary (By Category)

| Category | Command / Source | Total | Passed | Failed | Pending / Manual |
|---|---|---|---|---|---|
| **Production-logic tests** | `node assignment7/synthetic_test_data/run_functional_tests.mjs` | 13 | 13 | 0 | 0 |
| **Fixture & calculator audits** | `node assignment7/synthetic_test_data/run_functional_tests.mjs` | 3 | 3 | 0 | 0 |
| **Static type check** | `npm.cmd run typecheck` (`tsc --noEmit`) | 1 | 1 | 0 | 0 |
| **Production build** | `npm.cmd run build` (`next build`) | 1 | 1 | 0 | 0 |
| **Automated browser CDP smoke checks** | Headless Microsoft Edge (1280×920) | 7 | 7 | 0 | Mobile viewport & keyboard focus audit pending |

---

## 5. Detailed Test Results

### Fixture & Tooling Audits (`[fixture]`)

| ID | Check | Status | Notes |
|---|---|---|---|
| `AUDIT-01` | `STORAGE_KEY` and `seed_state.json` match `AppState` shape | **PASS** | `loopback_point_prototype_v2`; all keys match `createInitialState()`, `DEFAULT_STATIONS`, and `DEFAULT_ISSUES`. |
| `AUDIT-02` | `test_scenarios.json` contains all 9 required scenarios | **PASS** | `CUST-01`–`CUST-05`, `OPS-01`–`OPS-03`, `EDGE-01` present. |
| `AUDIT-03` | `sus-calculator.html` formula matches `sus_demo_responses.json` QA vectors & enforces min. 3 sheets | **PASS** | Confirmed odd (`rating - 1`), even (`5 - rating`), `* 2.5`; vectors match `75.0`, `60.0`, `70.0`, `92.5`; confirmed `if (scores.length < 3)` blocks premature reportable averages. *QA arithmetic only — not participant scores.* |

### Direct Production-Logic Tests (`[production]`)

| ID | Production Functions Tested | Status | Result |
|---|---|---|---|
| `CUST-01` | `filterStations`, `validateDropOff`, `applyDropOff`, `getStation` | **PASS** | Finds open/on-route `central-market`, accepts 2 bowls, capacity `22/40 → 24/40`, `returnsCount = 2`, `returnHistory` populated, resets `prepChecks` & `returnQuantity`. |
| `CUST-02` | `validateDropOff`, `applyDropOff` | **PASS** | Rejects `single-use` box with reusable-container reason; capacity/count/history unchanged. |
| `CUST-03` | `validateDropOff`, `applyDropOff` | **PASS** | Blocks `0/3` and `2/3` prep checks; accepts `3/3`. |
| `CUST-04` | `getEffectiveStatus`, `getStatusLabel`, `applyDropOff`, `findAlternateOpenStation`, `applyReportIssue` | **PASS** | Rejects drop-off on full `metro-plaza`, finds alternate `central-market`, creates `ISS-900`, keeps `ISS-101` unresolved. |
| `CUST-05` | `getEffectiveStatus`, `applyDropOff`, `findAlternateOpenStation`, `applySaveReminder`, `applyTogglePauseReminder`, `applyDeleteReminder` | **PASS** | Rejects drop-off on closed `hostel-b`, finds alternate `central-market`, verifies save → pause → resume → delete reminder cycle with `Saturday` + `18:30`. |
| `OPS-01` | `getOperatorKpis` | **PASS** | `totalStations: 4`, `openStationsCount: 2`, `fullCount: 1`, `openIssuesCount: 1`, `resolvedIssuesCount: 0`. |
| `OPS-02` | `applyOperatorAction("collect")`, `getCapacityPct`, `getEffectiveStatus` | **PASS** | Resets `metro-plaza` to `0/40`, `0%`, `open`. |
| `OPS-03` | `applyResolveIssue`, `filterIssues` | **PASS** | Resolving `ISS-101` yields `open: 0`, `resolved: 1`, `all: 1`. |
| `EDGE-01` | `applyDropOff`, `getEffectiveStatus` | **PASS** | Quantity `5` at `38/40` capped to `2`, capacity `40/40`, status `full`; subsequent drop-off rejected without incrementing `returnsCount`. |
| `DISC-01` | `filterStations` | **PASS** | Searches name/landmark (`"bicycle rack"` → `metro-plaza`), route (`"campus route"` → `campus-north`), accepted item (`"Partner Grocery Crates"` → `central-market`, `metro-plaza`), and returns `[]` for unmatched queries. |
| `ELIG-01` | `validateDropOff` | **PASS** | Rejects `unrinsed` container with rinse explanation. |
| `OPS-04` | `applyOperatorAction("full" / "closed" / "open")` | **PASS** | Transitions status cleanly and reopens a full bin with freed space (`30/40`). |
| `CHAIN-01` | `applyDropOff`, `applyReportIssue`, `applyOperatorAction`, `applyResolveIssue`, `getOperatorKpis` | **PASS** | Multi-step customer + operator sequence leaves capacities, return history, and KPI counts consistent. |

---

## 6. Known Nuances & Findings

1. **Mutually exclusive Discover filter tabs (`CUST-01` wording):** `All Points`, `Open Now`, and `On My Route` remain single-select tabs in `DiscoverScreen`.
2. **Alternate station ranking (`src/lib/stations.ts`):** `findAlternateOpenStation` returns the first open non-excluded entry in the `stations` array rather than sorting by numeric distance.
3. **SUS calculator minimum participant guard (Fixed):** `assignment7/sus-calculator.html` now displays per-participant `Empty` / `Incomplete (X/10)` / `Complete` status and withholds the reportable average until at least 3 complete questionnaires are entered.
4. **Node module-type warning:** Running `run_functional_tests.mjs` emits a non-fatal `MODULE_TYPELESS_PACKAGE_JSON` warning when importing `.ts` files because `package.json` omits `"type": "module"`.
5. **Captured screenshots (`assignment7/screenshots/`):** Genuine headless Edge screenshots captured at `1280×920` — `V1-01-discover.png`, `V1-02-station.png` (from `https://loopbackpoint.vercel.app/`), and `V2-01-discover.png` through `V2-06-operator.png` (from local `assignment7` build).
6. **CDP check note on `V2-05-reminder.png`:** An initial case-sensitive assertion checked `"Saved & Active"` while the UI renders CSS uppercase `"SAVED & ACTIVE"`; visual inspection of `V2-05-reminder.png` confirmed `SAVED & ACTIVE` with `Saturday` at `18:30` near `Central Market Grocery`.

---

## 7. Mobile (`390×844`) & Keyboard Accessibility Audit

**Browser / Setup:** Headless Microsoft Edge CDP (`390×844`, `deviceScaleFactor: 2`, `mobile: true`) against production build (`next start`).

### A. Mobile Viewport Results (`PASS` after fixes)

| Screen | Horizontal Overflow (`scrollWidth - innerWidth`) | Findings & Fixes | Screenshot |
|---|---|---|---|
| **Discover** | `0 px` (`390 / 390`) | Brand title wrapped on 2 lines next to `DEMO` pill → **Fixed** (`Navbar.tsx`: `whitespace-nowrap`, `text-sm sm:text-base`, hid `DEMO` badge below `sm`). | `MOBILE-01-discover.png` |
| **Station** | `0 px` (`390 / 390`) | Quantity `-`/`+` buttons were `28×28 px` → **Fixed** (`StationScreen.tsx`: bumped to `36×36 px`). | `MOBILE-02-station.png` |
| **Outcome** | `0 px` (`390 / 390`) | Toast dismiss `X` was `18×18 px` → **Fixed** (`LoopBackApp.tsx`: `left-4 right-4 sm:left-auto`, `p-1.5` → `28×28 px`). | — |
| **Reminders** | `0 px` (`390 / 390`) | Custom day & time selects fit cleanly inside `390 px`. | `MOBILE-03-reminders.png` |
| **Operator** | `0 px` (`390 / 390`) | `Mark Resolved` was `91×17 px` → **Fixed** (`OperatorScreen.tsx`: `px-2 py-1.5 rounded-md` → `107×29 px`). | `MOBILE-04-operator.png` |

### B. Keyboard Navigation & Focus Results

- **Tab traversal (46 steps across Discover, Station, Reminders, Operator):** `noVisibleRing = 0` on every screen (**PASS**).
- **Shift+Tab reverse traversal:** Moved focus cleanly backward (**PASS**).
- **Accessible names:** All visible buttons/inputs/selects have accessible names (`A11Y_MISSING_LABELS = []`); the 4 checkboxes on Station are wrapped inside `<label>` elements providing their visible label text.
- **Disabled controls:** Drop Off button starts `disabled` when prep checks are incomplete and cannot be activated.
- **Scope note:** This is a targeted keyboard/focus check, **not** a full WCAG 2.1 AA audit or screen-reader audit (`NOT TESTED`).

### C. DOCX Visual Inspection Status

- **Structural OOXML check:** **PASS** (`13` entries, `8` valid PNG images, all `.xml` and `.rels` well-formed).
- **Rendered PDF/visual page check:** **NOT TESTED** — neither Microsoft Word, LibreOffice (`soffice`), nor `pandoc` is installed in this environment.

---

## 8. Evidence Separation & Academic Requirements

1. **Automated software tests:** `16 / 16 PASS` (`13` direct production-logic tests + `3` fixture/SUS audits).
2. **Browser interaction tests:** Desktop (`1280×920`) and mobile (`390×844`) CDP smoke checks **PASS**; `8` desktop + `4` mobile genuine screenshots captured in `assignment7/screenshots/`.
3. **Manual/CDP accessibility checks:** Focus visibility, `Tab`/`Shift+Tab`, accessible names, and mobile tap-target improvements **PASS**; screen-reader & full WCAG audit **NOT TESTED**.
4. **Heuristic observations:** Mutually exclusive Discover tabs, array-order alternate station selection, and fixed SUS 3-participant guard.
5. **Simulated walkthroughs:** `SIM-01`–`SIM-04` are synthetic fixtures — **not** human usability research.
6. **Actual human participant evidence:** **0 documented participants** — Q2 roster, Q3 observer worksheets/quotes, and Q4 real SUS average remain unfilled pending real recruitment or instructor approval.
