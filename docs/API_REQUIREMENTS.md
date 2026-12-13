# Frontend API Requirements

**Status:** Provisional, based on the current React frontend and the 14 model classes in `sports/models.py`. The user-supplied schema has not been provided; confirm every schema mapping in `API_SCHEMA_MAPPING.md` against that source before backend work.

**Scope:** API contract requirements only. This document does not implement or certify a backend.

## Frontend inventory

`frontend/src/App.tsx` declares 19 concrete routes and one wildcard route. API requirements are driven by the 27 methods in `frontend/src/services/types.ts`; one additional `GET /auth/me/` path constant exists but is not currently called by the frontend.

| Frontend route or area | User action / data use | Related entities | Required endpoint operations | Access requirement |
|---|---|---|---|---|
| `/` homepage | Load public sports and upcoming tournament data | Sport, Tournament | `GET /sports/`, `GET /tournaments/` | Anonymous read must work; only public fields should be returned |
| `/` homepage | Display membership plan cards and editorial coach profiles | Frontend `MEMBERSHIP_PLANS` config and `editorialCoaches` content; no current database fetch | None for current UI | No endpoint requirement unless the frontend is changed to make these records database-managed |
| `/login`, embedded homepage sign-in | Submit username and password | Django user/auth identity | `POST /auth/login/` | Anonymous |
| `/signup`, embedded homepage sign-up | Create a member account | Django user/auth identity; Member profile as currently modeled | `POST /auth/signup/` | Anonymous; new account must not self-assign staff role |
| Header sign-out | End current session | Django user/auth identity | `POST /auth/logout/` | Authenticated |
| Auth identity bootstrap | Frontend has an `/auth/me/` endpoint constant; current `AuthContext` does not call it | Django user/auth identity | `GET /auth/me/` is recommended for server-verified identity restoration | Authenticated; return current role from server |
| `/dashboard` staff view | Show counts, revenue, upcoming sessions, recent payments | All dashboard count entities; TrainingSession, Payment | `GET /dashboard/`; collection reads for sessions and staff payments are also made by the current adapter | Staff only for staff metrics/payment data |
| `/dashboard` member view | Show upcoming sessions, own receipts/payments, own subscriptions | TrainingSession, Payment, MemberMembership, Member | `GET /dashboard/` must provide only the signed-in member's payment/subscription rows | Authenticated member; strictly own records |
| Homepage and `/sports` | Browse and search sports | Sport | `GET /sports/` | Public list for homepage; authenticated access may also be allowed |
| Homepage coach content and `/coaches` | Homepage uses editorial local content; directory loads club coaches | Coach, Sport | `GET /coaches/` for directory only | Authenticated; no public coach endpoint is required by the current homepage data calls |
| `/staff` | Search and display staff directory | Staff | `GET /staff/` | Sensitive staff fields require staff-only authorization; current route is only authenticated, so permission/UI scope is unresolved |
| `/members` | Search and display members | Member | `GET /members/` | Staff only; do not expose email, phone, or address publicly |
| `/memberships` | View plans and filter plan rows | Membership | `GET /memberships/` | Staff only in the current route tree |
| `/memberships` | View and filter member subscriptions | MemberMembership, Member, Membership | `GET /member-memberships/` | Staff only; member self-view is via dashboard, not this collection |
| `/payments` | Search/filter payments and approve or reject a payment | Payment, Member, MemberMembership | `GET /payments/`; `POST /payments/{payment_id}/status/` with `action=approve|reject` | Staff only; status action must update related pending subscription consistently |
| `/facilities` | Search and view facility records | Facility, Sport | `GET /facilities/` | Authenticated |
| `/equipment` | Search and view equipment inventory | Equipment, Sport | `GET /equipment/` | Authenticated |
| `/sessions` and dashboard | View/filter training sessions | TrainingSession, Sport, Coach, Facility | `GET /training-sessions/` | Authenticated; public homepage does not request sessions |
| `/sessions` | Create a session | TrainingSession, Sport, Coach, Facility | `POST /training-sessions/` | Staff only |
| `/sessions` | Edit a session | TrainingSession | `PATCH /training-sessions/{session_id}/` | Staff only |
| `/sessions` | Delete a session | TrainingSession; related attendance/enrollment policy must be explicit | `DELETE /training-sessions/{session_id}/` | Staff only; deletion/cascade behavior must match approved schema |
| `/attendance` | View/filter attendance | Attendance, Member, TrainingSession | `GET /attendance/` | Staff may view all; members must be scoped to their own attendance rows |
| `/attendance` | Create an attendance record | Attendance, Member, TrainingSession | `POST /attendance/` | Staff only |
| `/attendance` | Edit an attendance record | Attendance | `PATCH /attendance/{attendance_id}/` | Staff only |
| `/attendance` | Delete an attendance record | Attendance | `DELETE /attendance/{attendance_id}/` | Staff only |
| `/sessions` | View session enrollments | SessionEnrollment, Member, TrainingSession | `GET /session-enrollments/` | Staff may view all; members must be scoped to their own enrollments |
| `/tournaments` and homepage | Browse/search tournaments | Tournament, Sport | `GET /tournaments/` | Public list required for homepage; detail page access is authenticated |
| `/registrations` | View tournament registrations | TournamentRegistration, Member, Tournament | `GET /tournament-registrations/` | Staff may view all; members must be scoped to their own registrations |
| `/checkout/:planSlug` | Submit member profile, plan, payment mode, and UTR | Member, Membership, MemberMembership, Payment | `POST /checkout/{plan_slug}/` | Authenticated member; validate plan, ownership/profile, UTR, duplicate receipt/UTR, and pending states server-side |
| `/receipt/:receiptNo` | Load the payment receipt and related subscription | Payment, Member, MemberMembership | `GET /payment/receipt/{receipt_no}/` | Staff or owning member only |
| `/access-denied`, wildcard `*` | Explain authorization failure or show not-found page | None | None | These are frontend-only states; do not add API endpoints for them |

## Current request and data conventions

- The frontend's default API base is `/api`; the target contract in this specification is versioned at `/api/v1`. The frontend base URL must be configured to `/api/v1` (or its endpoint constants adjusted) before using the target routes.
- Frontend data uses snake_case entity fields and relationship IDs, with read-only display names such as `sport_name`, `coach_name`, `member_name`, and `session_label`.
- Checkout currently uses a TypeScript `CheckoutInput` with `paymentMode` and `utr`; the existing contract should preserve those names or document a deliberate adapter mapping.
- Session and attendance forms use `sport_id`, `coach_id`, `facility_id`, `member_id`, and `session_id` in TypeScript. The HTTP adapter maps these to relation fields `sport`, `coach`, `facility`, `member`, and `session` in JSON.
- Current list filtering/sorting is performed client-side after fetching collections. The adapter does not send `q`, status, sport, or week parameters to the API.
- The HTTP collection reader accepts a raw array or an object with `results`, but does not follow `next` links or retain pagination metadata. Do not enable paginated responses without a frontend pagination change; otherwise later pages are silently omitted.

## Authentication and authorization requirements

- Use either the existing session-cookie mode (credentials included, CSRF header on unsafe requests) or complete the bearer-token flow. Do not mix the two contracts implicitly.
- In session mode, login/signup must establish a server session and return an `AuthUser` shape. Logout must invalidate the server session. A refresh endpoint is not required for cookie sessions.
- In bearer mode, define token issue, storage, expiry, and refresh. The current frontend has no refresh call and does not save a token returned from login; this mode is not integration-ready.
- Server-side authorization is mandatory. `RequireAuth` and `RequireStaff` are client navigation guards only.
- Public `/` calls sports and tournament list queries before authentication, so those list responses must be anonymous-accessible or exposed through a dedicated public summary endpoint.
- Member dashboard responses must be scoped by the authenticated server identity, never by a client-provided member ID.

## Operations intentionally not required by current UI

- No tournament registration create/update/delete operation is currently called. `docs/frontend-audit.md` identifies registrations as read-only.
- Directory/table modules for members, coaches, staff, sports, memberships, facilities, equipment, payments, enrollments, tournaments, and registrations do not currently provide generic record create/update/delete forms. Do not add those mutations solely to claim CRUD completeness.
- The current client does not call `GET /{resource}/{id}/` or `PUT` for the listed resources. `PATCH` is used for session and attendance edits.

## Coverage counts

- 19 concrete frontend routes plus the wildcard route.
- 14 collection resource methods in `DataService`.
- 27 `DataService` methods total: 25 currently issue HTTP requests in API mode; checkout and receipt intentionally return `501` without sending a request.
- One extra `/auth/me/` endpoint constant is unused by current `AuthContext`.
- Schema-level field/constraint coverage is provisional until the separately supplied schema is checked.
