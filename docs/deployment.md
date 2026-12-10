# React frontend deployment

The standalone React app is in `frontend/`. Its seeded demo mode is fully usable without the Django server. The Vercel configuration in `frontend/vercel.json` sends direct route requests to the SPA entry point so paths such as `/dashboard` and `/checkout/gold` load correctly.

## Local setup

Requirements: Node.js 24.x and npm.

```powershell
cd D:\Django\myproject\frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open `http://127.0.0.1:5173/`. Seed mode is enabled by default. Demo accounts are `staff` and `member`, both using `matchday123`. Demo data, session state, selected theme, and submitted receipts are saved in that browser's `localStorage`.

Run the checks before publishing:

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

The Playwright end-to-end suite uses Chromium. Install its browser once with `npx playwright install chromium` if the browser binary is not present.

## Vercel project settings

The frontend is published in the separate public repository [suyash2q-eng/sports-club-management-frontend](https://github.com/suyash2q-eng/sports-club-management-frontend). This preserves the parent Django repository's existing `.gitignore` tracking boundary. Import that frontend repository into Vercel; do not use the parent Django repository for this SPA deployment.

In Vercel, import the separate frontend repository and use:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Root directory | `./` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js version | 24.x |

Keep `vercel.json` at the root of that repository. It rewrites deep links to `index.html`; React Router then renders the matching page or its in-app 404 screen.

### Seeded demo deployment

Set this Vercel environment variable for Preview and Production:

```text
VITE_ENABLE_SEED_DATA=true
```

No server credentials are needed for seed mode. Each browser gets its own editable demo database. This is a frontend demonstration only; `localStorage` is not a shared or authoritative membership/payment store.

### API-connected deployment

Set `VITE_ENABLE_SEED_DATA=false` and configure the API variables in Vercel:

```text
VITE_API_BASE_URL=https://api.example.com/api
VITE_API_TIMEOUT=15000
VITE_AUTH_MODE=session
VITE_ADMIN_URL=https://api.example.com/admin/
VITE_API_BROWSER_URL=https://api.example.com/api/
```

The API must implement the contract in [`api-contract.md`](api-contract.md), including JSON authentication, staff authorization, checkout, and receipt access. The existing Django project does not currently provide all of those JSON endpoints: the SPA's HTTP adapter intentionally returns `501` for checkout and receipts. Configure CORS for the Vercel origin, HTTPS, Django trusted origins, CSRF cookie/header behavior, and cross-site session-cookie settings before enabling session auth. Session mode is the only complete end-to-end auth path in this adapter. Bearer mode sends a token already stored as `matchday-token`, but the current login adapter does not extract or save a token response; extend that flow before selecting bearer mode.

All `VITE_*` variables are embedded in the public client bundle. Never place secrets or private keys in them.

## Troubleshooting

- **A deep link returns a Vercel 404:** confirm `vercel.json` is present at the deployment root and the project builds to `dist`.
- **The app still shows demo data:** check that `VITE_ENABLE_SEED_DATA=false` was set for the deployment environment and redeploy after changing it.
- **API requests fail before reaching Django:** verify the API base URL, browser network errors, HTTPS, CORS origin, credentials, and CSRF configuration.
- **Checkout or receipt displays a 501:** the configured API does not yet implement the corresponding operations; see [`api-contract.md`](api-contract.md).
- **Admin links lead back to the SPA:** set `VITE_ADMIN_URL` to the deployed Django admin URL. Leave `VITE_API_BROWSER_URL` empty to hide that optional link.
- **The SPA is missing from the GitHub import screen:** this parent repository ignores `frontend/`; use the separate frontend repository path described above.
