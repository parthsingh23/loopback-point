import type {
  IssueItem,
  IssueType,
  OperatorOverview,
  ReminderItem,
  ReminderTrigger,
  ReturnOutcome,
  ReturnPayload,
  Station,
  StationStatus,
} from "./types";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const REQUEST_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (res.status === 204) {
      return undefined as T;
    }

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail =
        typeof body?.detail === "string"
          ? body.detail
          : Array.isArray(body?.detail)
          ? "Please check your input and try again."
          : "Request failed. Please try again.";
      throw new ApiError(detail, res.status);
    }

    return body as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError("Request timed out. Is the API server running?", 408);
    }
    throw new ApiError("Unable to reach the LoopBack API server.", 0);
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  getStations: (filter: "all" | "open" | "route" = "all") =>
    request<Station[]>(`/api/stations?filter=${encodeURIComponent(filter)}`),

  getStation: (id: string) =>
    request<Station>(`/api/stations/${encodeURIComponent(id)}`),

  getAlternateStation: (id: string) =>
    request<Station | null>(`/api/stations/${encodeURIComponent(id)}/alternate`),

  submitReturn: (stationId: string, payload: ReturnPayload) =>
    request<ReturnOutcome>(`/api/stations/${encodeURIComponent(stationId)}/returns`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  reportIssue: (station_id: string, issue_type: IssueType, note: string) =>
    request<IssueItem>("/api/issues", {
      method: "POST",
      body: JSON.stringify({ station_id, issue_type, note }),
    }),

  getReminders: () => request<ReminderItem[]>("/api/reminders"),

  createReminder: (
    station_id: string,
    trigger_label: ReminderTrigger,
    preferred_time: string
  ) =>
    request<ReminderItem>("/api/reminders", {
      method: "POST",
      body: JSON.stringify({ station_id, trigger_label, preferred_time }),
    }),

  updateReminder: (
    id: string,
    patch: Partial<{
      station_id: string;
      trigger_label: ReminderTrigger;
      preferred_time: string;
      paused: boolean;
    }>
  ) =>
    request<ReminderItem>(`/api/reminders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),

  deleteReminder: (id: string) =>
    request<void>(`/api/reminders/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  operatorLogin: (passcode: string) =>
    request<{ token: string; expires_in: number; role: "operator" }>(
      "/api/operator/session",
      {
        method: "POST",
        body: JSON.stringify({ passcode }),
      }
    ),

  getOperatorOverview: (token: string) =>
    request<OperatorOverview>("/api/operator/overview", {
      headers: { Authorization: `Bearer ${token}` },
    }),

  getOperatorIssues: (token: string) =>
    request<IssueItem[]>("/api/operator/issues", {
      headers: { Authorization: `Bearer ${token}` },
    }),

  updateStationStatus: (token: string, stationId: string, status: StationStatus) =>
    request<Station>(
      `/api/operator/stations/${encodeURIComponent(stationId)}/status`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      }
    ),

  logCollection: (token: string, stationId: string) =>
    request<Station>(
      `/api/operator/stations/${encodeURIComponent(stationId)}/collect`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }
    ),

  resolveIssue: (token: string, issueId: string) =>
    request<IssueItem>(
      `/api/operator/issues/${encodeURIComponent(issueId)}/resolve`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      }
    ),
};
