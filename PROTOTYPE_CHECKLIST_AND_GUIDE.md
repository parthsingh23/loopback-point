# LoopBack Point — Prototype Checklist & Guide (Assignment 6)

> **Team:** Ankita Mondal (251001001068) · Adwitiya Biswas (251001001067) · Hrishove Das (251001001052) · Parth Singh (251001001079)  
> **Institution:** Techno India University, West Bengal  
> **Selected Concept (from Submission 5):** **LoopBack Point** — a convenient, clearly explained neighborhood return station with an optional reminder (DFV Score: 4.45 / 5).

---

## 1. How to Run & Use This Prototype

This prototype is a responsive **Next.js (App Router) + TypeScript + Tailwind CSS** website. All data is mocked and persisted locally in your browser's `localStorage` — no backend server, login, or database is required.

### Open the Live Website
- **Live Demo:** [https://loopbackpoint.vercel.app/](https://loopbackpoint.vercel.app/) (deployed on Vercel), or run locally using the steps below.

### Run Locally
```bash
npm install
npm run dev
```
> **Windows PowerShell note:** If `npm.ps1` is blocked by execution policy, use `npm.cmd install` and `npm.cmd run dev`.

Then open **http://localhost:3000** in any modern browser.

### Quick Walkthrough Controls
At the very top of the website, there is a dark **Interactive Prototype** bar:
- Click **Demo Controls** to expand one-click jump buttons:
  - **Happy Path (Open Station)** — opens *Central Market Grocery* ready for drop-off.
  - **Unexpected: Full Station** — jumps straight to the *Metro Plaza Exit* recovery screen.
  - **Unexpected: Unaccepted Item** — selects a disposable single-use box to show the rejection warning.
  - **Operator Dashboard** — switches directly to the site operator role.
  - **Reset Demo Data** — restores all stations, capacities, issues, and reminders to their defaults.
- On wide screens, the same top bar also highlights your current step in the 5-step journey.

### Build & Deploy (Vercel)
```bash
npm run typecheck
npm run build
npm run start
```
To deploy, push the repository to GitHub and import it in [vercel.com/new](https://vercel.com/new), or deploy from the terminal with `vercel --prod`.

---

## 2. Prototype Checklist (Prepared Before Building)

### People & Context
- [x] **Who will use the solution?** People who receive food or groceries in reusable containers and need to return them after use (based on persona **Sima** and participant **Ram** from Assessments 2–3).
- [x] **What are the different user roles?**
  1. **Packaging User (Customer):** Discovers a nearby station on their regular route, checks accepted container types, drops off containers, views confirmation, sets an optional reminder, and recovers if a station is full/closed.
  2. **Site Operator / Collection Owner:** Monitors station capacity, changes station availability (`Open`, `Full`, `Closed`), empties/collects bins, and resolves user-reported issues.
- [x] **Which device or physical environment will they use?** Responsive web browser on **desktop, tablet, or mobile** (e.g., opened via QR code on the physical LoopBack Point bin while walking on a campus, grocery store, or transit route; desktop/tablet browser for the site operator).
- [x] **Accessibility, language, network, or usage conditions?**
  - High-contrast text, clear focus rings, large buttons, and icons paired with text labels (no color-only meaning).
  - Plain, scannable English instructions suitable for quick reading while carrying bags.
  - **No app install, login, or personal data required** to complete a basic return.
  - Works with local mock state (`localStorage`) and a system font stack so there are no external API or font dependencies.

### Flow & States
- [x] **How does the user enter or start using the solution?** Arrives directly on the **Discover Return Points** page (no login wall), seeing a hero overview with live stats and a 2-column grid of nearby stations with status, distance, hours, and capacity bars.
- [x] **What actions can the user perform?**
  - Filter nearby stations (`All Points`, `Open Now`, `On My Route`).
  - Open a station guide to inspect accepted containers, prep rules, hours, capacity, and operator contact.
  - Verify container eligibility and complete a container drop-off.
  - Opt into, customize, pause, or delete a routine-based return reminder.
  - Switch between **User** and **Operator** in the top navbar to update station status, log collection, and resolve issue reports.
- [x] **What feedback does the system provide?**
  - Live capacity bars and color-coded status pills (`Open`, `Almost Full`, `Full`, `Closed`).
  - Instant inline eligibility check messages (accepted vs. unaccepted container).
  - Clear green **Return Accepted!** confirmation banner with mock return code and updated station capacity.
  - Toast notifications for every action, live reminder preview card, and instant operator dashboard updates reflected across both roles.
- [x] **What happens in error, empty, unavailable, or recovery situations?**
  - **Station Full / Temporarily Closed:** Never implies a return succeeded. Displays a clear warning explaining why, recommends the nearest open alternate LoopBack Point with one-click routing, provides an operator contact / **Report Issue** form, and offers an optional **Follow-up Reminder**.
  - **Unaccepted / Unprepared Container:** Warns the user clearly why the item cannot be dropped off (e.g., wrong container brand or un-rinsed container) and explains what to do next.
  - **Empty Filter Result:** Shows a friendly empty state with a button to reset filters.

### Learning & Limits
- [x] **What main assumption should the prototype help explain?** People are more likely to return reusable containers when drop-off points sit along their existing routine, instructions are unmistakable, and an unexpected full/closed bin gives a clear recovery path instead of a dead end.
- [x] **What should the prototype demonstrate?** End-to-end LoopBack Point journey (Discover → Check Eligibility → Drop Off → Confirm / Recover → Optional Reminder) plus the **Operator Dashboard** that keeps the station reliable.
- [x] **What sample or mock data will be used?** 4 realistic neighborhood pilot stations (*Campus North Gate*, *Central Market Grocery*, *Metro Plaza Exit*, *Hostel Block B*) with mock capacity, collection schedules, accepted container types, sample issue reports, and mock confirmation IDs.
- [x] **Which features will be deliberately left out?** Real GPS/map API, user accounts/authentication, real SMS/push notification gateway, payment/deposit refunds, physical IoT bin sensors, and backend database (mocked locally in browser `localStorage` as recommended in the Assignment 6 guidelines).

---

## 3. The 5 Prototype Screens

| # | Screen | Purpose | Key Interactions |
|---|--------|---------|------------------|
| **1** | **Discover Return Points** | Find a convenient station on your regular route | Hero KPI overview, filter tabs (`All Points`, `Open Now`, `On My Route`), 2-column station grid with live capacity bars |
| **2** | **Station Guide & Check** | Mirrors physical LoopBack signage & prevents bad drop-offs | 2-column layout with station details/hours/contact, container eligibility check, 3-item prep checklist, **Simulate bin full** toggle |
| **3** | **Outcome / Recovery** | Shows clear success **or** handles unexpected failure | Green **Return Accepted!** receipt **or** Red **Station Full/Closed** recovery with alternate open point, issue report form, and follow-up reminder |
| **4** | **Optional Reminder** | Helps users remember on their own schedule (opt-in) | Routine trigger selector (*Next grocery trip*, *Tomorrow morning*, *Weekend errand*, *Custom day & time*), linked station, live notification preview, pause/opt out |
| **5** | **Operator Dashboard** | Demonstrates the **named operating owner** role | 4 KPI stat cards, station controls (`Log Collection (0%)`, `Mark Full`, `Reopen`, `Close`), live user issue reports with **Mark Resolved** |

---

## 4. Explanation of the Prototype (For Your PDF Submission)

### Main Assumption
Returning reusable packaging fails when it feels like a separate errand or when users encounter uncertainty (unclear rules, unknown hours, or a full bin). Placing clearly explained **LoopBack Points** on existing routes—backed by a named operator and a clear recovery path—reduces detour and memory friction without requiring an app download.

### What It Demonstrates
- **Main user journey (start to finish):** Finding a nearby station → checking if the container is eligible → dropping it off → getting unmistakable confirmation → optionally setting a routine-based reminder.
- **Unexpected situation handling:**
  1. **Full / Closed Station Recovery** (directly from Storyboard Frame 6): explains the issue, never fakes a return, routes to the nearest open alternate station, lets the user report a problem, and offers a follow-up reminder.
  2. **Unaccepted / Unprepared Container Check**: stops wrong or un-rinsed items from contaminating the station.
- **Multi-role workflow:** User actions (drop-offs, issue reports) sync directly with the **Operator Dashboard**, and operator actions (marking a station full or logging a collection) immediately update the **User View**.

### What Is Included
- 5 responsive web screens built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**.
- Full-width desktop website layout with a sticky top navigation bar, collapsible **Demo Controls** toolbar, clean card grids, and footer — adapting smoothly to tablets and phones.
- Complete state management persisted in browser `localStorage` with a one-click **Reset Demo Data** button.
- Accessible contrast, keyboard-friendly controls, focus rings, and crisp `lucide-react` icons.

### Project Structure
- `src/app/` — Next.js App Router layout (`layout.tsx`), Tailwind CSS theme (`globals.css`), and entry page (`page.tsx`).
- `src/components/Navbar.tsx` — Sticky website navigation bar with role switch and live badges.
- `src/components/DemoToolbar.tsx` — Collapsible presenter bar for quick walkthrough jumps and reset.
- `src/components/Footer.tsx` — Privacy note and team credits.
- `src/components/screens/` — `DiscoverScreen.tsx`, `StationScreen.tsx`, `OutcomeScreen.tsx`, `RemindersScreen.tsx`, and `OperatorScreen.tsx`.
- `src/components/ui/` — Reusable `StatusBadge.tsx` and `CapacityBar.tsx`.
- `src/hooks/useLoopBackState.ts` — Shared client-side state, toast notifications, and `localStorage` persistence.
- `src/data/mockData.ts` — Mock stations, issues, container options, and reminder triggers.
- `src/lib/stations.ts` — Helper functions for capacity percentages, status labels, and alternate station lookup.
- `src/types/loopback.ts` — TypeScript interfaces.

### What Is Left Out (and Why)
- **Login / user profiles:** Deliberately omitted to honor the *Privacy & Inclusion* hard gate (no app or personal data required to return).
- **Live GPS / Google Maps:** Replaced with mock walking distances and route tags so the prototype runs reliably without API keys.
- **Real SMS / Push notifications:** Simulated with a live in-app preview card because a real messaging gateway is unnecessary for concept validation.
- **Deposit / loyalty payments:** Planned for a later phase (per Submission 5 scope table), not required for the first pilot.
- **Real IoT fill-level sensors / backend database:** Replaced with interactive browser state so both user and operator flows can be demonstrated live.

---

## 5. Suggested Video Walkthrough Script (3–4 Minutes)

1. **0:00 – 0:30 | Intro (Problem & Solution):**
   - Briefly introduce the team's problem (people delay returning reusable food containers when return points don't fit their routine or feel uncertain) and the selected solution: **LoopBack Point**.
2. **0:30 – 1:30 | Main User Journey (Screens 1 → 2 → 3):**
   - On **Return Points**, show the hero overview, stations along familiar routes, and click the **Open Now** filter tab.
   - Open **Central Market Grocery** to show the 2-column **Station Guide**. Confirm the 3 prep checkboxes and show the eligible container card.
   - Click **Drop Off Container at Slot** → show the green **Return Accepted!** confirmation screen and reference code.
3. **1:30 – 2:30 | Unexpected Situations (Error Handling):**
   - Expand **Demo Controls** in the top dark bar and click **Unexpected: Unaccepted Item** (or select *Single-use Box*) to show how the website blocks wrong/un-rinsed containers with clear guidance.
   - Return to **Return Points** and open **Metro Plaza Exit** (marked **Full**). Show that the prototype *never* implies a return succeeded — instead it recommends the nearest open alternate station (**Central Market Grocery**), an **Operator Contact / Report Issue** form, and a **Follow-up Reminder**.
   - Submit a quick issue report so it appears in the Operator dashboard!
4. **2:30 – 3:00 | Optional Reminder (Screen 4):**
   - Click **Reminders** in the top navigation bar, select *Next grocery trip*, save it, and point out the live preview card and privacy note.
5. **3:00 – 3:45 | Operator Role (Screen 5):**
   - Switch to **Operator** in the top bar. Show the KPI row, station cards, and the issue report you just submitted.
   - Click **Log Collection (0%)** on `Metro Plaza Exit` to reset it to `Open`, and click **Mark Resolved** on the issue. Switch back to **User** view to show the station is now live and open again!
6. **3:45 – 4:15 | Wrap-Up:**
   - Briefly state the **main assumption**, **what is included**, and **what is intentionally left out** (no login, no real SMS, no payment/backend).
