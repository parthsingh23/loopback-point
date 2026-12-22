# LoopBack Point — Full-Stack Prototype (FastAPI + Next.js)

Neighborhood return station platform for reusable food and grocery packaging, built for **Assignment 6 (Techno India University, West Bengal)**.

## Architecture

- **`backend/` (FastAPI + SQLite + Pydantic v2)**
  - REST API with parameterized SQLite queries (WAL mode, foreign keys enabled).
  - Strict request validation (`extra="forbid"`, regex ID/time checks, enum literals, length limits).
  - Security headers middleware (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store` on API routes).
  - Explicit CORS allowlist configured via environment variables.
  - Operator role protected with constant-time passcode verification (`hmac.compare_digest`), signed expiring Bearer tokens, and lightweight rate limiting.
  - Customer journey remains **anonymous with no login required**, honoring the project's *Privacy & Inclusion* hard gate.
- **`frontend/` (Next.js App Router + TypeScript + Tailwind CSS v4)**
  - Warm civic-wayfinding visual system (paper canvas, charcoal ink, forest signal green, amber/vermilion status states, `DM Sans` + `IBM Plex Mono`).
  - Reusable components under `frontend/src/components/` (`AppHeader`, `BottomNav`, `StatusBadge`, `CapacityMeter`, `StationCard`, `StationSignage`, `ContainerCheck`, `OutcomeBanner`, `IssueReportForm`, `EmptyState`, `OperatorUnlock`).
  - Typed API client in `frontend/src/lib/api.ts` with request timeout and clean error parsing.
  - Security headers configured in `frontend/next.config.ts`.

## Screens & Flows

1. **Discover Return Points (`/`)** — Filter stations (`All points`, `Open now`, `On my route`), inspect live capacities, and see any active reminder.
2. **Station Guide & Check (`/stations/[id]`)** — Physical signage preview, container eligibility selector (including **single-use** and **un-rinsed** rejection handling), and 3-point prep checklist.
3. **Outcome & Recovery (`/stations/[id]`)** — Unmistakable **Return accepted** confirmation with reference code, OR full/closed station recovery showing the nearest open alternate point and an operator issue report form.
4. **Optional Routine Reminders (`/reminders`)** — Create, pause/resume, or opt out of anonymous reminders tied to everyday errands.
5. **Operator Console (`/operator`)** — Passcode-protected dashboard to log collections (empty bin to 0%), mark stations full/closed/reopen, and resolve user-reported issues.

## Quick Start (Local Development)

### 1. Start the FastAPI Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

- API health check: `http://127.0.0.1:8000/api/health`
- Interactive OpenAPI docs (development mode only): `http://127.0.0.1:8000/docs`
- Default local demo operator passcode: `loopback-demo-2026` (change `LOOPBACK_OPERATOR_PASSCODE` in `backend/.env` before sharing/deploying).

### 2. Start the Next.js Frontend

Open a second terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

- App URL: `http://localhost:3000`

## Running Tests & Checks

```powershell
# Backend API & security tests
cd backend
.\.venv\Scripts\Activate.ps1
pytest

# Frontend typecheck & production build
cd frontend
npm run typecheck
npm run build
```

## Security Notes

- Never commit `.env`, `.env.local`, or `backend/data/*.db`.
- In production (`LOOPBACK_ENV=production`), `backend/app/config.py` requires explicit `LOOPBACK_OPERATOR_PASSCODE` and `LOOPBACK_TOKEN_SECRET` (>= 32 chars), and disables `/docs`.
- All SQL statements use parameterized placeholders (`?`) and all API inputs use strict Pydantic validation.
- No `dangerouslySetInnerHTML`, no hardcoded real secrets, and no PII is collected from packaging users.
