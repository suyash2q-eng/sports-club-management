# React frontend implementation audit

## Pages and access rules

| Route | Audience | Status |
| --- | --- | --- |
| `/` | Public | Editorial homepage, coach spotlight, memberships, tournaments, embedded auth |
| `/login`, `/signup` | Public | Sign-in and member registration |
| `/dashboard` | Authenticated | Staff overview or member-only subscriptions and receipts |
| `/checkout/:planSlug`, `/receipt/:receiptNo` | Authenticated | UPI/cash checkout and owner/staff receipt view |
| `/coaches`, `/staff`, `/sports`, `/facilities`, `/equipment`, `/sessions`, `/attendance`, `/tournaments`, `/registrations` | Authenticated | Directory and operations views |
| `/members`, `/memberships`, `/payments` | Staff only | Directory, plan/subscription, and payment approval views |
| `/access-denied` | Authenticated | Staff-only access explanation |
| `*` | Public | In-app not-found page; legacy Django paths redirect to SPA routes |

Client route guards hide protected views and guide navigation. They are not a replacement for server-side authorization in API mode.

## Interaction coverage

- Light/dark/system theme with localStorage persistence.
- Responsive navigation drawer and settings menu.
- Searchable directory/payment tables and role-aware navigation.
- Staff payment approval/rejection with query refresh.
- Weekly timetable and list modes, week navigation, filters, session CRUD, and attendance record CRUD in seed mode.
- Checkout supports plan switching, UPI QR display, UPI ID copying, UPI app URI, cash mode, UTR validation, receipt navigation, and receipt printing.
- Coach spotlight modal supports click, backdrop dismissal, and Escape.
- Seed mode stores the demo database, identity, theme, and remembered receipt numbers in browser localStorage.

## Visual parity reference

The SPA uses the Django page markup and `static/css/style.css` as its visual reference. Yeager is applied to display/headline roles across the site, while Inter remains the body/UI face. The Yeager OTF weights and bundled license are stored in `frontend/public/fonts/yeager/`; the typeface is by Jeremy Nelson / Jeremy Nelson Design. Bootstrap Icons, original CSS variables, and local images complete the visual system. Django templates were left unchanged.

## Automated and browser verification

Verified during implementation:

- `npm run typecheck`
- `npm run lint` (Oxlint reports only the three React Fast Refresh `only-export-components` warnings in context modules)
- `npm test` — route alias, timetable marker, and icon mapping tests (7 unit tests)
- `npm run test:e2e` — role protection, legacy login redirect, member signup, UPI checkout/receipt, and staff session creation
- `npm run build`
- Browser checks on the public homepage, login, member dashboard, staff payment review, checkout/receipt, attendance, and timetable at desktop width.

The local browser verification found and fixed a nested-button markup issue in attendance cards; a subsequent browser reload had no console errors.

## Known integration limits

- API mode has no compatible JSON auth, checkout, or receipt operations yet. See [`api-contract.md`](api-contract.md).
- The existing Django root `.gitignore` intentionally ignores `frontend/`. The complete SPA is published separately at [suyash2q-eng/sports-club-management-frontend](https://github.com/suyash2q-eng/sports-club-management-frontend).
- Tournament registration pages are read-only in this frontend build; registration mutation endpoints are not part of the current JSON service contract.
- Directory tables are read-only except for the payment, session, and attendance operations explicitly supported by the current demo service.
