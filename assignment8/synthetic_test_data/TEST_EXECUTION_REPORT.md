# Assignment 8 — Synthetic Functional Test Execution Report

> **Dataset Classification:** `SYNTHETIC_TEST_FIXTURES_ONLY`  
> **Important:** Every check below tests **software behavior and fixture integrity only**. No real human participants were interviewed, observed, or surveyed. Do **not** copy synthetic fixtures or QA SUS vectors into the human-participant sections of the Assignment 8 submission.

---

## 1. Repository & Branch Information

- **Repository:** `parthsingh23/loopback-point`
- **Working branch:** `assignment8` (tracking `origin/assignment8`)
- **Baseline branch:** `main` (Version 1, untouched)
- **Head commit before this report:** `f249d6e` (*Add Antigravity CLI prompt for scripted Assignment 8 tests*)
- **Scope note:** Untracked `submission/` folder was preserved and excluded from all commits.

---

## 2. Environment & Tooling

- **OS / Shell:** Windows, PowerShell 5.1 (`npm.cmd` used due to script execution policy)
- **Node.js:** `v26.15.1` (native TypeScript type-stripping used to import `src/data/mockData.ts` and `src/lib/stations.ts` directly)
- **Framework:** Next.js `16.5.3` (Turbopack), React `19.3.1`, TypeScript `7.1.2`, Tailwind CSS `4.3.5`
- **Test dependencies added:** None (built-in `node:assert/strict` and `node:fs` only)

---

## 3. Test Execution Summary

| Suite / Command | Total | Passed | Failed | Blocked / Manual |
|---|---|---|---|---|
| `node assignment8/synthetic_test_data/run_functional_tests.mjs` | 12 | 12 | 0 | 0 |
| `npm.cmd run typecheck` (`tsc --noEmit`) | 1 | 1 | 0 | 0 |
| `npm.cmd run build` (`next build`) | 1 | 1 | 0 | 0 |
| Interactive browser click-through (UI / `localStorage` persistence) | 9 scenarios | 0 | 0 | 9 (manual browser verification pending; no browser automation dependency installed) |

*Earlier SSR smoke check (`next start` on `127.0.0.1:3099`): HTTP `200`, verified rendered output included `LoopBack Point`, `Version 2`, `Search by station name`, and `Accepts:`.*

---

## 4. Scenario & Audit Results

### Fixture & Tooling Audits

| ID | Check | Status | Notes |
|---|---|---|---|
| `AUDIT-01` | `STORAGE_KEY` and `seed_state.json` match `AppState` shape | **PASS** | `loopback_point_prototype_v2`; all keys match `createInitialState()`, `DEFAULT_STATIONS`, and `DEFAULT_ISSUES` identically. |
| `AUDIT-02` | `test_scenarios.json` contains all 9 required scenarios | **PASS** | `CUST-01`–`CUST-05`, `OPS-01`–`OPS-03`, `EDGE-01` present. |
| `AUDIT-03` | `sus-calculator.html` formula matches `sus_demo_responses.json` QA vectors | **PASS** | Confirmed odd (`rating - 1`), even (`5 - rating`), `* 2.5`; vectors match `75.0`, `60.0`, `70.0`, `92.5`. *QA arithmetic only — not participant scores.* |

### Functional Scenarios (Logic Layer Executed; UI Click-Through Manual)

| Scenario | Expected Behaviour | Actual Behaviour (Logic Layer) | Logic Status | Browser UI Status |
|---|---|---|---|---|
| `CUST-01` | Find open on-route station (`central-market`), return 2 clean bowls, capacity `22/40 → 24/40`, return count `+2`, history records 2 containers. | Filtering yields `central-market`; drop-off accepted; capacity `24/40`; `returnsCount = 2`; `returnHistory[0].quantity = 2`; `prepChecks` reset to `false`. | **PASS** | Manual check pending *(see note on filter tabs below)* |
| `CUST-02` | Disposable `Single-use Box` rejected with explanatory message; no capacity or return count change. | `accepted = false`, reason references stamped LoopBack reusable containers, drop-off blocked, capacity stays `22/40`, `returnsCount = 0`. | **PASS** | Manual check pending |
| `CUST-03` | Drop-off blocked at `0/3` and `2/3` prep checks; enabled at `3/3`. | `0/3` blocked, `2/3` blocked, `3/3` accepted. | **PASS** | Manual check pending |
| `CUST-04` | Full `metro-plaza` (`40/40`) shows alternate (`central-market`); issue report gets `ISS-*` ID; `ISS-101` stays unresolved. | Effective status `"full"`, label `"Full"`, alternate is `central-market`, new report added with `ISS-*` ID, `ISS-101.resolved === false`. | **PASS** | Manual check pending |
| `CUST-05` | Closed `hostel-b` offers alternate (`central-market`); custom reminder supports `Saturday` + `18:30`. | Effective status `"closed"`, alternate is `central-market`, `REMINDER_TRIGGERS` includes `"Custom day & time"`, `DAY_OPTIONS` includes `"Saturday"`. | **PASS** | Manual check pending |
| `OPS-01` | Dashboard shows 4 pilot points, `metro-plaza` Full, `ISS-101` unresolved. | `stations.length = 4`, 1 full (`metro-plaza`), 1 open issue (`ISS-101`). | **PASS** | Manual check pending |
| `OPS-02` | Logging collection resets `metro-plaza` to `0/40` and `open`. | `capacity = 0`, `getCapacityPct = 0`, `getEffectiveStatus = "open"`. | **PASS** | Manual check pending |
| `OPS-03` | Resolving `ISS-101` updates Open/Done/All counts (`0` / `1` / `1`). | `open.length = 0`, `done.length = 1` (`ISS-101`), `issues.length = 1`. | **PASS** | Manual check pending |
| `EDGE-01` | Quantity `5` at `38/40` capped to `2`; capacity reaches `40/40` (`full`); further drop-off blocked. | Clamped to `2`, capacity `40/40`, `returnsCount = 2`, status `"full"`; subsequent drop-off rejected without incrementing `returnsCount`. | **PASS** | Manual check pending |

---

## 5. Defects & Findings Discovered

### Fixed in Code
1. **Defensive guard missing in `submitDropOff` (`src/hooks/useLoopBackState.ts`):**
   - **Root cause:** UI disabled the Drop Off button when a station was `full`/`closed`, an item was unaccepted, or prep checks were incomplete, but the `submitDropOff` state updater itself only clamped `remaining = Math.max(1, maxCapacity - capacity)`. A direct programmatic invocation on a full/closed station could still increment `returnsCount` and add a `returnHistory` entry.
   - **Fix:** Added explicit guards inside `submitDropOff` returning `prev` unchanged if `eff === "full" || eff === "closed" || !item.accepted || !allPrepChecked || remaining <= 0`.
   - **Regression check:** Covered by `CUST-02`, `CUST-03`, and `EDGE-01` in `run_functional_tests.mjs`.

### Documented Nuances (No Code Change Needed)
2. **Mutually exclusive filter tabs on `DiscoverScreen` (`CUST-01` wording):**
   - `All Points`, `Open Now`, and `On My Route` are single-select tabs — users cannot combine `Open Now` AND `On My Route` simultaneously via tabs alone (though `On My Route` shows both open stations and their badges clearly).
3. **`seed_state.json` contains extra `"note"` metadata property:**
   - Harmless if injected into `localStorage` (TypeScript ignores unknown keys at runtime), and documented in `seed_state.json` as reference-only rather than auto-loaded.
4. **Node module type warning during test execution:**
   - Running `run_functional_tests.mjs` emits a non-fatal `MODULE_TYPELESS_PACKAGE_JSON` warning when importing `.ts` files because `package.json` omits `"type": "module"`. Did not add `"type": "module"` to avoid altering Next.js/toolchain config unnecessarily.

---

## 6. Version 1 (`main`) vs Version 2 (`assignment8`) Technical Comparison

*Note: These are implemented design improvements based on code review of Version 1 — **not** findings claimed from real human participants.*

| Area | Version 1 (`main`) | Version 2 (`assignment8`) | Usability Hypothesis Addressed | Verification |
|---|---|---|---|---|
| Multi-container return | 1 container per drop-off (`capacity + 1`) | Quantity stepper (`1–5`), capped by remaining slots, live post-drop-off capacity preview | Avoids repeating the flow when returning multiple items | `CUST-01`, `EDGE-01`, `typecheck`, `build` |
| Prep checklist & disabled CTA | Pre-checked by default; silent disabled button | Starts unchecked, `Confirm all 3` shortcut, inline reason banner above disabled CTA | Prevents accidental skipping of hygiene checks and clarifies blocked state | `CUST-03`, defensive guard in `useLoopBackState.ts` |
| Station discovery | Filter tabs only (`All`, `Open`, `Route`) | Added text search + `Accepts:` container-type dropdown + reset button | Helps users check if a station accepts specific items (e.g., crates) | SSR HTML smoke test, `typecheck`, `build` |
| Recovery & receipts | 3-second toast only; counter only | Persistent inline `ISS-xxx` confirmation card + session `Recent Returns` history list | Gives users lasting proof of submitted issues and return reference codes | `CUST-01`, `CUST-04`, `typecheck`, `build` |
| Custom reminders | Time picker only for `Custom day & time` | Added `Preferred Day` selector (`Monday`–`Sunday`), synced to preview & Discover strip | Matches the label "Custom day & time" accurately | `CUST-05`, `typecheck`, `build` |
| Operator issues | Flat mixed list | `Open` / `Done` / `All` filter pills with live counts | Keeps unresolved reports easy to triage | `OPS-01`, `OPS-03`, `typecheck`, `build` |

---

## 7. Remaining Manual Verification & Academic Requirements

### Manual Browser Verification
Because no browser automation framework (Playwright/Cypress) is installed in this repository, visually verify the 9 scenarios in a browser on `http://localhost:3000`:
- Confirm `localStorage` persistence under `loopback_point_prototype_v2` after page refresh (`CUST-01`, `CUST-05`).
- Confirm visual inline messages, focus states, responsive layout on mobile width, and button disablement (`CUST-02`, `CUST-03`, `EDGE-01`).
- Capture genuine **Before (V1)** screenshots from `main` / `https://loopbackpoint.vercel.app/` and **After (V2)** screenshots from `assignment8`.

### Real Human Participant Evidence (Still Pending)
The following sections in `ASSIGNMENT_8_REPORT_TEMPLATE.md` and `ASSIGNMENT_8_REPORT_WORD_READY.html` intentionally remain as **unfilled placeholders**:
- Q2 participant roster (3–5 non-team participants, proxy status, consent).
- Q3 individual Observer Worksheets and exact participant quotes.
- Q3 Usability Findings tied to real observed evidence.
- Q4 participant SUS ratings and real calculated SUS average.
- Q4 Before/After screenshots tied to the top two real issues.
