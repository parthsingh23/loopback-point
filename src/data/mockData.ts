import type {
  AppState,
  ContainerOption,
  IssueReport,
  Station,
} from "@/types/loopback";

export const STORAGE_KEY = "loopback_point_prototype_v2";

export const DEFAULT_STATIONS: Station[] = [
  {
    id: "central-market",
    name: "Central Market Grocery",
    location: "Main entrance, beside checkout counter",
    distance: "2 min walk (160 m)",
    routeTag: "On grocery route",
    onRoute: true,
    hours: "7:00 AM – 10:00 PM",
    capacity: 22,
    maxCapacity: 40,
    status: "open",
    operatorName: "FreshMart Store Desk",
    operatorPhone: "+91 98300 00112",
    nextCollection: "Today, 6:30 PM",
    accepted: ["LoopBack Bowls", "LoopBack Cups", "Partner Grocery Crates"],
  },
  {
    id: "campus-north",
    name: "Campus North Gate",
    location: "Covered walkway near security booth",
    distance: "4 min walk (310 m)",
    routeTag: "On campus route",
    onRoute: true,
    hours: "6:30 AM – 9:30 PM",
    capacity: 33,
    maxCapacity: 40,
    status: "open",
    operatorName: "Campus Green Desk",
    operatorPhone: "+91 98300 00245",
    nextCollection: "Today, 5:00 PM",
    accepted: ["LoopBack Bowls", "LoopBack Cups"],
  },
  {
    id: "metro-plaza",
    name: "Metro Plaza Exit",
    location: "East exit ramp, next to bicycle rack",
    distance: "5 min walk (420 m)",
    routeTag: "Near transit",
    onRoute: false,
    hours: "6:00 AM – 11:00 PM",
    capacity: 40,
    maxCapacity: 40,
    status: "full",
    operatorName: "Transit Partner Kiosk",
    operatorPhone: "+91 98300 00389",
    nextCollection: "Scheduled · Today, 7:15 PM",
    accepted: ["LoopBack Bowls", "LoopBack Cups", "Partner Grocery Crates"],
  },
  {
    id: "hostel-b",
    name: "Hostel Block B Lobby",
    location: "Ground floor beside water station",
    distance: "7 min walk (540 m)",
    routeTag: "Residential",
    onRoute: false,
    hours: "8:00 AM – 8:00 PM",
    capacity: 14,
    maxCapacity: 30,
    status: "closed",
    operatorName: "Hostel Warden Office",
    operatorPhone: "+91 98300 00417",
    nextCollection: "Tomorrow, 9:00 AM",
    accepted: ["LoopBack Bowls", "LoopBack Cups"],
  },
];

export const DEFAULT_ISSUES: IssueReport[] = [
  {
    id: "ISS-101",
    stationId: "metro-plaza",
    stationName: "Metro Plaza Exit",
    type: "Bin Full / Overflow",
    note: "Top slot is completely full — redirected to Central Market Grocery.",
    createdAt: "10 mins ago",
    resolved: false,
  },
];

export const CONTAINER_OPTIONS: ContainerOption[] = [
  {
    id: "bowl",
    label: "LoopBack Bowl",
    hint: "Stamped reusable meal bowl",
    accepted: true,
  },
  {
    id: "cup",
    label: "LoopBack Cup",
    hint: "Stamped beverage cup",
    accepted: true,
  },
  {
    id: "single-use",
    label: "Single-use Box",
    hint: "Disposable plastic/foil",
    accepted: false,
    reason:
      "This station accepts only stamped LoopBack reusable containers. Please place disposable items in regular recycling or waste instead.",
  },
  {
    id: "unrinsed",
    label: "Un-rinsed Container",
    hint: "Contains food scraps/liquid",
    accepted: false,
    reason:
      "To keep the return station clean and hygienic, please empty and lightly rinse your container before dropping it off.",
  },
];

export const REMINDER_TRIGGERS = [
  "Next grocery trip",
  "Tomorrow morning",
  "Weekend errand",
  "Custom day & time",
] as const;

export const DAY_OPTIONS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const ACCEPTED_ITEM_FILTERS = [
  "All Items",
  "LoopBack Bowls",
  "LoopBack Cups",
  "Partner Grocery Crates",
] as const;

export function createInitialState(): AppState {
  return {
    screen: "discover",
    role: "user",
    filter: "all",
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
    returnQuantity: 1,
    simulateFull: false,
    prepChecks: {
      empty: false,
      lid: false,
      label: false,
    },
    lastOutcome: null,
    lastReportedIssue: null,
    returnHistory: [],
    stations: structuredClone(DEFAULT_STATIONS),
    issues: structuredClone(DEFAULT_ISSUES),
    returnsCount: 0,
    reminder: {
      enabled: false,
      trigger: "Next grocery trip",
      customDay: "Saturday",
      customTime: "18:30",
      stationId: "central-market",
      channel: "In-app preview",
      paused: false,
    },
  };
}
