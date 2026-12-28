export type StationStatus = "open" | "full" | "closed";
export type EffectiveStatus = "open" | "near-full" | "full" | "closed";

export type ScreenId =
  | "discover"
  | "station"
  | "outcome"
  | "reminders"
  | "operator";

export type UserRole = "user" | "operator";
export type StationFilter = "all" | "open" | "route";

export interface Station {
  id: string;
  name: string;
  location: string;
  distance: string;
  routeTag: string;
  onRoute: boolean;
  hours: string;
  capacity: number;
  maxCapacity: number;
  status: StationStatus;
  operatorName: string;
  operatorPhone: string;
  nextCollection: string;
  accepted: string[];
}

export interface IssueReport {
  id: string;
  stationId: string;
  stationName: string;
  type: string;
  note: string;
  createdAt: string;
  resolved: boolean;
}

export interface ContainerOption {
  id: string;
  label: string;
  hint: string;
  accepted: boolean;
  reason?: string;
}

export interface PrepChecks {
  empty: boolean;
  lid: boolean;
  label: boolean;
}

export interface ReturnOutcome {
  type: "success" | "full" | "closed";
  stationId: string;
  code?: string;
  itemLabel?: string;
  quantity?: number;
}

export interface ReturnRecord {
  code: string;
  stationId: string;
  stationName: string;
  itemLabel: string;
  quantity: number;
  createdAt: string;
}

export interface ReminderSettings {
  enabled: boolean;
  trigger: string;
  customDay: string;
  customTime: string;
  stationId: string;
  channel: string;
  paused: boolean;
}

export interface AppState {
  screen: ScreenId;
  role: UserRole;
  filter: StationFilter;
  selectedStationId: string;
  selectedContainerId: string;
  returnQuantity: number;
  simulateFull: boolean;
  prepChecks: PrepChecks;
  lastOutcome: ReturnOutcome | null;
  lastReportedIssue: IssueReport | null;
  returnHistory: ReturnRecord[];
  stations: Station[];
  issues: IssueReport[];
  returnsCount: number;
  reminder: ReminderSettings;
}
