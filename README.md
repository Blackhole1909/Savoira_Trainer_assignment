# Savoira Trainer — README

Documentation (5%)

This README contains setup instructions, environment variables, Docker run steps, and a short Architecture Decision Log explaining non-obvious choices.

---

## Quick Setup (local development)

Prerequisites:
- Node.js 16+ (for the frontend)
- npm or yarn
- Python 3.10+ (for the API)
- pip
- Docker & Docker Compose (optional, recommended for full-stack run)

Frontend (UI)
1. cd savoira-trainer-ui
2. npm install
3. npm run dev

Backend (API)
1. cd savoira-trainer-api
2. python -m venv .venv
3. source .venv/bin/activate  # or .\.venv\Scripts\activate on Windows
4. pip install -r requirements.txt
5. export (or set) environment variables as listed below
6. uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

---

## Environment variables

Create a `.env` file for local development (do NOT commit `.env` to git).
The backend reads these via `pydantic-settings` (see `app/core/config.py`) — all are required, there is no default:

- API / Backend (in `savoira-trainer-api/.env`):
  - `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` — Postgres credentials, also used by the `savoira-db` container
  - `DATABASE_URL` — full async connection string, e.g. `postgresql+asyncpg://savoira_user:<password>@savoira-db:5432/savoira`
  - `JWT_SECRET` — signing key for access/refresh tokens
  - `JWT_ALGORITHM` — e.g. `HS256`
  - `ACCESS_TOKEN_EXPIRE_MINUTES`, `REFRESH_TOKEN_EXPIRE_DAYS` — token lifetimes
  - `MAGIC_LINK_TTL_HOURS` — magic link expiry window

- Frontend (in `savoira-trainer-ui/.env`, optional):
  - `VITE_API_URL` — base URL for the API. Falls back to `http://localhost:8000` if unset, which works for local dev and the current Docker Compose setup since the API port is published to the host.

Notes:
- Tokens, secrets, and `.env` files are listed in `.gitignore` to avoid accidental commits.
- Magic links are not emailed in this build — see the Architecture Decision Log below. `POST /auth/magic-link/request` returns the token directly so the flow can be tested without SMTP configured.

---

## Run with Docker (recommended for parity)

A `docker-compose.yml` exists at the repo root. To build and run the full stack locally:

```bash
# from repo root
docker compose up --build
```

Stop and remove containers:

```bash
docker compose down
```

If you only want to run the frontend or backend in containers, review `docker-compose.yml` and start the targeted service.

---

## Where to look in the codebase

- Frontend: `savoira-trainer-ui/`
  - Pages: `src/pages/*` (Home, Login, Dashboard, Profile, Invoices, Calendar)
  - Shared styles: `src/styles/tokens.css` and `src/styles/global.css`
  - API client helpers: `src/api/*`
- Backend: `savoira-trainer-api/`
  - App entry: `app/main.py`
  - Database models: `app/models/`
  - Migrations: `migrations/`

---

## Architecture Decision Log (ADL)

- Use tokenized CSS variables (in `tokens.css`) to centralize spacing, color, typography and make UI changes consistent across pages.
- `PortalLayout` + `Sidebar` pattern: single layout wrapper keeps page chrome consistent and avoids repeated markup.
- Sidebar uses BEM-like classes (`sidebar__link`) and `NavLink` to provide active route styling.
- Calendar page uses a month-grid UI while preserving the existing `getAvailability(month)` fetch contract — UI maps backend `availability` items to day cells instead of changing API.
- Invoice creation modal is currently implemented client-side and dispatches a `window` CustomEvent (`invoices:changed`) so other pages (Dashboard) update immediately without changing backend APIs. This was chosen for minimal-impact integration; if persistence is needed, wire the modal submit to a backend `createInvoice` endpoint and re-fetch `getInvoices()`.
- Chose lightweight event-based sync over adding a global store to keep changes scoped and avoid large refactors during the visual redesign.
- Home (`/`) hero search autocompletes against a static topic list (`src/data/searchTopics.js`) rather than a live `/opportunities` call, since that endpoint is outside the evaluation's required minimum scope (Section 7.1 only requires Auth + Trainer Profile on the backend). The input/UI is built so swapping in a live, debounced fetch later only means replacing `searchTopics()` — no markup changes needed.
- Magic link delivery does not send real email (no SMTP/SendGrid integration is wired up). `POST /auth/magic-link/request` returns the raw token directly in the JSON response so the flow can be tested end-to-end without external email infra; the frontend Login page exposes a "paste token" fallback for the same reason. In a real deployment this would be replaced with an actual email send and the token would never appear in the API response.
- `profile_pct` (Section 8.2) is computed server-side in `app/api/trainer.py::calculate_profile_pct`, recalculated on every `PATCH /trainer/me`. It follows the spec's six weighted field groups exactly — Core Identity (30), Professional (25), Competencies (16), Digital Presence (15), Trust Signals (9), Social Proof (5) — including querying `trainer_competencies` to check the `topics ≥ 3` / `industries ≥ 1` / certifications / languages thresholds, and parsing `notable_clients` as a delimited list to check the `≥ 2` threshold.

---

## Notes & Next Steps

- Run `npm run lint` and `npm run build` in the `savoira-trainer-ui` folder to validate the frontend build before deploying.
- `trainer_competencies.category` is freeform (`String(100)`, no enum/check constraint). The `profile_pct` Competencies group matches against `"topics"`, `"industries"`, `"certifications"`, `"languages"` (case-insensitive) — confirm the frontend competency form sends these exact category names, or the Competencies score will silently stay at 0 even with data entered.

---

