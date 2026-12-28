# Assignment 8 — Synthetic Test Dataset

**Status: SYNTHETIC / SIMULATED DATA — NOT REAL PARTICIPANT EVIDENCE**

This dataset is intended for local CLI-driven functional testing, demonstration, and checking the report-generation workflow. It does not represent recruited participants, observed sessions, verbatim user quotes, or collected SUS responses. Do not transfer these records into the participant-observation or SUS sections of the academic submission as if they were collected from people.

## Scenario basis

The scenarios use the real LoopBack Point mock-data model and station IDs already present in `src/data/mockData.ts` on the `assignment8` branch:

- `central-market`: Central Market Grocery, open, 22/40 capacity.
- `campus-north`: Campus North Gate, open, 33/40 capacity.
- `metro-plaza`: Metro Plaza Exit, full, 40/40 capacity.
- `hostel-b`: Hostel Block B Lobby, closed, 14/30 capacity.
- `ISS-101`: initial unresolved full-bin report at Metro Plaza Exit.

The app supports customer discovery, container eligibility, checklist validation, multi-container drop-off, full/closed recovery, alternate stations, issue reporting, optional reminders, operator collection/status changes, and issue resolution.

## Files

- `test_scenarios.json`: detailed scripted test cases with initial conditions, action sequences, expected outcomes, and pass criteria.
- `synthetic_session_records.json`: four simulated personas and session records. The records are explicitly marked simulated and use no claimed verbatim quotations.
- `sus_demo_responses.json`: illustrative response vectors for testing the calculator only. They are synthetic, are not participant ratings, and must not be reported as collected SUS responses.
- `cli_test_plan.md`: suggested manual CLI and browser test order, setup, reset, and expected assertions.

## Important

Synthetic personas are test fixtures, not people. Synthetic feedback is a hypothesis about possible friction, not evidence that anyone experienced it. For actual Assignment 8 evidence, use real participants or ask the instructor whether an explicitly labeled solo heuristic evaluation is an acceptable alternative.
