/* =========================================================
   LoopBack Point — Interactive Prototype (Assignment 6)
   Zero-dependency, offline-ready mock state using localStorage
   ========================================================= */

const STORAGE_KEY = "loopback_point_prototype_v1";

const DEFAULT_STATIONS = [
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
    status: "open", // "open" | "full" | "closed"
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

const DEFAULT_ISSUES = [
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

const CONTAINER_OPTIONS = [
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

function createInitialState() {
  return {
    screen: "discover", // "discover" | "station" | "outcome" | "reminders" | "operator"
    role: "user", // "user" | "operator"
    filter: "all", // "all" | "open" | "route"
    selectedStationId: "central-market",
    selectedContainerId: "bowl",
    simulateFull: false,
    prepChecks: {
      empty: true,
      lid: true,
      label: true,
    },
    lastOutcome: null, // { type: "success" | "full" | "closed", stationId, code, itemLabel, reason }
    stations: JSON.parse(JSON.stringify(DEFAULT_STATIONS)),
    issues: JSON.parse(JSON.stringify(DEFAULT_ISSUES)),
    returnsCount: 1,
    reminder: {
      enabled: false,
      trigger: "Next grocery trip",
      customTime: "18:30",
      stationId: "central-market",
      channel: "In-app preview",
      paused: false,
    },
  };
}

let state = loadState();
let toastTimer = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return {
      ...createInitialState(),
      ...parsed,
      prepChecks: {
        ...createInitialState().prepChecks,
        ...(parsed.prepChecks || {}),
      },
      reminder: {
        ...createInitialState().reminder,
        ...(parsed.reminder || {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted browsing contexts
  }
}

function getStation(id) {
  return state.stations.find((s) => s.id === id) || state.stations[0];
}

function getCapacityPct(station) {
  if (!station.maxCapacity) return 0;
  return Math.min(
    100,
    Math.round((station.capacity / station.maxCapacity) * 100),
  );
}

function getEffectiveStatus(station) {
  if (station.status === "closed") return "closed";
  if (station.status === "full" || station.capacity >= station.maxCapacity)
    return "full";
  if (getCapacityPct(station) >= 80) return "near-full";
  return "open";
}

function statusLabel(eff) {
  if (eff === "open") return "Open";
  if (eff === "near-full") return "Almost Full";
  if (eff === "full") return "Full";
  return "Closed";
}

function findAlternateOpenStation(excludeId) {
  return (
    state.stations.find(
      (s) =>
        s.id !== excludeId &&
        getEffectiveStatus(s) !== "full" &&
        getEffectiveStatus(s) !== "closed",
    ) || null
  );
}

function showToast(message) {
  const bar = document.getElementById("toastBar");
  if (!bar) return;
  bar.textContent = message;
  bar.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    bar.hidden = true;
  }, 2800);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function navigate(screen, opts = {}) {
  state.screen = screen;
  if (screen === "operator") {
    state.role = "operator";
  } else {
    state.role = "user";
  }
  if (opts.stationId) {
    state.selectedStationId = opts.stationId;
  }
  if (typeof opts.simulateFull === "boolean") {
    state.simulateFull = opts.simulateFull;
  }
  if (opts.containerId) {
    state.selectedContainerId = opts.containerId;
  }
  saveState();
  render();
  const vp = document.getElementById("appViewport");
  if (vp) vp.scrollTop = 0;
}

/* ---------- Icons ---------- */
const ICONS = {
  arrowLeft: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
};

/* ---------- Chrome sync ---------- */
function syncChrome() {
  const userBtn = document.getElementById("roleUserBtn");
  const opBtn = document.getElementById("roleOperatorBtn");
  userBtn.classList.toggle("active", state.role === "user");
  opBtn.classList.toggle("active", state.role === "operator");

  document.querySelectorAll("#bottomNav .nav-item").forEach((btn) => {
    const target = btn.dataset.nav;
    const isActive =
      (target === "discover" &&
        ["discover", "station", "outcome"].includes(state.screen)) ||
      target === state.screen;
    btn.classList.toggle("active", isActive);
  });

  const remDot = document.getElementById("reminderDot");
  remDot.hidden = !(state.reminder.enabled && !state.reminder.paused);

  const openIssues = state.issues.filter((i) => !i.resolved).length;
  const issueBadge = document.getElementById("issueBadge");
  issueBadge.hidden = openIssues === 0;
  issueBadge.textContent = String(openIssues);

  document.querySelectorAll("#journeySteps li").forEach((li) => {
    li.classList.toggle("is-active", li.dataset.step === state.screen);
  });
}

/* ---------- Screen 1: Discover Return Points ---------- */
function renderDiscover() {
  const filtered = state.stations.filter((st) => {
    const eff = getEffectiveStatus(st);
    if (state.filter === "open") return eff === "open" || eff === "near-full";
    if (state.filter === "route") return st.onRoute;
    return true;
  });

  const activeRemStation = getStation(state.reminder.stationId);

  const cardsHtml = filtered.length
    ? filtered
        .map((st) => {
          const eff = getEffectiveStatus(st);
          const pct = getCapacityPct(st);
          const unavailable = eff === "full" || eff === "closed";
          const fillClass =
            eff === "open"
              ? "fill-open"
              : eff === "near-full"
                ? "fill-near-full"
                : "fill-full";
          return `
            <button type="button" class="station-card ${unavailable ? "is-unavailable" : ""}" data-open-station="${st.id}">
              <div class="station-top">
                <div>
                  <h3 class="station-name">${escapeHtml(st.name)}</h3>
                  <p class="station-meta">${escapeHtml(st.distance)} · ${escapeHtml(st.hours)}</p>
                </div>
                <span class="status-pill status-${eff}">${statusLabel(eff)}</span>
              </div>
              <div class="capacity-wrap">
                <div class="capacity-label">
                  <span>Capacity: ${st.capacity}/${st.maxCapacity} slots</span>
                  <span>${pct}% full</span>
                </div>
                <div class="capacity-track">
                  <div class="capacity-fill ${fillClass}" style="width: ${pct}%"></div>
                </div>
              </div>
              <div class="route-tags">
                <span class="tag ${st.onRoute ? "tag-route" : ""}">${escapeHtml(st.routeTag)}</span>
                <span class="tag">${unavailable ? "Tap for alternate point" : "Bowls & Cups"}</span>
              </div>
            </button>
          `;
        })
        .join("")
    : `
      <div class="empty-state">
        <p style="margin:0 0 10px;"><strong>No stations match this filter.</strong></p>
        <button type="button" class="btn-secondary" id="resetFilterBtn" style="width:auto;padding:8px 14px;">Show all return points</button>
      </div>
    `;

  return `
    <div class="screen-intro">
      <div class="screen-eyebrow">Screen 1 · Discover</div>
      <h2 class="screen-title">Nearby LoopBack Points</h2>
      <p class="screen-desc">Return your empty container along a trip you are already making.</p>
    </div>

    <div class="info-strip">
      ${ICONS.shield}
      <span><strong>No app or account needed.</strong> Walk up, check the label, and drop off.</span>
    </div>

    ${
      state.reminder.enabled
        ? `
      <div class="reminder-strip">
        <div>
          <strong>Reminder ${state.reminder.paused ? "paused" : "active"}: ${escapeHtml(state.reminder.trigger)}</strong>
          <span>Linked to ${escapeHtml(activeRemStation.name)}</span>
        </div>
        <button type="button" class="link-btn" data-nav-shortcut="reminders">Edit</button>
      </div>
    `
        : ""
    }

    <div class="chip-row" role="tablist" aria-label="Filter return points">
      <button type="button" class="chip ${state.filter === "all" ? "active" : ""}" data-filter="all">All (${state.stations.length})</button>
      <button type="button" class="chip ${state.filter === "open" ? "active" : ""}" data-filter="open">Open Now</button>
      <button type="button" class="chip ${state.filter === "route" ? "active" : ""}" data-filter="route">On My Route</button>
    </div>

    <div class="card-stack">
      ${cardsHtml}
    </div>
  `;
}

/* ---------- Screen 2: Station Guide & Eligibility Check ---------- */
function renderStation() {
  const st = getStation(state.selectedStationId);
  const eff = state.simulateFull ? "full" : getEffectiveStatus(st);
  const isUnavailable = eff === "full" || eff === "closed";
  const pct = state.simulateFull ? 100 : getCapacityPct(st);
  const fillClass =
    eff === "open"
      ? "fill-open"
      : eff === "near-full"
        ? "fill-near-full"
        : "fill-full";

  const selectedItem =
    CONTAINER_OPTIONS.find((c) => c.id === state.selectedContainerId) ||
    CONTAINER_OPTIONS[0];
  const allPrepChecked =
    state.prepChecks.empty && state.prepChecks.lid && state.prepChecks.label;
  const canDropOff = !isUnavailable && selectedItem.accepted && allPrepChecked;

  const optionsHtml = CONTAINER_OPTIONS.map((item) => {
    const isSelected = item.id === selectedItem.id;
    const cls = isSelected
      ? item.accepted
        ? "selected-ok"
        : "selected-bad"
      : "";
    return `
      <button type="button" class="item-option ${cls}" data-container="${item.id}">
        <strong>${escapeHtml(item.label)}</strong>
        <span>${escapeHtml(item.hint)}</span>
      </button>
    `;
  }).join("");

  return `
    <button type="button" class="back-link" data-nav-shortcut="discover">
      ${ICONS.arrowLeft} Back to Return Points
    </button>

    <div class="screen-intro">
      <div class="screen-eyebrow">Screen 2 · Check &amp; Prepare</div>
      <div class="station-top">
        <h2 class="screen-title">${escapeHtml(st.name)}</h2>
        <span class="status-pill status-${eff}">${statusLabel(eff)}</span>
      </div>
      <p class="screen-desc">${escapeHtml(st.location)}</p>
    </div>

    <div class="simulate-row">
      <label for="simulateFullToggle">
        <input type="checkbox" id="simulateFullToggle" ${state.simulateFull ? "checked" : ""} />
        Simulate bin becoming full
      </label>
      <span>Demo toggle</span>
    </div>

    <div class="surface-card">
      <div class="capacity-label">
        <span><strong>Current Capacity:</strong> ${state.simulateFull ? st.maxCapacity : st.capacity}/${st.maxCapacity} slots</span>
        <span>${pct}%</span>
      </div>
      <div class="capacity-track">
        <div class="capacity-fill ${fillClass}" style="width: ${pct}%"></div>
      </div>
      <div class="info-grid">
        <div class="info-cell">
          <div class="k">Hours</div>
          <div class="v">${escapeHtml(st.hours)}</div>
        </div>
        <div class="info-cell">
          <div class="k">Next Collection</div>
          <div class="v">${escapeHtml(st.nextCollection)}</div>
        </div>
        <div class="info-cell">
          <div class="k">Site Operator</div>
          <div class="v">${escapeHtml(st.operatorName)}</div>
        </div>
        <div class="info-cell">
          <div class="k">Help Line</div>
          <div class="v">${escapeHtml(st.operatorPhone)}</div>
        </div>
      </div>
    </div>

    ${
      isUnavailable
        ? `
      <div class="callout callout-red">
        <strong>This station cannot accept returns right now (${statusLabel(eff)}).</strong>
        To prevent overflow and lost containers, drop-off is paused until the next collection. Continue below to see the nearest open alternate point.
      </div>
      <button type="button" class="btn-danger-outline" id="goRecoveryBtn">
        Find Alternate Return Point
      </button>
    `
        : `
      <div class="surface-card">
        <h3 class="card-title">1. What are you returning?</h3>
        <div class="item-selector">
          ${optionsHtml}
        </div>
      </div>

      ${
        !selectedItem.accepted
          ? `
        <div class="callout callout-amber">
          <strong>Not accepted right now: ${escapeHtml(selectedItem.label)}</strong>
          ${escapeHtml(selectedItem.reason)}
        </div>
      `
          : `
        <div class="surface-card">
          <h3 class="card-title">2. Quick return check</h3>
          <div class="check-list">
            <label class="check-row">
              <input type="checkbox" data-prep="empty" ${state.prepChecks.empty ? "checked" : ""} />
              <span>Container is empty and lightly rinsed</span>
            </label>
            <label class="check-row">
              <input type="checkbox" data-prep="lid" ${state.prepChecks.lid ? "checked" : ""} />
              <span>Lid is removed or nested with the container</span>
            </label>
            <label class="check-row">
              <input type="checkbox" data-prep="label" ${state.prepChecks.label ? "checked" : ""} />
              <span>LoopBack return label is visible</span>
            </label>
          </div>
        </div>
      `
      }

      ${
        selectedItem.accepted && !allPrepChecked
          ? `
        <div class="callout callout-amber">
          <strong>Almost ready!</strong> Tick all three checks above to confirm your container is ready for drop-off.
        </div>
      `
          : ""
      }

      <button type="button" class="btn-primary" id="dropOffBtn" ${canDropOff ? "" : "disabled"}>
        Drop Off Container at Slot
      </button>
    `
    }
  `;
}

/* ---------- Screen 3: Return Confirmation / Recovery ---------- */
function renderOutcome() {
  const outcome = state.lastOutcome;
  if (!outcome) {
    return renderDiscover();
  }

  const st = getStation(outcome.stationId);

  if (outcome.type === "success") {
    return `
      <div class="screen-eyebrow" style="margin-bottom:8px;">Screen 3 · Outcome</div>
      <div class="outcome-hero hero-success">
        <div class="hero-icon">${ICONS.check}</div>
        <h2 class="hero-title">Return Accepted!</h2>
        <p class="hero-sub">Your <strong>${escapeHtml(outcome.itemLabel)}</strong> was logged at ${escapeHtml(st.name)}. Continue your trip without carrying an empty container.</p>
        <div class="receipt-code">Ref: ${escapeHtml(outcome.code)}</div>
      </div>

      <div class="surface-card">
        <h3 class="card-title">Return Summary</h3>
        <div class="info-grid">
          <div class="info-cell">
            <div class="k">Station</div>
            <div class="v">${escapeHtml(st.name)}</div>
          </div>
          <div class="info-cell">
            <div class="k">Bin Updated</div>
            <div class="v">${st.capacity}/${st.maxCapacity} slots</div>
          </div>
          <div class="info-cell">
            <div class="k">Session Returns</div>
            <div class="v">${state.returnsCount} container${state.returnsCount === 1 ? "" : "s"}</div>
          </div>
          <div class="info-cell">
            <div class="k">Next Pickup</div>
            <div class="v">${escapeHtml(st.nextCollection)}</div>
          </div>
        </div>
      </div>

      <div class="btn-row">
        <button type="button" class="btn-primary" data-nav-shortcut="discover">Done · Back to Return Points</button>
        <div class="btn-row-inline">
          <button type="button" class="btn-secondary" data-nav-shortcut="station">Return Another</button>
          <button type="button" class="btn-secondary" data-nav-shortcut="reminders">Set Reminder</button>
        </div>
      </div>
    `;
  }

  // Unexpected Situation / Recovery Path (Full or Closed Station)
  const alt = findAlternateOpenStation(st.id);
  const reasonLabel =
    outcome.type === "closed" ? "Temporarily Closed" : "Station Full";

  return `
    <div class="screen-eyebrow" style="margin-bottom:8px;">Screen 3 · Recovery Path</div>
    <div class="outcome-hero hero-error">
      <div class="hero-icon">${ICONS.alert}</div>
      <h2 class="hero-title">${reasonLabel} — Not Accepted</h2>
      <p class="hero-sub">
        <strong>${escapeHtml(st.name)}</strong> cannot take returns right now. Do <strong>not</strong> leave your container outside the bin.
      </p>
    </div>

    ${
      alt
        ? `
      <div class="surface-card">
        <h3 class="card-title">Nearest Open Alternate Point</h3>
        <div class="station-top">
          <div>
            <h4 class="station-name" style="font-size:0.95rem;">${escapeHtml(alt.name)}</h4>
            <p class="station-meta">${escapeHtml(alt.distance)} · ${escapeHtml(alt.hours)}</p>
          </div>
          <span class="status-pill status-${getEffectiveStatus(alt)}">${statusLabel(getEffectiveStatus(alt))}</span>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-primary" id="routeAltBtn" data-alt-id="${alt.id}">
            Route to ${escapeHtml(alt.name)}
          </button>
        </div>
      </div>
    `
        : `
      <div class="callout callout-amber">
        <strong>All nearby pilot points are currently unavailable.</strong>
        Please keep your container and set a follow-up reminder below.
      </div>
    `
    }

    <div class="surface-card">
      <h3 class="card-title">Report Issue to Operator</h3>
      <p class="screen-desc" style="margin:0 0 10px;">
        Notify <strong>${escapeHtml(st.operatorName)}</strong> (${escapeHtml(st.operatorPhone)}). This appears live in the <em>Operator</em> tab.
      </p>
      <form id="issueForm">
        <div class="field-group">
          <label class="field-label" for="issueType">What happened?</label>
          <select class="select-control" id="issueType">
            <option value="Bin Full / Overflow">Bin is full / cannot close slot</option>
            <option value="Station Closed Early">Station locked or closed during open hours</option>
            <option value="Signage Unclear">Signage damaged or unclear</option>
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="issueNote">Optional note</label>
          <textarea class="textarea-control" id="issueNote" placeholder="e.g., Slot looks jammed near east exit"></textarea>
        </div>
        <button type="submit" class="btn-secondary">Send Report to Operator</button>
      </form>
    </div>

    <div class="btn-row">
      <button type="button" class="btn-secondary" id="recoveryReminderBtn">Set Follow-up Reminder for Next Trip</button>
      <button type="button" class="back-link" style="justify-content:center;" data-nav-shortcut="discover">${ICONS.arrowLeft} Back to all return points</button>
    </div>
  `;
}

/* ---------- Screen 4: Optional Opt-In Reminder ---------- */
function renderReminders() {
  const rem = state.reminder;
  const st = getStation(rem.stationId);
  const triggers = [
    "Next grocery trip",
    "Tomorrow morning",
    "Weekend errand",
    "Custom day & time",
  ];

  return `
    <div class="screen-intro">
      <div class="screen-eyebrow">Screen 4 · Optional Reminder</div>
      <h2 class="screen-title">Routine Return Reminder</h2>
      <p class="screen-desc">Completely optional and opt-in. Pair your return with a trip you already plan to take.</p>
    </div>

    <div class="info-strip">
      ${ICONS.shield}
      <span><strong>Privacy note:</strong> No phone number or login is stored in this demo. Notifications are previewed locally.</span>
    </div>

    ${
      rem.enabled
        ? `
      <div class="callout ${rem.paused ? "callout-amber" : "callout-green"}">
        <strong>${rem.paused ? "Reminder is paused" : "Reminder saved!"}</strong>
        Mock preview: <em>"Don't forget your rinsed container on your <strong>${escapeHtml(rem.trigger)}</strong> near <strong>${escapeHtml(st.name)}</strong> (${escapeHtml(rem.customTime)})."</em>
      </div>
    `
        : ""
    }

    <form class="surface-card" id="reminderForm">
      <div class="field-group">
        <label class="field-label">When should we remind you?</label>
        <div class="radio-pills">
          ${triggers
            .map(
              (t) => `
            <button type="button" class="radio-pill ${rem.trigger === t ? "active" : ""}" data-trigger="${escapeHtml(t)}">${escapeHtml(t)}</button>
          `,
            )
            .join("")}
        </div>
      </div>

      <div class="field-group">
        <label class="field-label" for="remStation">Preferred LoopBack Point</label>
        <select class="select-control" id="remStation">
          ${state.stations
            .map(
              (s) =>
                `<option value="${s.id}" ${s.id === rem.stationId ? "selected" : ""}>${escapeHtml(s.name)} (${escapeHtml(s.distance)})</option>`,
            )
            .join("")}
        </select>
      </div>

      <div class="field-group">
        <label class="field-label" for="remTime">Preferred Time</label>
        <input type="time" class="input-control" id="remTime" value="${escapeHtml(rem.customTime)}" />
      </div>

      <div class="btn-row">
        <button type="submit" class="btn-primary">${rem.enabled ? "Update Reminder" : "Save Optional Reminder"}</button>
        ${
          rem.enabled
            ? `
          <div class="btn-row-inline">
            <button type="button" class="btn-secondary" id="togglePauseRemBtn">${rem.paused ? "Resume" : "Pause"}</button>
            <button type="button" class="btn-danger-outline" id="deleteRemBtn">Opt Out</button>
          </div>
        `
            : ""
        }
      </div>
    </form>
  `;
}

/* ---------- Screen 5: Operator Dashboard ---------- */
function renderOperator() {
  const fullCount = state.stations.filter(
    (s) => getEffectiveStatus(s) === "full",
  ).length;
  const openIssues = state.issues.filter((i) => !i.resolved);

  const stationsHtml = state.stations
    .map((st) => {
      const eff = getEffectiveStatus(st);
      const pct = getCapacityPct(st);
      const fillClass =
        eff === "open"
          ? "fill-open"
          : eff === "near-full"
            ? "fill-near-full"
            : "fill-full";
      return `
        <div class="surface-card">
          <div class="station-top">
            <div>
              <h3 class="station-name" style="font-size:0.93rem;">${escapeHtml(st.name)}</h3>
              <p class="station-meta">${escapeHtml(st.operatorName)} · Next pickup: ${escapeHtml(st.nextCollection)}</p>
            </div>
            <span class="status-pill status-${eff}">${statusLabel(eff)}</span>
          </div>
          <div class="capacity-wrap">
            <div class="capacity-label">
              <span>${st.capacity}/${st.maxCapacity} containers</span>
              <span>${pct}% full</span>
            </div>
            <div class="capacity-track">
              <div class="capacity-fill ${fillClass}" style="width: ${pct}%"></div>
            </div>
          </div>
          <div class="op-actions">
            <button type="button" class="op-btn op-btn-collect" data-op-action="collect" data-id="${st.id}">Log Collection (0%)</button>
            ${
              st.status === "full"
                ? `<button type="button" class="op-btn" data-op-action="open" data-id="${st.id}">Reopen</button>`
                : `<button type="button" class="op-btn op-btn-full" data-op-action="full" data-id="${st.id}">Mark Full</button>`
            }
            <button type="button" class="op-btn" data-op-action="${st.status === "closed" ? "open" : "closed"}" data-id="${st.id}">
              ${st.status === "closed" ? "Set Open" : "Close"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  const issuesHtml = state.issues.length
    ? state.issues
        .map(
          (iss) => `
        <div class="issue-item ${iss.resolved ? "resolved" : ""}">
          <div class="issue-head">
            <span>${escapeHtml(iss.stationName)} · ${escapeHtml(iss.type)}</span>
            <span class="status-pill ${iss.resolved ? "status-open" : "status-near-full"}">${iss.resolved ? "Resolved" : "Open"}</span>
          </div>
          <div class="issue-body">${escapeHtml(iss.note)}</div>
          <div class="issue-foot">
            <span>${escapeHtml(iss.id)} · ${escapeHtml(iss.createdAt)}</span>
            ${
              !iss.resolved
                ? `<button type="button" class="link-btn" data-resolve-issue="${iss.id}">Mark Resolved</button>`
                : ""
            }
          </div>
        </div>
      `,
        )
        .join("")
    : `<div class="empty-state">No user-reported issues right now.</div>`;

  return `
    <div class="screen-intro">
      <div class="screen-eyebrow">Screen 5 · Operator Role</div>
      <h2 class="screen-title">Site Operator Dashboard</h2>
      <p class="screen-desc">Changes made here immediately update the customer view.</p>
    </div>

    <div class="stats-grid">
      <div class="stat-box">
        <div class="stat-num">${state.stations.length}</div>
        <div class="stat-label">Pilot Points</div>
      </div>
      <div class="stat-box">
        <div class="stat-num" style="color:${fullCount > 0 ? "var(--red)" : "var(--emerald)"}">${fullCount}</div>
        <div class="stat-label">Full Bins</div>
      </div>
      <div class="stat-box">
        <div class="stat-num" style="color:${openIssues.length > 0 ? "var(--amber)" : "var(--emerald)"}">${openIssues.length}</div>
        <div class="stat-label">Open Issues</div>
      </div>
    </div>

    <div class="panel-label" style="margin:6px 0 8px;">Station Status &amp; Collection</div>
    ${stationsHtml}

    <div class="panel-label" style="margin:14px 0 8px;">User Issue Reports</div>
    ${issuesHtml}
  `;
}

/* ---------- Render & Bind Events ---------- */
function render() {
  syncChrome();
  const vp = document.getElementById("appViewport");
  if (!vp) return;

  if (state.screen === "discover") vp.innerHTML = renderDiscover();
  else if (state.screen === "station") vp.innerHTML = renderStation();
  else if (state.screen === "outcome") vp.innerHTML = renderOutcome();
  else if (state.screen === "reminders") vp.innerHTML = renderReminders();
  else if (state.screen === "operator") vp.innerHTML = renderOperator();

  bindScreenEvents();
}

function bindScreenEvents() {
  // Filter chips
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      saveState();
      render();
    });
  });

  const resetFilterBtn = document.getElementById("resetFilterBtn");
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener("click", () => {
      state.filter = "all";
      saveState();
      render();
    });
  }

  // Open station card
  document.querySelectorAll("[data-open-station]").forEach((card) => {
    card.addEventListener("click", () => {
      state.simulateFull = false;
      state.selectedContainerId = "bowl";
      navigate("station", { stationId: card.dataset.openStation });
    });
  });

  // Inline nav shortcuts
  document.querySelectorAll("[data-nav-shortcut]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigate(btn.dataset.navShortcut);
    });
  });

  // Simulate full toggle
  const simToggle = document.getElementById("simulateFullToggle");
  if (simToggle) {
    simToggle.addEventListener("change", (e) => {
      state.simulateFull = e.target.checked;
      saveState();
      render();
    });
  }

  // Container selection
  document.querySelectorAll("[data-container]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedContainerId = btn.dataset.container;
      saveState();
      render();
    });
  });

  // Prep checkboxes
  document.querySelectorAll("[data-prep]").forEach((chk) => {
    chk.addEventListener("change", (e) => {
      state.prepChecks[e.target.dataset.prep] = e.target.checked;
      saveState();
      render();
    });
  });

  // Drop Off (Success Path)
  const dropOffBtn = document.getElementById("dropOffBtn");
  if (dropOffBtn) {
    dropOffBtn.addEventListener("click", () => {
      const st = getStation(state.selectedStationId);
      const item =
        CONTAINER_OPTIONS.find((c) => c.id === state.selectedContainerId) ||
        CONTAINER_OPTIONS[0];
      if (st.capacity < st.maxCapacity) {
        st.capacity += 1;
      }
      if (st.capacity >= st.maxCapacity) {
        st.status = "full";
      }
      state.returnsCount += 1;
      state.lastOutcome = {
        type: "success",
        stationId: st.id,
        itemLabel: item.label,
        code: `LB-${Math.floor(1000 + Math.random() * 9000)}`,
      };
      showToast("Container logged at " + st.name);
      navigate("outcome");
    });
  }

  // Go to Recovery Path (Full/Closed)
  const goRecoveryBtn = document.getElementById("goRecoveryBtn");
  if (goRecoveryBtn) {
    goRecoveryBtn.addEventListener("click", () => {
      const st = getStation(state.selectedStationId);
      const eff = state.simulateFull ? "full" : getEffectiveStatus(st);
      state.lastOutcome = {
        type: eff === "closed" ? "closed" : "full",
        stationId: st.id,
      };
      navigate("outcome");
    });
  }

  // Route to alternate station
  const routeAltBtn = document.getElementById("routeAltBtn");
  if (routeAltBtn) {
    routeAltBtn.addEventListener("click", () => {
      state.simulateFull = false;
      state.selectedContainerId = "bowl";
      showToast("Switched to open alternate station");
      navigate("station", { stationId: routeAltBtn.dataset.altId });
    });
  }

  // Report issue form
  const issueForm = document.getElementById("issueForm");
  if (issueForm) {
    issueForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const st = getStation(
        state.lastOutcome?.stationId || state.selectedStationId,
      );
      const type = document.getElementById("issueType").value;
      const note =
        document.getElementById("issueNote").value.trim() ||
        "Reported by user during return attempt.";
      const newIssue = {
        id: `ISS-${Math.floor(102 + Math.random() * 890)}`,
        stationId: st.id,
        stationName: st.name,
        type,
        note,
        createdAt: "Just now",
        resolved: false,
      };
      state.issues.unshift(newIssue);
      saveState();
      syncChrome();
      showToast("Report sent — visible in Operator tab");
      document.getElementById("issueNote").value = "";
    });
  }

  // Recovery reminder button
  const recoveryReminderBtn = document.getElementById("recoveryReminderBtn");
  if (recoveryReminderBtn) {
    recoveryReminderBtn.addEventListener("click", () => {
      const alt = findAlternateOpenStation(
        state.lastOutcome?.stationId || state.selectedStationId,
      );
      if (alt) state.reminder.stationId = alt.id;
      navigate("reminders");
    });
  }

  // Reminder trigger pills
  document.querySelectorAll("[data-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.reminder.trigger = btn.dataset.trigger;
      saveState();
      render();
    });
  });

  // Save reminder
  const reminderForm = document.getElementById("reminderForm");
  if (reminderForm) {
    reminderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.reminder.enabled = true;
      state.reminder.paused = false;
      state.reminder.stationId = document.getElementById("remStation").value;
      state.reminder.customTime =
        document.getElementById("remTime").value || "18:30";
      showToast("Optional reminder saved");
      saveState();
      render();
    });
  }

  const togglePauseRemBtn = document.getElementById("togglePauseRemBtn");
  if (togglePauseRemBtn) {
    togglePauseRemBtn.addEventListener("click", () => {
      state.reminder.paused = !state.reminder.paused;
      showToast(state.reminder.paused ? "Reminder paused" : "Reminder resumed");
      saveState();
      render();
    });
  }

  const deleteRemBtn = document.getElementById("deleteRemBtn");
  if (deleteRemBtn) {
    deleteRemBtn.addEventListener("click", () => {
      state.reminder.enabled = false;
      state.reminder.paused = false;
      showToast("Opted out of reminders");
      saveState();
      render();
    });
  }

  // Operator actions
  document.querySelectorAll("[data-op-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const st = getStation(btn.dataset.id);
      const action = btn.dataset.opAction;
      if (action === "collect") {
        st.capacity = 0;
        st.status = "open";
        st.nextCollection = "Just emptied · Next tomorrow";
        showToast(`${st.name} emptied & set Open`);
      } else if (action === "full") {
        st.capacity = st.maxCapacity;
        st.status = "full";
        showToast(`${st.name} marked Full`);
      } else if (action === "closed") {
        st.status = "closed";
        showToast(`${st.name} set Closed`);
      } else if (action === "open") {
        st.status = "open";
        if (st.capacity >= st.maxCapacity)
          st.capacity = Math.max(0, st.maxCapacity - 10);
        showToast(`${st.name} reopened`);
      }
      saveState();
      render();
    });
  });

  // Resolve issue
  document.querySelectorAll("[data-resolve-issue]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const iss = state.issues.find((i) => i.id === btn.dataset.resolveIssue);
      if (iss) iss.resolved = true;
      showToast("Issue marked resolved");
      saveState();
      render();
    });
  });
}

/* ---------- Global Header, Bottom Nav & Presenter Controls ---------- */
function bindGlobalControls() {
  document
    .getElementById("logoHomeBtn")
    .addEventListener("click", () => navigate("discover"));
  document.getElementById("logoHomeBtn").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") navigate("discover");
  });

  document
    .getElementById("roleUserBtn")
    .addEventListener("click", () => navigate("discover"));
  document
    .getElementById("roleOperatorBtn")
    .addEventListener("click", () => navigate("operator"));

  document.querySelectorAll("#bottomNav .nav-item").forEach((btn) => {
    btn.addEventListener("click", () => navigate(btn.dataset.nav));
  });

  // Presenter quick demo shortcuts
  document.getElementById("demoHappyPath").addEventListener("click", () => {
    state.prepChecks = { empty: true, lid: true, label: true };
    navigate("station", {
      stationId: "central-market",
      simulateFull: false,
      containerId: "bowl",
    });
    showToast("Demo: Open station ready for drop-off");
  });

  document.getElementById("demoFullError").addEventListener("click", () => {
    state.lastOutcome = { type: "full", stationId: "metro-plaza" };
    navigate("outcome");
    showToast("Demo: Unexpected full-station recovery");
  });

  document.getElementById("demoBadContainer").addEventListener("click", () => {
    navigate("station", {
      stationId: "central-market",
      simulateFull: false,
      containerId: "single-use",
    });
    showToast("Demo: Unaccepted container warning");
  });

  document.getElementById("demoOperator").addEventListener("click", () => {
    navigate("operator");
    showToast("Demo: Site operator dashboard");
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = createInitialState();
    saveState();
    render();
    showToast("Demo data reset to defaults");
  });
}

bindGlobalControls();
render();
