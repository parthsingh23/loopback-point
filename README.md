# LoopBack Point — Offline Interactive Prototype

Neighborhood return station prototype for reusable food and grocery packaging, built for **Assignment 6 (Techno India University, West Bengal)**.

This project runs **completely offline** in any modern web browser using plain **HTML, CSS, and JavaScript** — no backend server, database, or installation required.

## How to Use

1. Open `index.html` directly in your browser (double-click it, or right-click → **Open with** → Chrome / Edge / Firefox).
2. Use the mobile app frame to walk through the user journey, or click the **Quick Demo Controls** in the left sidebar to jump directly to key states:
   - **Happy Path (Open Station)**
   - **Unexpected: Full Station**
   - **Unexpected: Unaccepted Item**
   - **Switch to Operator Role**
3. All demo state is saved locally in your browser's `localStorage`. Click **Reset Demo Data** anytime to restore the initial sample stations and issues.

## Screens & Flows

1. **Discover Return Points** — Filter stations (`All`, `Open Now`, `On My Route`), inspect live mock capacities, and jump to a full station example.
2. **Station Guide & Check** — Physical signage preview, container eligibility selector (blocks unaccepted/un-rinsed items with clear guidance), and prep checklist.
3. **Confirmation / Recovery** — Unmistakable **Return Accepted!** confirmation with mock reference code, OR full/closed station recovery showing the nearest open alternate point, an issue report form, and an optional follow-up reminder.
4. **Optional Routine Reminders** — Create, pause/resume, or delete anonymous reminders tied to everyday errands.
5. **Operator Dashboard** — Monitor capacities, mark stations `Open` / `Full` / `Closed`, log collections (empty bin), and resolve user-reported issues.

## Files

- `index.html` — Page structure, mobile prototype frame, and desktop presenter sidebar.
- `styles.css` — Visual styling, responsive layout, status colors, and accessibility focus states.
- `app.js` — Interactive state management, `localStorage` persistence, and all 5 screens.
- `PROTOTYPE_CHECKLIST_AND_GUIDE.md` — Assignment 6 checklist, screen explanations, assumptions, scope limits, and video walkthrough script.

## Privacy & Scope Notes

- **No login, app download, or personal data required** to complete a return.
- Sample data (4 neighborhood stations, mock distances, and mock confirmation codes) is stored only in your browser.
- Live GPS/maps, real SMS/push notifications, payments/deposits, and backend APIs are intentionally omitted for this college prototype.
