# Sports Club Management

A React single-page application for Matchday FC, backed by a seeded browser demo by default. It ports the Django sports-club UI while keeping the original Django templates and static theme as visual references.

| Homepage, light | Homepage, dark |
|:---:|:---:|
| <img src="docs/screenshots/home-light.png" alt="Homepage in light theme" width="100%"> | <img src="docs/screenshots/home-dark.png" alt="Homepage in dark theme" width="100%"> |

## React app

The Vite application is in `frontend/` in the full local workspace. It includes the public editorial homepage, login and signup, member/staff dashboards, searchable directories, membership checkout and receipts, payment approval, training timetable, attendance, tournaments, and registrations.

- React 19, TypeScript, Vite, React Router, TanStack Query
- Bootstrap CSS/icons and Tailwind utility classes for visual parity
- Seeded localStorage service for a complete standalone demo
- Optional HTTP adapter for a compatible JSON API
- Light, dark, and system themes; responsive sidebar and mobile navigation

### Run locally

Requirements: Node.js 24.x and npm.

```powershell
cd D:\Django\myproject\frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open `http://127.0.0.1:5173/`.

Demo accounts:

| Role | Username | Password |
| --- | --- | --- |
| Staff | `staff` | `matchday123` |
| Member | `member` | `matchday123` |

The app is self-contained in seeded demo mode. Demo database, session, theme, and receipt state are stored in the browser's localStorage.

### Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

Playwright end-to-end tests require Chromium; install it once with `npx playwright install chromium` if needed.

## Deployment and API

- [Google Login credentials setup](AUTH.md)
- [Authentication flow](AUTHENTICATION_SETUP.md)
- [MySQL setup and schema mapping](DATABASE_SETUP.md)
- [Implemented API reference](API_DOCUMENTATION.md)
- [Production deployment](DEPLOYMENT.md)
- [Frontend/API adapter contract](docs/api-contract.md)
- [Frontend implementation and QA audit](docs/frontend-audit.md)

The frontend is published separately at [suyash2q-eng/sports-club-management-frontend](https://github.com/suyash2q-eng/sports-club-management-frontend) so this Django repository can keep its existing tracking scope. The standalone repository contains the React app, Yeager display font and license, tests, Vercel SPA rewrite, and deployment/API documentation.

API mode is selected with `VITE_ENABLE_SEED_DATA=false`. The Django API provides Google/password login, JWT refresh/logout, authenticated profile and health endpoints, plus protected resource APIs. JSON checkout, receipts, and payment approval remain page-based or unimplemented in the React adapter; see `API_DOCUMENTATION.md` for the exact boundary.

## Django template reference

The existing Django UI remains under `templates/` and `static/`:

```text
templates/
  sports/          Public pages, dashboard shell, operations pages
  registration/    Login and signup layouts
static/
  css/             Dashboard, timetable, and theme styles
  js/              Theme persistence and interactions
  images/          Emblems, coach portraits, hero art, UPI QR
docs/screenshots/  README screenshots
frontend/          Standalone React/Vite application in the local workspace
```

For local development, use the React/Vite app at `http://127.0.0.1:5173/`. Do not start Django's development server; Vite is the workspace's only development server.
