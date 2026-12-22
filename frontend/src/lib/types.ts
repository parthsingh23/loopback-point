export type StationStatus = "open" | "full" | "closed";
export type EffectiveStatus = "open" | "near_full" | "full" | "closed";
export type ContainerType = "bowl" | "cup" | "crate" | "single_use" | "unrinsed";
export type IssueType = "bin_full" | "closed_early" | "signage_unclear" | "other";
export type ReminderTrigger =
  | "Next grocery trip"
  | "Tomorrow morning"
  | "Weekend errand"
  | "Custom time";

export interface Station {
  id: string;
  name: string;
  location: string;
  distance_label: string;
  distance_meters: number;
  route_tag: string;
  on_route: boolean;
  hours: string;
  capacity: number;
  max_capacity: number;
  capacity_pct: number;
  status: StationStatus;
  effective_status: EffectiveStatus;
  operator_name: string;
  operator_phone: string;
  next_collection: string;
  accepted_types: string[];
  updated_at: string;
}

export interface ReturnPayload {
  container_type: ContainerType;
  is_empty_and_rinsed: boolean;
  lid_included: boolean;
  label_visible: boolean;
}

export interface ReturnOutcome {
  accepted: boolean;
  outcome_type:
    | "success"
    | "rejected_item"
    | "prep_incomplete"
    | "station_full"
    | "station_closed";
  message: string;
  reference_code: string | null;
  station: Station;
  alternate_station: Station | null;
}

export interface IssueItem {
  id: string;
  station_id: string;
  station_name: string;
  issue_type: IssueType;
  note: string;
  resolved: boolean;
  created_at: string;
  resolved_at: string | null;
}

export interface ReminderItem {
  id: string;
  station_id: string;
  station_name: string;
  trigger_label: string;
  preferred_time: string;
  paused: boolean;
  created_at: string;
  updated_at: string;
}

export interface OperatorOverview {
  total_stations: number;
  open_stations: number;
  full_stations: number;
  closed_stations: number;
  open_issues: number;
  total_returns_logged: number;
}
