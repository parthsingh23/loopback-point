# LoopBack Point — Prototype Checklist & Explanation (Assignment 6)

> **Team:** Ankita Mondal (251001001068) · Adwitiya Biswas (251001001067) · Hrishove Das (251001001052) · Parth Singh (251001001079)  
> **Institution:** Techno India University, West Bengal  
> **Selected Concept (from Submission 5):** **LoopBack Point** — a convenient, clearly explained neighborhood return station with an optional reminder (DFV Score: 4.45 / 5).

---

## 1. Prototype Checklist (Prepared Before Building)

### People & Context
- [x] **Who will use the solution?** People who receive food or groceries in reusable containers and need to return them after use (based on persona **Sima** and participant **Ram** from Assessments 2–3).
- [x] **What are the different user roles?**
  1. **Packaging User (Customer):** Discovers a nearby station on their regular route, checks accepted container types, drops off containers, views confirmation, sets an optional reminder, and recovers if a station is full/closed.
  2. **Site Operator / Collection Owner:** Monitors station capacity, changes station availability (`Open`, `Full`, `Closed`), empties/collects bins, and resolves user-reported issues.
- [x] **Which device or physical environment will they use?** Mobile web browser (e.g., opened via QR code on the physical LoopBack Point bin) while walking on a campus, grocery store, or transit route; desktop/tablet browser for the site operator.
- [x] **Accessibility, language, network, or usage conditions?**
  - High-contrast text, large touch targets, clear icons + labels (no color-only meaning).
  - Plain, scannable English instructions suitable for quick one-handed use while carrying bags.
  - **No app install, login, or personal data required** to complete a basic return.
  - Designed to work smoothly offline using local mock state (`localStorage`) — mirrors the physical signage fallback.

### Flow & States
- [x] **How does the user enter or start using the solution?** Arrives directly on the **Discover Return Points** screen (no login wall), seeing stations along familiar everyday routes with status, distance, and hours.
- [x] **What actions can the user perform?**
  - Filter nearby stations (`All`, `Open Now`, `On My Route`).
  - Open a station guide to inspect accepted containers, prep rules, hours, capacity, and operator contact.
  - Verify container eligibility and complete a container drop-off.
  - Opt into, customize, pause, or delete a routine-based return reminder.
  - Switch to **Operator View** to update station status, log collection, and resolve issue reports.
- [x] **What feedback does the system provide?**
  - Live capacity bars and color-coded status pills (`Open`, `Almost Full`, `Full`, `Closed`).
  - Instant inline eligibility check messages (accepted vs. rejected container).
  - Clear green **Return Accepted!** confirmation card with mock return code and updated station capacity.
  - Saved reminder preview banner and instant operator dashboard updates reflected across both roles.
- [x] **What happens in error, empty, unavailable, or recovery situations?**
  - **Station Full / Temporarily Closed:** Never implies a return succeeded. Displays a clear warning explaining why, recommends the nearest open alternate LoopBack Point with one-tap routing, provides an operator contact / **Report Issue** form, and offers an optional **Follow-up Reminder**.
  - **Unaccepted / Unprepared Container:** Warns the user clearly why the item cannot be dropped off (e.g., wrong container brand or un-rinsed container) and explains what to do next.
  - **Empty Filter Result:** Shows a friendly empty state with a button to reset filters.

### Learning & Limits
- [x] **What main assumption should the prototype help explain?** People are more likely to return reusable containers when drop-off points sit along their existing routine, instructions are unmistakable, and an unexpected full/closed bin gives a clear recovery path instead of a dead end.
- [x] **What should the prototype demonstrate?** End-to-end LoopBack Point journey (Discover → Check Eligibility → Drop Off → Confirm / Recover → Optional Reminder) plus the **Operator View** that keeps the station reliable.
- [x] **What sample or mock data will be used?** 4 realistic neighborhood pilot stations (*Campus North Gate*, *Central Market Grocery*, *Metro Plaza Exit*, *Hostel Block B*) with mock capacity, collection schedules, accepted container types, sample issue reports, and mock confirmation IDs.
- [x] **Which features will be deliberately left out?** Real GPS/map API, user accounts/authentication, real SMS/push notification gateway, payment/deposit refunds, physical IoT bin sensors, and backend database (mocked locally in browser `localStorage` as recommended in the Assignment 6 guidelines).

---

## 2. The 5 Prototype Screens

| # | Screen | Purpose | Key Interactions |
|---|--------|---------|------------------|
| **1** | **Discover Return Points** | Find a convenient station on your regular route | Filter chips (`All`, `Open Now`, `On My Route`), station status cards, quick jump to **Full Station** example |
| **2** | **Station Guide & Check** | Mirrors physical LoopBack signage & prevents bad drop-offs | Accepted container check, prep checklist, **Test Unaccepted Item** warning, **Simulate Full Station** toggle |
| **3** | **Confirmation / Recovery** | Shows clear success **or** handles unexpected failure | Green **Return Accepted!** receipt **or** Amber/Red **Station Full/Closed** recovery with alternate station, issue report, and follow-up reminder |
| **4** | **Optional Reminder** | Helps users remember on their own schedule (opt-in) | Choose routine trigger (Next grocery trip, Tomorrow, Custom), pick linked station, save/pause/opt out |
| **5** | **Operator Dashboard** | Demonstrates the **named operating owner** role | Live station capacities, **Mark Full / Closed / Open**, **Log Collection (Empty Bin)**, view & resolve user-reported issues |

---

## 3. Explanation of the Prototype (For Your PDF Submission)

### Main Assumption
Returning reusable packaging fails when it feels like a separate errand or when users encounter uncertainty (unclear rules, unknown hours, or a full bin). Placing clearly explained **LoopBack Points** on existing routes—backed by a named operator and a clear recovery path—reduces detour and memory friction without requiring an app download.

### What It Demonstrates
- **Main user journey (start to finish):** Finding a nearby station → checking if the container is eligible → dropping it off → getting unmistakable confirmation → optionally setting a routine-based reminder.
- **Unexpected situation handling:**
  1. **Full / Closed Station Recovery** (directly from Storyboard Frame 6): explains the issue, never fakes a return, routes to the nearest open alternate station, lets the user report a problem, and offers a follow-up reminder.
  2. **Unaccepted / Unprepared Container Check**: stops wrong or un-rinsed items from contaminating the station.
- **Multi-role workflow:** User actions (drop-offs, issue reports) sync directly with the **Operator Dashboard**, and operator actions (marking a station full or logging a collection) immediately update the **User View**.

### What Is Included
- 5 interactive, mobile-first screens built in HTML, CSS, and JavaScript (no external dependencies or backend required).
- Complete state management saved in browser `localStorage` with a one-click **Reset Demo Data** button.
- Clear visual hierarchy, accessible contrast, keyboard-friendly controls, and inline SVG icons.
- Desktop demo frame with a companion sidebar summarizing the current screen, checklist progress, and quick buttons to jump to error states during presentations.

### What Is Left Out (and Why)
- **Login / user profiles:** Deliberately omitted to honor the *Privacy & Inclusion* hard gate (no app or personal data required to return).
- **Live GPS / Google Maps:** Replaced with mock walking distances and route tags so the prototype runs reliably offline without API keys.
- **Real SMS / Push notifications:** Simulated with an in-app preview banner because a real messaging gateway is unnecessary for concept validation.
- **Deposit / loyalty payments:** Planned for a later phase (per Submission 5 scope table), not required for the first pilot.
- **Real IoT fill-level sensors / backend database:** Replaced with interactive browser state so both user and operator flows can be demonstrated live.

---

## 4. Suggested Video Walkthrough Script (3–4 Minutes)

1. **0:00 – 0:30 | Intro (Problem & Solution):**
   - Briefly introduce the team's problem (people delay returning reusable food containers when return points don't fit their routine or feel uncertain) and the selected solution: **LoopBack Point**.
2. **0:30 – 1:30 | Main User Journey (Screens 1 → 2 → 3):**
   - On **Discover**, show the stations along familiar routes and use a filter chip (`Open Now`).
   - Click **Central Market Grocery** to open the **Station Guide**. Check the prep items and show the accepted container badge.
   - Click **Drop Off Container** → show the **Return Accepted!** confirmation screen and confirmation code.
3. **1:30 – 2:30 | Unexpected Situations (Error Handling):**
   - Go back to **Station Guide** and click **Simulate Unaccepted Item** (or select a different item) to show how the prototype blocks wrong/un-rinsed containers with clear guidance.
   - Return to **Discover** and open **Metro Plaza Exit** (marked **Full**). Show that the prototype *never* implies a return succeeded — instead it offers the nearest open alternate station (**Central Market Grocery**), an **Operator Contact / Report Issue** form, and a **Follow-up Reminder**.
   - Submit a quick issue report so it appears in the Operator view!
4. **2:30 – 3:00 | Optional Reminder (Screen 4):**
   - Open **Reminders**, set an opt-in reminder linked to a routine (*Next Grocery Trip*), save it, and point out that it is completely optional.
5. **3:00 – 3:45 | Operator Role (Screen 5):**
   - Switch to **Operator** in the top bar. Show the capacity bars and the issue report you just submitted.
   - Click **Log Collection** on the full station (`Metro Plaza Exit`) to reset it to `Open`, and resolve the issue. Switch back to **User** view to show the station is now live and open again!
6. **3:45 – 4:15 | Wrap-Up:**
   - Briefly state the **main assumption**, **what is included**, and **what is intentionally left out** (no login, no real SMS, no payment/backend).
