# Copy-paste prompt for Antigravity CLI

You are working in the LoopBack Point repository on branch `assignment7`.

Read these files first:
- `assignment7/synthetic_test_data/README.md`
- `assignment7/synthetic_test_data/cli_test_plan.md`
- `assignment7/synthetic_test_data/test_scenarios.json`
- `assignment7/synthetic_test_data/seed_state.json`
- `assignment7/synthetic_test_data/sus_demo_responses.json`

## Goal

Run the Assignment 7 scripted functional test scenarios against the existing LoopBack Point application. Use the synthetic records only as deterministic test fixtures.

## Rules

1. Confirm the current branch is `assignment7`; do not work on `main`.
2. Inspect the current implementation before changing code. The test data is based on `src/data/mockData.ts`, `src/types/loopback.ts`, and `src/lib/stations.ts`.
3. Do not describe synthetic session fixtures as real participants, do not invent user quotations, and do not write fabricated SUS results into the report template.
4. Do not change the application’s core problem statement or privacy-first/no-login design.
5. Do not merge branches or open a PR.
6. Do not modify `assignment7/ASSIGNMENT_7_REPORT_TEMPLATE.md` or `assignment7/ASSIGNMENT_7_REPORT_WORD_READY.html` to insert fictional participant findings.
7. If a scenario exposes a genuine software defect, explain the reproduction steps, make the smallest justified code change on `assignment7`, and add or update a regression check where practical.
8. If a scenario cannot be automated because the app has no browser-test harness, run the checks that are possible, clearly label manual UI checks as not run, and give exact steps for the remaining checks.
9. Do not add a new dependency unless it is necessary and explain why first.

## Execution order

Run:
- `git status --short --branch`
- `npm.cmd run typecheck`
- `npm.cmd run build`

Then execute scenarios in the order in `cli_test_plan.md`. Verify state transitions, capacity boundaries, issue status/filtering, and reminder preview/persistence.

For every scenario, report:
- Scenario ID and title
- Automated or manual execution
- Exact action/input sequence
- Expected result
- Actual result
- PASS / FAIL / BLOCKED
- Relevant file/line for any defect

Finally, provide a concise test summary and list any code changes. Keep all test outputs separate from academic participant evidence. Do not claim browser interactions were performed unless they actually were.
