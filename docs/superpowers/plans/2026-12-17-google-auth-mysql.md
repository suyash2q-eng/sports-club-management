# Google Authentication & MySQL Implementation Plan

> **For agentic workers:** Implement task by task with tests; use TDD for behavior changes.

**Goal:** Add Google sign-in, application JWT authentication, and a fresh MySQL schema to the existing Sports Club application while preserving its current frontend, server-rendered pages, and domain models.

**Architecture:** Keep Django’s built-in user model and create the new schema from the existing `sports/models.py` through migrations, adding a unique Google identity mapping and an explicit user-to-member relationship. Verify Google ID tokens on the backend, issue application JWTs, keep access tokens in React memory, and store rotating refresh tokens in a CSRF-protected HttpOnly cookie.

**Tech Stack:** Existing Django 5.2 / DRF and React 19 / Vite; `google-auth`; Simple JWT and its blacklist app; `django-cors-headers`; environment-variable reader; existing `mysqlclient`, subject to compatibility checks.

**Spec:** Approved design in the conversation; original task requirements supplied by the user.

## Global Constraints

- Keep the existing project; do not create a second backend or duplicate user table.
- Preserve existing Django server-rendered login and page behavior.
- Keep the current `/api/` route convention.
- Do not expose credentials in source, frontend bundles, logs, or responses.
- Mock Google verification in tests; real credentials are not required for tests.
- Treat initial migrations as targeting a new, empty database; inspect database state before applying to any existing database.
- Keep refresh tokens out of browser local storage and restrict credentialed requests to configured frontend origins.
- Do not claim live Google sign-in or MySQL connectivity until actually configured and tested.

## Review Focus

1. Bad signature, issuer, audience, expiry, or unverified Google email is rejected.
2. A Google email matching an existing account is never silently linked.
3. Repeated Google `sub` sign-ins cannot create duplicate identities/accounts.
4. Member-related records cannot be read by another member through manipulated IDs.
5. Refresh rotation, blacklist/logout, CORS, and CSRF checks reject invalid use.

---

### Task 1: Environment settings, dependencies, and schema foundation

**Files:** `myproject/settings.py`, `.gitignore`, `.env.example`, dependency manifest, `sports/models.py`, `sports/migrations/`; backend tests.

- [ ] Identify the dependency manifest and check versions/compatibility for Python 3.13 and Django 5.2.
- [ ] Write failing settings/model tests for environment-based MySQL configuration, secure debug/host defaults, unique Google subject, optional explicit member association, and unchanged club model table/field definitions.
- [ ] Run tests and confirm expected failures.
- [ ] Add environment parsing, MySQL settings, CORS/CSRF origins, JWT lifetimes, and secure production cookie settings.
- [ ] Add only compatible Google Auth, Simple JWT, blacklist, CORS, and env-reader dependencies as needed; retain `mysqlclient`.
- [ ] Add a Google identity model with unique `sub` and one-to-one Django user; add nullable one-to-one `Member.user` for explicit ownership association.
- [ ] Generate and inspect migrations; ensure the intended fresh-database plan is additive and does not rename/drop tables.
- [ ] Run focused tests and migration consistency checks.

**Interface:** The identity record maps exactly one Google subject to a Django user; `Member.user` is the ownership relation used by member-scoped APIs.

### Task 2: Google verification and JWT lifecycle endpoints

**Files:** new `sports/authentication.py`, `sports/auth_serializers.py`, `sports/auth_views.py`; `sports/urls.py`; backend auth tests.

- [ ] Add failing tests for valid/invalid/expired/wrong-audience/unverified tokens, account creation/repeat login, duplicate subject, existing-email conflict, and missing client ID.
- [ ] Run those tests and confirm the expected failures.
- [ ] Verify ID tokens through Google Auth with configured audience; require appropriate issuer, subject, verified email, and valid timing claims. Ignore client-supplied profile claims.
- [ ] Atomically find/create identity by `sub`; refuse silent linking when an email is already used by another user.
- [ ] Implement `POST /api/auth/google/`, `POST /api/auth/token/refresh/`, `POST /api/auth/token/verify/`, `POST /api/auth/logout/`, and `GET /api/auth/me/`.
- [ ] Configure access/refresh lifetimes, rotation, blacklist-after-rotation, bearer authentication, HttpOnly refresh cookie, CSRF validation, and auth throttling.
- [ ] Run focused auth tests including old/blacklisted refresh-token rejection.

**Interface:** Google login returns `{access, user}` and sets a refresh cookie; refresh rotates the cookie and returns a new access token; `/me/` returns server-derived identity/role.

### Task 3: API permissions, ownership, and health

**Files:** focused permission/API modules under `sports/`, `sports/urls.py`, minimal changes to `sports/views.py`; API tests.

- [ ] Add failing tests for anonymous rejection, staff-only resources, member queryset scope, receipt ownership, and health response privacy.
- [ ] Run tests and observe failures before implementation.
- [ ] Apply explicit per-resource authentication and staff permissions; keep member directories, staff/payment/membership administration private.
- [ ] Scope member data using only `request.user`’s explicit `Member.user` relation, never client-provided ownership IDs.
- [ ] Keep only homepage-required sports/tournament data public, with intended public fields.
- [ ] Add `GET /api/health/` and `GET /api/health/database/`, reporting status only without credentials, hostnames, or exception details.
- [ ] Run API permission tests and backend test suite.

### Task 4: React Google login and JWT lifecycle

**Files:** `frontend/src/pages/AuthPage.tsx`, `frontend/src/features/auth/AuthContext.tsx`, `frontend/src/services/httpClient.ts`, `frontend/src/services/httpService.ts`, `frontend/src/config/endpoints.ts`, `frontend/src/config/env.ts`, frontend auth tests.

- [ ] Add failing tests for GIS success/failure/cancellation, loading, Bearer header, refresh on eligible 401, `/me/` bootstrap, and logout cleanup.
- [ ] Confirm those tests fail against the current auth implementation.
- [ ] Load GIS with the public client ID only; send the resulting credential to the Google auth endpoint.
- [ ] Keep access JWT in memory; add Bearer auth and one serialized refresh retry with cookie credentials and CSRF protection; prevent loops.
- [ ] Bootstrap through refresh and `/me/`, clear auth/query state at logout, preserve demo seed mode and current username/password path.
- [ ] Provide clear error/cancel feedback while preserving redirect and existing design.
- [ ] Run frontend typecheck, tests, lint, and build.

### Task 5: Fresh MySQL initialization and integration checks

**Files:** migrations and test configuration/helper only if necessary.

- [ ] Test model relationships, subject uniqueness, member association, and scoped querysets using Django’s test DB.
- [ ] Run `makemigrations --check`, Django checks, and backend tests.
- [ ] Review migration operations; do not execute them against populated databases.
- [ ] After owner supplies MySQL credentials and an empty target database, verify connectivity, migrate, and inspect created domain/auth tables.
- [ ] If MySQL is not configured, report the live check as not run; SQLite tests are not evidence of MySQL connectivity.
- [ ] Test endpoint routes and auth states with mocked Google verification.

### Task 6: Setup, API, deployment documentation, final checks

**Files:** `AUTH.md`, `AUTHENTICATION_SETUP.md`, `DATABASE_SETUP.md`, `API_DOCUMENTATION.md`, `DEPLOYMENT.md`, `.env.example`, existing API/deployment docs.

- [ ] Document the implemented GIS ID-token flow and required/optional credentials in beginner-friendly `AUTH.md`; only describe redirect/callback URLs if the actual flow uses them.
- [ ] Ensure `AUTH.md` matches `.env.example`, cookie behavior, and `AUTHENTICATION_SETUP.md`.
- [ ] Document MySQL setup/fresh migrations/schema mapping, API contracts/errors, and production HTTPS/CORS/CSRF requirements.
- [ ] Search changed files for hardcoded credentials and ensure `.env` is Git-ignored.
- [ ] Run Django tests/checks/migration check plus frontend tests/typecheck/lint/build and browser checks on the configured existing Vite server if available.
- [ ] Report separately whether Google, MySQL, and production behavior were actually live-tested.

## Verification boundaries

Mocked Google tests validate backend behavior, not Google Cloud setup. Django checks and SQLite-backed tests do not establish MySQL connectivity. Real sign-in needs an OAuth client ID and authorized origin; live MySQL verification needs configured credentials and an empty target database.
