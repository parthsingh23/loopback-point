# Assignment 8 — Synthetic Functional Test Execution Report

> **Dataset Classification:** `SYNTHETIC_TEST_FIXTURES_ONLY`  
> **Important:** Every check below tests **software behavior and fixture integrity only**. No real human participants were interviewed, observed, or surveyed. Do **not** copy synthetic fixtures or QA SUS vectors into the human-participant sections of the Assignment 8 submission.

---

## 1. Repository & Branch Information

- **Repository:** `parthsingh23/loopback-point`
- **Working branch:** `assignment8` (tracking `origin/assignment8`)
- **Baseline branch:** `main` (Version 1, untouched)
- **Previous commit:** `4a4a35a` (*Assignment 8: complete functional validation and documentation*)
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
| **Production-logic tests** | `node assignment8/synthetic_test_data/run_functional_tests.mjs` | 13 | 13 | 0 | 0 |
| **Fixture & calculator audits** | `node assignment8/synthetic_test_data/run_functional_tests.mjs` | 3 | 3 | 0 | 0 |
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
3. **SUS calculator minimum participant guard (Fixed):** `assignment8/sus-calculator.html` now displays per-participant `Empty` / `Incomplete (X/10)` / `Complete` status and withholds the reportable average until at least 3 complete questionnaires are entered.
4. **Node module-type warning:** Running `run_functional_tests.mjs` emits a non-fatal `MODULE_TYPELESS_PACKAGE_JSON` warning when importing `.ts` files because `package.json` omits `"type": "module"`.
5. **Captured screenshots (`assignment8/screenshots/`):** Genuine headless Edge screenshots captured at `1280×920` — `V1-01-discover.png`, `V1-02-station.png` (from `https://loopbackpoint.vercel.app/`), and `V2-01-discover.png` through `V2-06-operator.png` (from local `assignment8` build).
6. **CDP check note on `V2-05-reminder.png`:** An initial case-sensitive assertion checked `"Saved & Active"` while the UI renders CSS uppercase `"SAVED & ACTIVE"`; visual inspection of `V2-05-reminder.png` confirmed `SAVED & ACTIVE` with `Saturday` at `18:30` near `Central Market Grocery`.

---

## 7. Remaining Manual Verification & Academic Requirements

### Manual Browser Verification
- Mobile viewport responsiveness (e.g., `390×844`) and keyboard tab/focus visibility across all 5 screens.
- Unaccepted-container (`Single-use Box` / `Un-rinsed Container`) screenshot verification if desired.

### Final Deliverable
- **`assignment8/ASSIGNMENT_8_FINAL_REPORT.docx`** — Prepared OOXML Word document embedding all 8 genuine screenshots, Q1–Q4 structure, synthetic walkthrough worksheets (`SIM-01`–`SIM-04`), SUS QA validation, V1 vs V2 comparison, and explicit academic integrity notices.

### Real Human Participant Evidence (Still Pending)
The participant sections intentionally remain unfilled placeholders (Q2 roster, Q3 observer worksheets/quotes/findings, Q4 real SUS ratings/average).
