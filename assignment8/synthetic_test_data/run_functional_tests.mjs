/**
 * Assignment 8 — Automated Functional & QA Verification Suite
 *
 * Uses Node.js built-in `assert` and `fs` only (zero extra dependencies).
 * Tests synthetic fixtures and pure domain/state logic.
 *
 * IMPORTANT: Passing these checks verifies software behavior ONLY.
 * It does NOT replace real human usability testing.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..", "..");

// Load actual TypeScript modules via Node native type stripping (Node 26+)
const {
  CONTAINER_OPTIONS,
  DEFAULT_ISSUES,
  DEFAULT_STATIONS,
  DAY_OPTIONS,
  REMINDER_TRIGGERS,
  STORAGE_KEY,
  createInitialState,
} = await import(`file://${path.join(rootDir, "src/data/mockData.ts").replace(/\\/g, "/")}`);

const {
  findAlternateOpenStation,
  getCapacityPct,
  getEffectiveStatus,
  getStation,
  getStatusLabel,
} = await import(`file://${path.join(rootDir, "src/lib/stations.ts").replace(/\\/g, "/")}`);

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(rootDir, relPath), "utf8"));
}

const seedState = readJson("assignment8/synthetic_test_data/seed_state.json");
const scenariosFile = readJson("assignment8/synthetic_test_data/test_scenarios.json");
const susQaFile = readJson("assignment8/synthetic_test_data/sus_demo_responses.json");
const susHtml = fs.readFileSync(path.join(rootDir, "assignment8/sus-calculator.html"), "utf8");

const results = [];

function runCheck(id, name, fn) {
  try {
    fn();
    results.push({ id, name, status: "PASS", detail: "OK" });
    console.log(`PASS  ${id} — ${name}`);
  } catch (err) {
    results.push({ id, name, status: "FAIL", detail: err.message });
    console.error(`FAIL  ${id} — ${name}: ${err.message}`);
  }
}

/**
 * Mirrors state transitions in src/hooks/useLoopBackState.ts so we can
 * verify pure transition logic for every scripted scenario deterministically.
 */
function dropOffTransition(state) {
  const target = getStation(state.stations, state.selectedStationId);
  const eff = state.simulateFull ? "full" : getEffectiveStatus(target);
  const item =
    CONTAINER_OPTIONS.find((c) => c.id === state.selectedContainerId) ??
    CONTAINER_OPTIONS[0];
  const allPrepChecked =
    state.prepChecks.empty && state.prepChecks.lid && state.prepChecks.label;

  if (eff === "full" || eff === "closed" || !item.accepted || !allPrepChecked) {
    return { state, accepted: false };
  }

  const remaining = target.maxCapacity - target.capacity;
  if (remaining <= 0) return { state, accepted: false };

  const qty = Math.max(1, Math.min(state.returnQuantity, remaining));
  const nextCapacity = Math.min(target.maxCapacity, target.capacity + qty);
  const nextStatus = nextCapacity >= target.maxCapacity ? "full" : target.status;
  const code = "LB-TEST";

  return {
    accepted: true,
    state: {
      ...state,
      screen: "outcome",
      role: "user",
      returnQuantity: 1,
      prepChecks: { empty: false, lid: false, label: false },
      returnsCount: state.returnsCount + qty,
      returnHistory: [
        {
          code,
          stationId: target.id,
          stationName: target.name,
          itemLabel: item.label,
          quantity: qty,
          createdAt: "12:00",
        },
        ...state.returnHistory.slice(0, 9),
      ],
      stations: state.stations.map((st) =>
        st.id === target.id
          ? { ...st, capacity: nextCapacity, status: nextStatus }
          : st,
      ),
      lastOutcome: {
        type: "success",
        stationId: target.id,
        itemLabel: item.label,
        quantity: qty,
        code,
      },
      lastReportedIssue: null,
    },
  };
}

function operatorActionTransition(state, stationId, action) {
  const stations = state.stations.map((st) => {
    if (st.id !== stationId) return st;
    if (action === "collect") {
      return {
        ...st,
        capacity: 0,
        status: "open",
        nextCollection: "Just emptied · Next tomorrow",
      };
    }
    if (action === "full") {
      return { ...st, capacity: st.maxCapacity, status: "full" };
    }
    if (action === "closed") {
      return { ...st, status: "closed" };
    }
    return {
      ...st,
      status: "open",
      capacity:
        st.capacity >= st.maxCapacity
          ? Math.max(0, st.maxCapacity - 10)
          : st.capacity,
    };
  });
  return { ...state, stations };
}

function resolveIssueTransition(state, issueId) {
  return {
    ...state,
    issues: state.issues.map((iss) =>
      iss.id === issueId ? { ...iss, resolved: true } : iss,
    ),
  };
}

function reportIssueTransition(state, type, note) {
  const st = getStation(
    state.stations,
    state.lastOutcome?.stationId ?? state.selectedStationId,
  );
  const newIssue = {
    id: "ISS-900",
    stationId: st.id,
    stationName: st.name,
    type,
    note: note.trim() || "Reported by user during return attempt.",
    createdAt: "Just now",
    resolved: false,
  };
  return {
    ...state,
    lastReportedIssue: newIssue,
    issues: [newIssue, ...state.issues],
  };
}

// --- Schema & Fixture Audits ---

runCheck("AUDIT-01", "STORAGE_KEY and seed_state.json match AppState shape", () => {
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

runCheck("AUDIT-02", "test_scenarios.json contains all 9 required scenarios", () => {
  const ids = scenariosFile.scenarios.map((s) => s.id);
  const required = [
    "CUST-01",
    "CUST-02",
    "CUST-03",
    "CUST-04",
    "CUST-05",
    "OPS-01",
    "OPS-02",
    "OPS-03",
    "EDGE-01",
  ];
  assert.deepEqual(ids, required);
});

runCheck("AUDIT-03", "sus-calculator.html formula matches QA vectors", () => {
  assert.ok(
    susHtml.includes("sum += (i % 2 === 0) ? (val - 1) : (5 - val);"),
    "Unexpected SUS odd/even formula in sus-calculator.html",
  );
  assert.ok(
    susHtml.includes("sum * 2.5"),
    "Missing 2.5 multiplier in sus-calculator.html",
  );
  for (const fx of susQaFile.fixtures) {
    assert.equal(fx.ratings.length, 10);
    const sum = fx.ratings.reduce(
      (acc, val, i) => acc + (i % 2 === 0 ? val - 1 : 5 - val),
      0,
    );
    const score = +(sum * 2.5).toFixed(1);
    assert.equal(score, fx.score, `Mismatch for ${fx.fixture_id}`);
  }
});

// --- Functional Scenario Checks (Logic Layer) ---

runCheck("CUST-01", "Find on-route station and return 2 clean bowls", () => {
  let state = createInitialState();
  const openOnRoute = state.stations.filter((st) => {
    const eff = getEffectiveStatus(st);
    return (eff === "open" || eff === "near-full") && st.onRoute;
  });
  assert.ok(openOnRoute.some((s) => s.id === "central-market"));

  state = {
    ...state,
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
    returnQuantity: 2,
    prepChecks: { empty: true, lid: true, label: true },
  };
  const { accepted, state: after } = dropOffTransition(state);
  assert.equal(accepted, true);
  assert.equal(getStation(after.stations, "central-market").capacity, 24);
  assert.equal(after.returnsCount, 2);
  assert.equal(after.returnHistory[0].quantity, 2);
  assert.equal(after.returnHistory[0].itemLabel, "LoopBack Bowl");
  assert.deepEqual(after.prepChecks, { empty: false, lid: false, label: false });
});

runCheck("CUST-02", "Reject disposable single-use box", () => {
  const state = {
    ...createInitialState(),
    selectedStationId: "central-market",
    selectedContainerId: "single-use",
    prepChecks: { empty: true, lid: true, label: true },
  };
  const opt = CONTAINER_OPTIONS.find((c) => c.id === "single-use");
  assert.equal(opt.accepted, false);
  assert.match(opt.reason, /stamped LoopBack reusable containers/i);
  const { accepted, state: after } = dropOffTransition(state);
  assert.equal(accepted, false);
  assert.equal(getStation(after.stations, "central-market").capacity, 22);
  assert.equal(after.returnsCount, 0);
});

runCheck("CUST-03", "Prep checklist requires all 3 checks before drop-off", () => {
  const base = {
    ...createInitialState(),
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
  };
  assert.equal(dropOffTransition(base).accepted, false, "0/3 should be blocked");
  assert.equal(
    dropOffTransition({
      ...base,
      prepChecks: { empty: true, lid: true, label: false },
    }).accepted,
    false,
    "2/3 should be blocked",
  );
  assert.equal(
    dropOffTransition({
      ...base,
      prepChecks: { empty: true, lid: true, label: true },
    }).accepted,
    true,
    "3/3 should succeed",
  );
});

runCheck("CUST-04", "Full Metro Plaza recovery and issue report", () => {
  let state = createInitialState();
  const metro = getStation(state.stations, "metro-plaza");
  assert.equal(getEffectiveStatus(metro), "full");
  assert.equal(getStatusLabel(getEffectiveStatus(metro)), "Full");

  const alt = findAlternateOpenStation(state.stations, "metro-plaza");
  assert.ok(alt !== null);
  assert.equal(alt.id, "central-market");

  state = {
    ...state,
    screen: "outcome",
    lastOutcome: { type: "full", stationId: "metro-plaza" },
  };
  const after = reportIssueTransition(
    state,
    "Bin Full / Overflow",
    "Bin is full; unable to insert container.",
  );
  assert.equal(after.issues.length, 2);
  assert.equal(after.lastReportedIssue.id, "ISS-900");
  assert.equal(
    after.issues.find((i) => i.id === "ISS-101").resolved,
    false,
  );
});

runCheck("CUST-05", "Closed Hostel Block B recovery and custom reminder", () => {
  const state = createInitialState();
  const hostel = getStation(state.stations, "hostel-b");
  assert.equal(getEffectiveStatus(hostel), "closed");
  const alt = findAlternateOpenStation(state.stations, "hostel-b");
  assert.equal(alt.id, "central-market");

  assert.ok(REMINDER_TRIGGERS.includes("Custom day & time"));
  assert.ok(DAY_OPTIONS.includes("Saturday"));

  const updated = {
    ...state,
    reminder: {
      ...state.reminder,
      enabled: true,
      paused: false,
      trigger: "Custom day & time",
      customDay: "Saturday",
      customTime: "18:30",
      stationId: alt.id,
    },
  };
  assert.equal(updated.reminder.enabled, true);
  assert.equal(updated.reminder.customDay, "Saturday");
  assert.equal(updated.reminder.customTime, "18:30");
  assert.equal(updated.reminder.stationId, "central-market");
});

runCheck("OPS-01", "Operator KPIs show 4 stations, 1 full, ISS-101 open", () => {
  const state = createInitialState();
  assert.equal(state.stations.length, 4);
  const fullStations = state.stations.filter(
    (s) => getEffectiveStatus(s) === "full",
  );
  assert.equal(fullStations.length, 1);
  assert.equal(fullStations[0].id, "metro-plaza");
  const openIssues = state.issues.filter((i) => !i.resolved);
  assert.equal(openIssues.length, 1);
  assert.equal(openIssues[0].id, "ISS-101");
});

runCheck("OPS-02", "Log collection reopens Metro Plaza Exit at 0/40", () => {
  const state = createInitialState();
  const after = operatorActionTransition(state, "metro-plaza", "collect");
  const metro = getStation(after.stations, "metro-plaza");
  assert.equal(metro.capacity, 0);
  assert.equal(getCapacityPct(metro), 0);
  assert.equal(getEffectiveStatus(metro), "open");
});

runCheck("OPS-03", "Resolve ISS-101 updates Open/Done/All counts", () => {
  const state = createInitialState();
  const after = resolveIssueTransition(state, "ISS-101");
  const open = after.issues.filter((i) => !i.resolved);
  const done = after.issues.filter((i) => i.resolved);
  assert.equal(open.length, 0);
  assert.equal(done.length, 1);
  assert.equal(done[0].id, "ISS-101");
  assert.equal(after.issues.length, 1);
});

runCheck("EDGE-01", "Quantity capped at remaining slots; never exceeds maxCapacity", () => {
  let state = createInitialState();
  state = {
    ...state,
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
    returnQuantity: 5,
    prepChecks: { empty: true, lid: true, label: true },
    stations: state.stations.map((s) =>
      s.id === "central-market" ? { ...s, capacity: 38, maxCapacity: 40 } : s,
    ),
  };
  const { accepted, state: after } = dropOffTransition(state);
  assert.equal(accepted, true);
  const cm = getStation(after.stations, "central-market");
  assert.equal(cm.capacity, 40);
  assert.equal(after.returnsCount, 2);
  assert.equal(getEffectiveStatus(cm), "full");

  // Guard check: attempting another drop-off on now-full station must be rejected
  const blocked = dropOffTransition({
    ...after,
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
    returnQuantity: 1,
    prepChecks: { empty: true, lid: true, label: true },
  });
  assert.equal(blocked.accepted, false);
  assert.equal(blocked.state.returnsCount, 2);
  assert.equal(getStation(blocked.state.stations, "central-market").capacity, 40);
});

const failed = results.filter((r) => r.status === "FAIL").length;
console.log(`\nSummary: ${results.length - failed} passed, ${failed} failed (total ${results.length}).`);
if (failed > 0) process.exit(1);
