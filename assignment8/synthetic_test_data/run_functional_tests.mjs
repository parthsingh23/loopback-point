/**
 * Assignment 8 — Functional & Regression Test Suite (Direct Production Logic)
 *
 * Uses Node.js built-in `assert` and `fs` only (zero extra dependencies).
 * Directly imports and tests the shared production functions used by the app:
 *   - src/lib/loopbackTransitions.ts
 *   - src/lib/stations.ts
 *   - src/data/mockData.ts
 *
 * No state transitions are reimplemented in this test file.
 *
 * IMPORTANT: Passing these checks verifies software behavior ONLY.
 * It does NOT replace real human usability testing or browser E2E checks.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..", "..");

const toFileUrl = (relPath) =>
  `file://${path.join(rootDir, relPath).replace(/\\/g, "/")}`;

const {
  CONTAINER_OPTIONS,
  DEFAULT_ISSUES,
  DEFAULT_STATIONS,
  DAY_OPTIONS,
  REMINDER_TRIGGERS,
  STORAGE_KEY,
  createInitialState,
} = await import(toFileUrl("src/data/mockData.ts"));

const {
  findAlternateOpenStation,
  getCapacityPct,
  getEffectiveStatus,
  getStation,
  getStatusLabel,
} = await import(toFileUrl("src/lib/stations.ts"));

const {
  applyDeleteReminder,
  applyDropOff,
  applyOperatorAction,
  applyReportIssue,
  applyResolveIssue,
  applySaveReminder,
  applyTogglePauseReminder,
  filterIssues,
  filterStations,
  getOperatorKpis,
  validateDropOff,
} = await import(toFileUrl("src/lib/loopbackTransitions.ts"));

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(rootDir, relPath), "utf8"));
}

const seedState = readJson("assignment8/synthetic_test_data/seed_state.json");
const scenariosFile = readJson("assignment8/synthetic_test_data/test_scenarios.json");
const susQaFile = readJson("assignment8/synthetic_test_data/sus_demo_responses.json");
const susHtml = fs.readFileSync(path.join(rootDir, "assignment8/sus-calculator.html"), "utf8");

const results = [];

function runCheck(id, category, name, fn) {
  try {
    fn();
    results.push({ id, category, name, status: "PASS", detail: "OK" });
    console.log(`PASS  [${category}] ${id} — ${name}`);
  } catch (err) {
    results.push({ id, category, name, status: "FAIL", detail: err.message });
    console.error(`FAIL  [${category}] ${id} — ${name}: ${err.message}`);
  }
}

// =============================================================================
// 1. Fixture & Calculator Integrity Audits
// =============================================================================

runCheck("AUDIT-01", "fixture", "STORAGE_KEY and seed_state.json match AppState shape", () => {
  assert.equal(STORAGE_KEY, "loopback_point_prototype_v2");
  const defaults = createInitialState();
  for (const key of Object.keys(defaults)) {
    assert.ok(key in seedState, `Missing key in seed_state.json: ${key}`);
  }
  assert.deepEqual(seedState.stations, DEFAULT_STATIONS);
  assert.deepEqual(seedState.issues, DEFAULT_ISSUES);
  assert.deepEqual(seedState.prepChecks, defaults.prepChecks);
  assert.deepEqual(seedState.reminder, defaults.reminder);
});

runCheck("AUDIT-02", "fixture", "test_scenarios.json contains all 9 required scenarios", () => {
  const ids = scenariosFile.scenarios.map((s) => s.id);
  assert.deepEqual(ids, [
    "CUST-01",
    "CUST-02",
    "CUST-03",
    "CUST-04",
    "CUST-05",
    "OPS-01",
    "OPS-02",
    "OPS-03",
    "EDGE-01",
  ]);
});

runCheck("AUDIT-03", "fixture", "sus-calculator.html formula matches QA arithmetic vectors", () => {
  assert.ok(
    susHtml.includes("sum += (i % 2 === 0) ? (val - 1) : (5 - val);"),
    "Unexpected SUS odd/even formula in sus-calculator.html",
  );
  assert.ok(
    susHtml.includes("if (scores.length < 3)"),
    "Missing minimum 3-participant guard in sus-calculator.html",
  );
  assert.ok(susHtml.includes("sum * 2.5"), "Missing 2.5 multiplier");
  for (const fx of susQaFile.fixtures) {
    assert.equal(fx.ratings.length, 10);
    const sum = fx.ratings.reduce(
      (acc, val, i) => acc + (i % 2 === 0 ? val - 1 : 5 - val),
      0,
    );
    assert.equal(+(sum * 2.5).toFixed(1), fx.score, `Mismatch for ${fx.fixture_id}`);
  }
});

// =============================================================================
// 2. Direct Production Logic Tests — Scripted Scenarios
// =============================================================================

runCheck("CUST-01", "production", "filterStations + applyDropOff: return 2 clean bowls at central-market", () => {
  const initial = createInitialState();
  const onRoute = filterStations(initial.stations, { filter: "route" });
  const openStations = filterStations(initial.stations, { filter: "open" });
  assert.ok(onRoute.some((s) => s.id === "central-market"));
  assert.ok(openStations.some((s) => s.id === "central-market"));

  const ready = {
    ...initial,
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
    returnQuantity: 2,
    prepChecks: { empty: true, lid: true, label: true },
  };
  assert.equal(validateDropOff(ready).valid, true);

  const res = applyDropOff(ready, { code: "LB-1001", createdAt: "10:15" });
  assert.equal(res.accepted, true);
  assert.equal(getStation(res.state.stations, "central-market").capacity, 24);
  assert.equal(res.state.returnsCount, 2);
  assert.equal(res.state.returnHistory.length, 1);
  assert.equal(res.state.returnHistory[0].code, "LB-1001");
  assert.equal(res.state.returnHistory[0].quantity, 2);
  assert.equal(res.state.returnHistory[0].itemLabel, "LoopBack Bowl");
  assert.deepEqual(res.state.prepChecks, { empty: false, lid: false, label: false });
  assert.equal(res.state.returnQuantity, 1);
});

runCheck("CUST-02", "production", "validateDropOff + applyDropOff: reject disposable single-use box", () => {
  const state = {
    ...createInitialState(),
    selectedStationId: "central-market",
    selectedContainerId: "single-use",
    prepChecks: { empty: true, lid: true, label: true },
  };
  const check = validateDropOff(state);
  assert.equal(check.valid, false);
  assert.match(check.reason, /stamped LoopBack reusable containers/i);

  const res = applyDropOff(state);
  assert.equal(res.accepted, false);
  assert.equal(getStation(res.state.stations, "central-market").capacity, 22);
  assert.equal(res.state.returnsCount, 0);
  assert.equal(res.state.returnHistory.length, 0);
});

runCheck("CUST-03", "production", "validateDropOff + applyDropOff: require all 3 prep checks", () => {
  const base = {
    ...createInitialState(),
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
  };
  assert.equal(applyDropOff(base).accepted, false, "0/3 must be rejected");
  assert.equal(
    applyDropOff({
      ...base,
      prepChecks: { empty: true, lid: true, label: false },
    }).accepted,
    false,
    "2/3 must be rejected",
  );
  assert.equal(
    applyDropOff({
      ...base,
      prepChecks: { empty: true, lid: true, label: true },
    }).accepted,
    true,
    "3/3 must be accepted",
  );
});

runCheck("CUST-04", "production", "full station rejection + alternate lookup + applyReportIssue", () => {
  const initial = createInitialState();
  const metro = getStation(initial.stations, "metro-plaza");
  assert.equal(getEffectiveStatus(metro), "full");
  assert.equal(getStatusLabel(getEffectiveStatus(metro)), "Full");

  const fullAttempt = applyDropOff({
    ...initial,
    selectedStationId: "metro-plaza",
    selectedContainerId: "bowl",
    prepChecks: { empty: true, lid: true, label: true },
  });
  assert.equal(fullAttempt.accepted, false);
  assert.match(fullAttempt.reason, /full/i);

  const alt = findAlternateOpenStation(initial.stations, "metro-plaza");
  assert.equal(alt?.id, "central-market");

  const reported = applyReportIssue(
    {
      ...initial,
      screen: "outcome",
      lastOutcome: { type: "full", stationId: "metro-plaza" },
    },
    "Bin Full / Overflow",
    "Bin is full; unable to insert container.",
    { id: "ISS-900", createdAt: "Just now" },
  );
  assert.equal(reported.issue.id, "ISS-900");
  assert.equal(reported.state.lastReportedIssue?.id, "ISS-900");
  assert.equal(reported.state.issues.length, 2);
  assert.equal(reported.state.issues.find((i) => i.id === "ISS-101")?.resolved, false);
});

runCheck("CUST-05", "production", "closed station rejection + reminder save/pause/resume/delete", () => {
  const initial = createInitialState();
  const hostel = getStation(initial.stations, "hostel-b");
  assert.equal(getEffectiveStatus(hostel), "closed");

  const closedAttempt = applyDropOff({
    ...initial,
    selectedStationId: "hostel-b",
    selectedContainerId: "bowl",
    prepChecks: { empty: true, lid: true, label: true },
  });
  assert.equal(closedAttempt.accepted, false);
  assert.match(closedAttempt.reason, /closed/i);

  const alt = findAlternateOpenStation(initial.stations, "hostel-b");
  assert.equal(alt?.id, "central-market");
  assert.ok(REMINDER_TRIGGERS.includes("Custom day & time"));
  assert.ok(DAY_OPTIONS.includes("Saturday"));

  const saved = applySaveReminder(initial, alt.id, "18:30", "Saturday");
  assert.equal(saved.reminder.enabled, true);
  assert.equal(saved.reminder.paused, false);
  assert.equal(saved.reminder.stationId, "central-market");
  assert.equal(saved.reminder.customDay, "Saturday");
  assert.equal(saved.reminder.customTime, "18:30");

  const paused = applyTogglePauseReminder(saved);
  assert.equal(paused.nextPaused, true);
  assert.equal(paused.state.reminder.paused, true);

  const resumed = applyTogglePauseReminder(paused.state);
  assert.equal(resumed.nextPaused, false);
  assert.equal(resumed.state.reminder.paused, false);

  const deleted = applyDeleteReminder(resumed.state);
  assert.equal(deleted.reminder.enabled, false);
  assert.equal(deleted.reminder.paused, false);
});

runCheck("OPS-01", "production", "getOperatorKpis reports 4 stations, 1 full, 1 open issue", () => {
  const initial = createInitialState();
  const kpis = getOperatorKpis(initial.stations, initial.issues);
  assert.deepEqual(kpis, {
    totalStations: 4,
    openStationsCount: 2,
    fullCount: 1,
    openIssuesCount: 1,
    resolvedIssuesCount: 0,
  });
});

runCheck("OPS-02", "production", "applyOperatorAction(collect) resets metro-plaza to 0/40 open", () => {
  const initial = createInitialState();
  const res = applyOperatorAction(initial, "metro-plaza", "collect");
  const metro = getStation(res.state.stations, "metro-plaza");
  assert.equal(metro.capacity, 0);
  assert.equal(getCapacityPct(metro), 0);
  assert.equal(getEffectiveStatus(metro), "open");
  assert.match(res.toastMessage, /emptied & set Open/i);
});

runCheck("OPS-03", "production", "applyResolveIssue + filterIssues update Open/Done/All counts", () => {
  const initial = createInitialState();
  const resolved = applyResolveIssue(initial, "ISS-101");
  assert.equal(filterIssues(resolved.issues, "open").length, 0);
  assert.equal(filterIssues(resolved.issues, "resolved").length, 1);
  assert.equal(filterIssues(resolved.issues, "resolved")[0].id, "ISS-101");
  assert.equal(filterIssues(resolved.issues, "all").length, 1);
});

runCheck("EDGE-01", "production", "applyDropOff caps qty 5 to 2 at 38/40 and marks station Full", () => {
  const nearFull = {
    ...createInitialState(),
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
    returnQuantity: 5,
    prepChecks: { empty: true, lid: true, label: true },
    stations: createInitialState().stations.map((s) =>
      s.id === "central-market" ? { ...s, capacity: 38, maxCapacity: 40 } : s,
    ),
  };
  const first = applyDropOff(nearFull, { code: "LB-2001", createdAt: "12:00" });
  assert.equal(first.accepted, true);
  const cm = getStation(first.state.stations, "central-market");
  assert.equal(cm.capacity, 40);
  assert.equal(getEffectiveStatus(cm), "full");
  assert.equal(first.state.returnsCount, 2);

  const second = applyDropOff({
    ...first.state,
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
    returnQuantity: 1,
    prepChecks: { empty: true, lid: true, label: true },
  });
  assert.equal(second.accepted, false);
  assert.equal(second.state.returnsCount, 2);
  assert.equal(getStation(second.state.stations, "central-market").capacity, 40);
});

// =============================================================================
// 3. Additional Production Selector & Chained Workflow Tests
// =============================================================================

runCheck("DISC-01", "production", "filterStations searches name/landmark/route and accepted items", () => {
  const stations = createInitialState().stations;
  assert.deepEqual(
    filterStations(stations, { filter: "all", searchQuery: "bicycle rack" }).map((s) => s.id),
    ["metro-plaza"],
  );
  assert.deepEqual(
    filterStations(stations, { filter: "all", searchQuery: "campus route" }).map((s) => s.id),
    ["campus-north"],
  );
  assert.deepEqual(
    filterStations(stations, { filter: "all", itemFilter: "Partner Grocery Crates" }).map((s) => s.id),
    ["central-market", "metro-plaza"],
  );
  assert.equal(
    filterStations(stations, { filter: "all", searchQuery: "no-such-station" }).length,
    0,
  );
});

runCheck("ELIG-01", "production", "unrinsed container is rejected by validateDropOff", () => {
  const state = {
    ...createInitialState(),
    selectedStationId: "central-market",
    selectedContainerId: "unrinsed",
    prepChecks: { empty: true, lid: true, label: true },
  };
  const check = validateDropOff(state);
  assert.equal(check.valid, false);
  assert.match(check.reason, /rinse/i);
});

runCheck("OPS-04", "production", "applyOperatorAction supports full, closed, and reopen", () => {
  let state = createInitialState();
  state = applyOperatorAction(state, "central-market", "full").state;
  assert.equal(getEffectiveStatus(getStation(state.stations, "central-market")), "full");

  state = applyOperatorAction(state, "central-market", "closed").state;
  assert.equal(getEffectiveStatus(getStation(state.stations, "central-market")), "closed");

  state = applyOperatorAction(state, "central-market", "open").state;
  const cm = getStation(state.stations, "central-market");
  assert.equal(getEffectiveStatus(cm), "open");
  assert.equal(cm.capacity, 30);
});

runCheck("CHAIN-01", "production", "successive customer & operator actions stay consistent", () => {
  let state = createInitialState();

  state = applyDropOff(
    {
      ...state,
      selectedStationId: "central-market",
      selectedContainerId: "bowl",
      returnQuantity: 2,
      prepChecks: { empty: true, lid: true, label: true },
    },
    { code: "LB-3001", createdAt: "14:00" },
  ).state;

  state = applyReportIssue(
    { ...state, lastOutcome: { type: "full", stationId: "metro-plaza" } },
    "Signage Unclear",
    "Label slightly peeling.",
    { id: "ISS-901", createdAt: "Just now" },
  ).state;

  state = applyOperatorAction(state, "metro-plaza", "collect").state;
  state = applyResolveIssue(state, "ISS-101");
  state = applyResolveIssue(state, "ISS-901");

  const kpis = getOperatorKpis(state.stations, state.issues);
  assert.equal(kpis.fullCount, 0);
  assert.equal(kpis.openStationsCount, 3);
  assert.equal(kpis.openIssuesCount, 0);
  assert.equal(kpis.resolvedIssuesCount, 2);
  assert.equal(state.returnsCount, 2);
  assert.equal(state.returnHistory.length, 1);
  assert.equal(getStation(state.stations, "central-market").capacity, 24);
  assert.equal(getStation(state.stations, "metro-plaza").capacity, 0);
});

const failed = results.filter((r) => r.status === "FAIL").length;
const prodCount = results.filter((r) => r.category === "production").length;
const fixtureCount = results.filter((r) => r.category === "fixture").length;
console.log(
  `\nSummary: ${results.length - failed} passed, ${failed} failed (total ${results.length}: ${prodCount} production-logic tests, ${fixtureCount} fixture audits).`,
);
if (failed > 0) process.exit(1);
