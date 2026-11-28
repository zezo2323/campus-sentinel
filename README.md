# CAMPUS SENTINEL

On-premises lab management and security platform for university computer labs.
One console to see — and act on — **4 labs / 140 Windows PCs**: live health, alerts,
remote actions, imaging rollouts, attendance and a fully audited trail of every action.

> **Screenshot:** capture one after your first `docker compose up` (log in as admin → Command Center) and save it as `docs/command-center.png`, then reference it here. A screenshot is intentionally not faked or AI-generated in this repo.

## Quick start

```bash
git clone https://github.com/zezo2323/campus-sentinel.git
cd campus-sentinel
cp .env.example .env        # change the passwords/secret before any real deployment
docker compose up --build
```

Open **http://127.0.0.1:8080** — migrations and seed data run automatically on first boot.
All ports are bound to `127.0.0.1` only; nothing is exposed on the LAN by default.

### Seeded login credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@campus.local | `Admin123!` |
| Technician | tech@campus.local | `Tech123!` |
| Instructor | instructor@campus.local | `Teach123!` |
| Viewer | viewer@campus.local | `View123!` |

Change these in a real deployment: they exist only so a fresh clone is explorable.

## Push this project to your own GitHub repo

```bash
git init
git add .
git commit -m "feat: campus sentinel full-stack platform"
git branch -M main
git remote add origin https://github.com/zezo2323/campus-sentinel.git
git push -u origin main
```

## Architecture

```mermaid
flowchart LR
  Browser["Browser (Next.js UI)"] -->|HTTP /api, WS /ws| Nginx["nginx reverse proxy :8080"]
  Nginx --> Web["web — Next.js 15 (standalone)"]
  Nginx --> API["api — FastAPI :8000"]
  API --> DB[("PostgreSQL 16")]
  API -->|WebSocket broadcast every 5s| Browser
  Seed["Seed on first boot"] --> DB
```

Design decisions (recorded, per instructions to ask nothing):
- The API auto-seeds on first boot when the users table is empty, so `docker compose up` alone yields a working system; Alembic still owns the schema.
- Remote actions and imaging are **simulated in-process** (real DB jobs with progress and device effects) because there is no Windows endpoint agent yet — see *Not implemented*.
- The frontend is a fully client-rendered console after login; first load JS ≈ 102 kB shared, pages 4–10 kB each, so the UI stays light on lab networks.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 15 (App Router, TypeScript), Tailwind CSS, shadcn/ui-style components, Framer Motion, Recharts, lucide-react |
| Backend | FastAPI (Python 3.12), SQLAlchemy 2, Alembic, Pydantic v2 |
| Database | PostgreSQL 16 |
| Auth | JWT access (30 min) + refresh (7 days), argon2 password hashing, RBAC on every endpoint |
| Live | WebSocket channel pushing device status + new alerts every 5 s |
| Infra | Docker Compose: postgres, api, web, nginx — all ports on 127.0.0.1 |

## Screens

1. **Login** — JWT session, refresh flow, demo quick-fill per role.
2. **Command Center** — animated KPIs, lab overview, active alerts, recent actions, animated SVG topology (labs → switches → devices).
3. **Labs** — lab list, per-lab seat/device map, occupancy.
4. **Devices** — filterable table; spring drawer with live CPU/RAM/disk, last seen, OS build, logged-in user, timeline.
5. **Alerts** — severity filters, acknowledge / assign / resolve, mute rules.
6. **Actions** — isolate, push software, restart, lock screen, reimage, power on/off. Confirmation dialog on every action; every action writes an audit record.
7. **Deployment** — imaging jobs with progress and per-lab rollout.
8. **Attendance** — who is on which machine, per session, CSV export.
9. **Audit log** — immutable, filterable by actor, target, time, source.
10. **Settings** — users & roles (admin), labs, alert rules.

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `POSTGRES_DB` | `campus_sentinel` | Database name |
| `POSTGRES_USER` | `campus` | Database user |
| `POSTGRES_PASSWORD` | dev value in compose | Database password — **change it** |
| `JWT_SECRET` | dev-only value | JWT signing secret — **change it, ≥32 chars** |
| `NEXT_PUBLIC_API_URL` | empty | API base; empty = same origin through nginx |

## Project structure

```
campus-sentinel/
├── docker-compose.yml      # postgres + api + web + nginx
├── nginx/nginx.conf        # / -> web, /api -> api, /ws upgrade
├── backend/                # FastAPI, Alembic, seed, WebSocket simulator
│   ├── app/ (models, security, seed, routers/, ws)
│   └── alembic/versions/0001_initial.py
├── frontend/               # Next.js 15 console
│   └── src/app/ (login + 9 console screens), components/, lib/, hooks/
└── docs/                   # screenshots / additional documentation
```

## API overview

Base `/api`. All endpoints except `/api/health` and `/api/auth/login|refresh` require `Authorization: Bearer <access_token>`.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me` |
| Overview | `GET /stats/overview` |
| Labs & devices | `GET /labs`, `GET /labs/{id}`, `GET /devices` (filters: lab_id, status, q), `GET /devices/{id}` |
| Alerts | `GET /alerts`, `PATCH /alerts/{id}`, `GET/POST /alert-rules` |
| Actions | `GET/POST /actions` (admin/technician) |
| Deployment | `GET/POST /deployments` |
| Attendance | `GET /attendance`, `GET /attendance/export` (CSV) |
| Audit | `GET /audit` (admin/technician) |
| Users | `GET/POST /users`, `PATCH /users/{id}` (admin) |
| Live | `WS /ws?token=<access_token>` |

## Security model

- Passwords hashed with **argon2**; never stored or logged in plain text.
- Short-lived access JWT + rotating refresh token; token `type` claim enforced (a refresh token cannot call the API).
- **RBAC enforced server-side on every endpoint**: no token → `401`, wrong role → `403`. The UI also hides what a role cannot do, but the API is the authority.
- No secrets in code; all secrets come from environment. No admin bypass via header or query parameter — verified in tests.
- Audit log is append-only through the API (no update/delete endpoints).
- Compose binds every port to `127.0.0.1`; put your own TLS terminator in front for campus-wide access.

## Verification performed

- Backend run on SQLite + uvicorn: health, login/refresh/me, overview (**140 devices / 4 labs**), labs/devices/alerts/deployments/users, action job queued → completed (progress 100), attendance CSV export, WebSocket device updates, invalid WS token rejected (close 4401).
- Auth gates: no-token `GET /devices` → **401**; viewer `POST /actions` → **403**; viewer `GET /audit` → **403**.
- Frontend: `npm run build` passes with zero TypeScript errors; all 11 routes build.
- Alembic `upgrade head` runs cleanly on a fresh database.
- The full stack (api + web + a local reverse proxy equivalent to the nginx config) was run together: all routes serve HTTP 200 through the proxy and the API answers through the same origin the browser uses. Headless-browser screenshot capture was not possible in the build sandbox (Chromium cannot launch there), so no screenshot is bundled — see the note at the top.

## Not implemented (honest list)

- **No Windows endpoint agent.** Isolate/restart/reimage/power actions are simulated server-side jobs (real DB state, progress and audit) — no WMI/WinRM/Wake-on-LAN packet is sent to a real PC yet.
- **Docker was not executed in the build environment** (no Docker daemon was available there). The compose stack was verified by running the same api/web processes directly; run `docker compose up --build` once on your machine as the final smoke test.
- Alembic's initial migration creates the schema via `Base.metadata.create_all` (pragmatic v1); hand-written per-column migrations start from the next change.
- shadcn/ui components are hand-written in that style (no Radix primitives) to keep the bundle light.
- Device drawer timeline is derived from device/session/alert data, not a dedicated events table.
- No TLS, no SSO/LDAP, no email/SMS alert delivery, no multi-site tenancy.
- Alert `from/to` audit filters ignore unparseable datetimes instead of returning 422.

## Roadmap

1. Windows agent (service) for real actions: isolate via firewall, lock, restart, WoL, imaging via PXE.
2. SSO (SAML/OIDC) + LDAP group → role mapping.
3. Hand-written Alembic migrations, DB backups/restore UI.
4. Alert delivery (email/Teams), scheduled reports, multi-building tenancy.
5. Playwright e2e suite in CI + published Docker images.

## License

MIT — see [LICENSE](LICENSE). Contributing: see [CONTRIBUTING.md](CONTRIBUTING.md). Commits follow Conventional Commits.
