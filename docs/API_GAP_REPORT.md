# API Integration Status

**Current implementation:** The unversioned `/api/` backend now supports Google and password JSON authentication, application JWT access/refresh/logout, server-verified profile lookup, health endpoints, member-scoped dashboard billing, protected resource reads, and staff-only session/attendance writes.

Use the project-root [`API_DOCUMENTATION.md`](../API_DOCUMENTATION.md) for the implemented API contract and [`API_SCHEMA_MAPPING.md`](API_SCHEMA_MAPPING.md) for the fresh Django-managed schema. `API_ENDPOINTS.md` retains a separate proposed `/api/v1/` contract; `/api/v1/` is not currently implemented.

## Implemented

- Google GIS ID-token verification and safe user creation by Google `sub`.
- Existing-email conflict response; no email-only account linking.
- Password login/signup for the existing React forms.
- JWT bearer access, rotating refresh cookies, blacklist/logout, CSRF-protected refresh and logout, and `/auth/me/`.
- Authenticated dashboard with member-specific payments/subscriptions.
- Public sports/tournament catalogs; authenticated catalog/schedule reads; staff-only sensitive directories and billing tables.
- Member ownership filtering for attendance, session enrollments, tournament registrations, dashboard data, and page receipts through the explicit `Member.user` relation.
- Staff-only create/update/delete operations for training sessions and attendance.
- Generic app and database health status routes.

## Remaining frontend/API gaps

| Feature | Current behavior |
| --- | --- |
| JSON checkout | The React HTTP adapter returns `501`; existing Django checkout is a page/form flow. |
| JSON receipt retrieval | The React HTTP adapter returns `501`; existing Django receipts are page routes protected by explicit member ownership or staff role. |
| Payment approval JSON action | The frontend adapter expects `/api/payments/{id}/status/`, which is not registered. Existing approval is a staff-only Django page route. |
| Pagination | Resource lists are currently returned as full arrays; the frontend adapter only consumes one page. Pagination is not enabled. |
| Live Google credentials | Not supplied. Tests mock Google verification; real sign-in awaits owner configuration. |
| Live MySQL connection | Credentials/service were not supplied. Migration checks and tests use the configured local SQLite test database; they do not prove MySQL connectivity. |

The React seed/demo mode remains enabled by default. Set `VITE_ENABLE_SEED_DATA=false` and configure the backend API URL and public Google client ID to use API mode.
