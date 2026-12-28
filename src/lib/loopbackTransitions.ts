import { CONTAINER_OPTIONS } from "../data/mockData.ts";
import { getEffectiveStatus, getStation } from "./stations.ts";
import type {
  AppState,
  IssueReport,
  Station,
  StationFilter,
} from "../types/loopback.ts";

export type OperatorAction = "collect" | "full" | "closed" | "open";
export type IssueFilter = "open" | "resolved" | "all";

export interface DropOffResult {
  state: AppState;
  accepted: boolean;
  reason?: string;
  toastMessage?: string;
}

export interface OperatorActionResult {
  state: AppState;
  toastMessage: string;
}

export interface TogglePauseResult {
  state: AppState;
  nextPaused: boolean;
}

export function validateDropOff(state: AppState): {
  valid: boolean;
  reason?: string;
} {
  const target = getStation(state.stations, state.selectedStationId);
  const eff = state.simulateFull ? "full" : getEffectiveStatus(target);

  if (eff === "full") {
    return { valid: false, reason: "Station is full." };
  }
  if (eff === "closed") {
    return { valid: false, reason: "Station is closed." };
  }

  const item =
    CONTAINER_OPTIONS.find((c) => c.id === state.selectedContainerId) ??
    CONTAINER_OPTIONS[0];
  if (!item.accepted) {
    return {
      valid: false,
      reason: item.reason ?? `${item.label} is not accepted.`,
    };
  }

  const allPrepChecked =
    state.prepChecks.empty && state.prepChecks.lid && state.prepChecks.label;
  if (!allPrepChecked) {
    return { valid: false, reason: "All three preparation checks are required." };
  }

  if (target.maxCapacity - target.capacity <= 0) {
    return { valid: false, reason: "Station has no remaining capacity." };
  }

  return { valid: true };
}

export function applyDropOff(
  state: AppState,
  opts?: { code?: string; createdAt?: string },
): DropOffResult {
  const check = validateDropOff(state);
  if (!check.valid) {
    return { state, accepted: false, reason: check.reason };
  }

  const target = getStation(state.stations, state.selectedStationId);
  const item =
    CONTAINER_OPTIONS.find((c) => c.id === state.selectedContainerId) ??
    CONTAINER_OPTIONS[0];
  const remaining = target.maxCapacity - target.capacity;
  const qty = Math.max(1, Math.min(Math.floor(state.returnQuantity), remaining));
  const nextCapacity = Math.min(target.maxCapacity, target.capacity + qty);
  const nextStatus =
    nextCapacity >= target.maxCapacity ? "full" : target.status;

  const code = opts?.code ?? `LB-${Math.floor(1000 + Math.random() * 9000)}`;
  const createdAt =
    opts?.createdAt ??
    new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  return {
    accepted: true,
    toastMessage: `${qty} × ${item.label} logged at ${target.name}`,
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
          createdAt,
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

export function applyReportIssue(
  state: AppState,
  type: string,
  note: string,
  opts?: { id?: string; createdAt?: string },
): { state: AppState; issue: IssueReport } {
  const st = getStation(
    state.stations,
    state.lastOutcome?.stationId ?? state.selectedStationId,
  );
  const newIssue: IssueReport = {
    id: opts?.id ?? `ISS-${Math.floor(102 + Math.random() * 890)}`,
    stationId: st.id,
    stationName: st.name,
    type,
    note: note.trim() || "Reported by user during return attempt.",
    createdAt: opts?.createdAt ?? "Just now",
    resolved: false,
  };

  return {
    issue: newIssue,
    state: {
      ...state,
      lastReportedIssue: newIssue,
      issues: [newIssue, ...state.issues],
    },
  };
}

export function applyResolveIssue(state: AppState, issueId: string): AppState {
  return {
    ...state,
    issues: state.issues.map((iss) =>
      iss.id === issueId ? { ...iss, resolved: true } : iss,
    ),
  };
}

export function applyOperatorAction(
  state: AppState,
  stationId: string,
  action: OperatorAction,
): OperatorActionResult {
  const target = getStation(state.stations, stationId);
  let toastMessage = "";

  const stations = state.stations.map((st) => {
    if (st.id !== stationId) return st;
    if (action === "collect") {
      toastMessage = `${target.name} emptied & set Open`;
      return {
        ...st,
        capacity: 0,
        status: "open" as const,
        nextCollection: "Just emptied · Next tomorrow",
      };
    }
    if (action === "full") {
      toastMessage = `${target.name} marked Full`;
      return { ...st, capacity: st.maxCapacity, status: "full" as const };
    }
    if (action === "closed") {
      toastMessage = `${target.name} set Closed`;
      return { ...st, status: "closed" as const };
    }
    toastMessage = `${target.name} reopened`;
    return {
      ...st,
      status: "open" as const,
      capacity:
        st.capacity >= st.maxCapacity
          ? Math.max(0, st.maxCapacity - 10)
          : st.capacity,
    };
  });

  return {
    toastMessage,
    state: { ...state, stations },
  };
}

export function applySaveReminder(
  state: AppState,
  stationId: string,
  customTime: string,
  customDay?: string,
): AppState {
  return {
    ...state,
    reminder: {
      ...state.reminder,
      enabled: true,
      paused: false,
      stationId,
      customDay: customDay ?? state.reminder.customDay,
      customTime: customTime || "18:30",
    },
  };
}

export function applyTogglePauseReminder(state: AppState): TogglePauseResult {
  const nextPaused = !state.reminder.paused;
  return {
    nextPaused,
    state: {
      ...state,
      reminder: { ...state.reminder, paused: nextPaused },
    },
  };
}

export function applyDeleteReminder(state: AppState): AppState {
  return {
    ...state,
    reminder: { ...state.reminder, enabled: false, paused: false },
  };
}

export function filterStations(
  stations: Station[],
  opts: {
    filter: StationFilter;
    itemFilter?: string;
    searchQuery?: string;
  },
): Station[] {
  const itemFilter = opts.itemFilter ?? "All Items";
  const normalizedQuery = (opts.searchQuery ?? "").trim().toLowerCase();

  return stations.filter((st) => {
    const eff = getEffectiveStatus(st);
    if (opts.filter === "open" && eff !== "open" && eff !== "near-full") {
      return false;
    }
    if (opts.filter === "route" && !st.onRoute) return false;
    if (itemFilter !== "All Items" && !st.accepted.includes(itemFilter)) {
      return false;
    }
    if (normalizedQuery) {
      const hay = `${st.name} ${st.location} ${st.routeTag}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });
}

export function filterIssues(
  issues: IssueReport[],
  issueFilter: IssueFilter,
): IssueReport[] {
  return issues.filter((iss) => {
    if (issueFilter === "open") return !iss.resolved;
    if (issueFilter === "resolved") return iss.resolved;
    return true;
  });
}

export function getOperatorKpis(stations: Station[], issues: IssueReport[]) {
  const openStationsCount = stations.filter((s) => {
    const eff = getEffectiveStatus(s);
    return eff === "open" || eff === "near-full";
  }).length;
  const fullCount = stations.filter(
    (s) => getEffectiveStatus(s) === "full",
  ).length;
  const openIssuesCount = issues.filter((i) => !i.resolved).length;
  const resolvedIssuesCount = issues.length - openIssuesCount;

  return {
    totalStations: stations.length,
    openStationsCount,
    fullCount,
    openIssuesCount,
    resolvedIssuesCount,
  };
}
