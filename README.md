# LoopBack Point — Reusable Packaging Return Prototype

Neighborhood return station web prototype for reusable food and grocery packaging, built for **Assignment 6 (Techno India University, West Bengal)**.

**Live Demo:** [https://loopbackpoint.vercel.app/](https://loopbackpoint.vercel.app/)

Now built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS** as a responsive desktop-and-mobile website. All data is mocked and persisted locally in your browser's `localStorage` — no backend server or database required.

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build for Production

```bash
npm run typecheck
npm run build
npm run start
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel automatically detects **Next.js** — click **Deploy**.

## Screens & Flows

1. **Discover Return Points** — Filter stations (`All Points`, `Open Now`, `On My Route`), view live mock capacities, and open any station.
2. **Station Guide & Check** — Station hours, capacity, operator contact, container eligibility check (warns on single-use or un-rinsed items), prep checklist, and a `Simulate bin full` demo toggle.
3. **Outcome / Recovery** — Confirmation with mock reference code, OR full/closed station recovery with the nearest open alternate point, issue report form, and follow-up reminder shortcut.
4. **Optional Routine Reminders** — Create, pause/resume, or opt out of anonymous reminders with a live notification preview.
5. **Operator Dashboard** — KPI summary row, station controls (`Log Collection (0%)`, `Mark Full`, `Reopen`, `Close`), and user issue reports.

Use the **Demo Controls** toggle in the dark top bar to jump straight to key walkthrough scenarios or reset demo data.

## Project Structure

- `src/app/` — Next.js App Router layout, global Tailwind CSS styles, and entry page.
- `src/components/screens/` — The 5 interactive screens (`Discover`, `Station`, `Outcome`, `Reminders`, `Operator`).
- `src/components/ui/` — Reusable `StatusBadge` and `CapacityBar` components.
- `src/hooks/useLoopBackState.ts` — Client-side state management and `localStorage` persistence.
- `src/data/mockData.ts` — Mock stations, issues, container options, and default state.
- `src/lib/stations.ts` — Pure helper functions for capacity, status, and alternate station lookup.
- `src/types/loopback.ts` — Shared TypeScript interfaces.

## Privacy & Scope Notes

- **No login, app download, or personal data required** to complete a return.
- Sample data is stored only in your browser.
- Live GPS/maps, real SMS/push notifications, payments/deposits, and backend APIs are intentionally omitted for this prototype.
