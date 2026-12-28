# Local CLI Test Plan — Assignment 7

**Dataset label: synthetic functional-test fixtures. This is not real participant testing.**

## 1. Start from the correct branch

```powershell
git fetch origin
git switch assignment7
git pull --ff-only origin assignment7
git status
```

Expected: branch is `assignment7`; no unrelated working-tree changes.

## 2. Install and verify

```powershell
npm.cmd ci
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3000`.

## 3. Reset between test scenarios

The app persists state in browser localStorage under:

```text
loopback_point_prototype_v2
```

To start clean, open browser DevTools → Application/Storage → Local Storage → `http://localhost:3000`, delete that key, and refresh. The app will restore its default station and issue fixtures.

Do not assume the JSON files in this folder are auto-loaded by the app. `seed_state.json` is a reference fixture matching the app's `AppState` shape, not an implemented seeding mechanism.

## 4. Run scenarios in this order

| Order | Scenario | Main path | Key assertion |
|---|---|---|---|
| 1 | CUST-01 | Customer | Two bowls move Central Market from 22/40 to 24/40 |
| 2 | CUST-02 | Customer | Single-use box is rejected |
| 3 | CUST-03 | Customer | Drop-off requires all three checks |
| 4 | CUST-04 | Customer → Operator | Full Metro Plaza recovery; report appears in Operator |
| 5 | CUST-05 | Customer | Closed-station reminder can be saved |
| 6 | OPS-01 | Operator | Four stations, full-bin count, and open issue are visible |
| 7 | OPS-02 | Operator → Customer | Collection sets Metro Plaza to 0/40 and Open |
| 8 | OPS-03 | Operator | ISS-101 moves to Done and filter counts update |
| 9 | EDGE-01 | Customer | Quantity cannot exceed remaining free slots |

For each scenario, record only actual CLI output, actual UI behavior, and real defects. A passing scripted test is evidence of software behavior, not evidence of usability with human participants.

## 5. Test SUS calculator arithmetic only

Open `assignment7/sus-calculator.html` in a browser. Use the arrays in `sus_demo_responses.json` strictly as QA inputs. Confirm the computed scores are 75.0, 60.0, 70.0, and 92.5 respectively.

Do not describe these values as participant responses, an observed average, or a measured SUS result.

## 6. Evidence distinction

- Functional test result: what the application did when the scripted inputs were executed.
- Heuristic review: issues identified by inspecting the interface and code, labeled as a solo review.
- Usability test: what actual people did and said while using the prototype.

Only the third category supports participant worksheets, exact user quotes, and participant SUS scores. If you cannot recruit participants, ask the instructor whether a clearly labeled solo heuristic evaluation is accepted instead.
