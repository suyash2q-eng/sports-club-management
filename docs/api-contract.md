# React SPA API contract

> **Status:** This is the existing unversioned frontend adapter contract (default API base `/api`), not the approved target endpoint specification. The versioned target inventory and requirements are in [`API_REQUIREMENTS.md`](API_REQUIREMENTS.md), [`API_ENDPOINTS.md`](API_ENDPOINTS.md), [`API_SCHEMA_MAPPING.md`](API_SCHEMA_MAPPING.md), and [`API_GAP_REPORT.md`](API_GAP_REPORT.md). Those documents use `/api/v1/` as a proposed target and mark the repository model schema as provisional until the separately supplied schema is verified.

This document describes the JSON API expected when `VITE_ENABLE_SEED_DATA=false`. The SPA's seeded localStorage service is the default and does not require these endpoints.

## Base URL and conventions

- Configure `VITE_API_BASE_URL` as the API root, for example `https://api.example.com/api`.
- Resource lists may be a JSON array or a Django REST Framework pagination object with a `results` array.
- Requests send `Accept: application/json`; JSON bodies use `Content-Type: application/json`.
- Cookie/session mode includes credentials and sends the `csrftoken` cookie as `X-CSRFToken` on requests. Bearer mode reads `matchday-token` and sends `Authorization: Bearer <token>`.
- Non-2xx responses should include a readable `detail`, `error`, or `message` string. The client translates these into inline errors and notifications.
- Date values use ISO `YYYY-MM-DD`; time values use `HH:mm` or `HH:mm:ss`.

## Required identity and auth endpoints

These are expected by the adapter but are not currently exposed as JSON endpoints by the Django project.

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| POST | `/auth/login/` | `{ "username": "…", "password": "…" }` | `AuthUser` |
| POST | `/auth/signup/` | `{ "username": "…", "email": "…", "name": "…", "password": "…" }` | `AuthUser` |
| POST | `/auth/logout/` | Empty body | `204` or JSON |
| GET | `/auth/me/` | Authenticated request | `AuthUser` |

`AuthUser` fields: `id`, `username`, `email`, `name`, `role` (`staff` or `member`), `isStaff`, and `isSuperuser`. Authorization must be enforced by the server; client-side route guards only improve navigation and are not security controls.

## Read endpoints

The `GET` resource endpoints correspond to `frontend/src/config/endpoints.ts`:

| Path | Response record fields |
| --- | --- |
| `/dashboard/` | `counts`, `total_revenue`, `upcoming_session_ids`; the adapter maps these into dashboard counts and upcoming sessions |
| `/members/` | `member_id`, `name`, `age`, `gender`, `phone`, `email`, `address` |
| `/coaches/` | `coach_id`, `name`, `age`, `gender`, `phone`, `sport`, `sport_name`, `experience` |
| `/staff/` | `staff_id`, `name`, `gender`, `phone`, `email`, `role`, `salary` |
| `/sports/` | `sport_id`, `sport_name`, `sport_type`, `fees`, `duration`, `description`, `category` |
| `/memberships/` | `membership_id`, `plan_name`, `duration`, `fees`, `start_date`, `end_date`, `status` |
| `/member-memberships/` | `record_id`, `member`, `member_name`, `membership`, `plan_name`, `joining_date`, `expiry_date`, `amount`, `status` |
| `/payments/` | `payment_id`, `member`, `member_name`, `amount`, `payment_date`, `payment_mode`, `payment_status`, `receipt_no` |
| `/facilities/` | `facility_id`, `facility_name`, `location`, `capacity`, `sport`, `sport_name`, `opening_time`, `closing_time` |
| `/equipment/` | `equipment_id`, `equipment_name`, `sport`, `sport_name`, `quantity`, `price`, `equipment_condition`, `purchase_date` |
| `/training-sessions/` | `session_id`, `sport`, `sport_name`, `coach`, `coach_name`, `facility`, `facility_name`, `session_date`, `session_time`, `duration` |
| `/attendance/` | `attendance_id`, `member`, `member_name`, `session`, `session_label`, `attendance_date`, `status`, `check_in_time`, `remarks` |
| `/session-enrollments/` | `enrollment_id`, `member`, `member_name`, `session`, `session_label`, `enrollment_date`, `status`, `fee`, `payment_status` |
| `/tournaments/` | `tournament_id`, `tournament_name`, `sport`, `sport_name`, `venue`, `start_date`, `end_date`, `entry_fee` |
| `/tournament-registrations/` | `registration_id`, `member`, `member_name`, `tournament`, `tournament_name`, `registration_date`, `team_name`, `payment_status`, `result` |

The current adapter fetches lists and applies text filters client-side. The dashboard response should include only data visible to the authenticated user. In particular, a member must only receive their own payments and memberships.

## Mutations

| Method | Path | Payload / behavior |
| --- | --- | --- |
| POST | `/payments/{payment_id}/status/` | URL-encoded `action=approve` or `action=reject`; staff only |
| POST | `/training-sessions/` | `{ sport, coach, facility, session_date, session_time, duration }`; staff only |
| PATCH | `/training-sessions/{session_id}/` | Same fields as create; staff only |
| DELETE | `/training-sessions/{session_id}/` | Staff only; return `204` |
| POST | `/attendance/` | `{ member, session, attendance_date, status, check_in_time, remarks }`; staff only |
| PATCH | `/attendance/{attendance_id}/` | Same fields as create; staff only |
| DELETE | `/attendance/{attendance_id}/` | Staff only; return `204` |

Validate relationships and permissions on the server. Session durations should be 15–300 minutes. Attendance status is `present`, `late`, or `absent`; check-in time is nullable; remarks are limited to 100 characters.

## Checkout and receipt endpoints not yet implemented

The HTTP adapter currently returns `501` for these operations because the existing Django checkout is a template/form workflow, not a JSON API. To enable them, add secure endpoints with the following behavior:

| Method | Path | Required behavior |
| --- | --- | --- |
| POST | `/checkout/{plan_slug}/` | Authenticated member checkout; validate plan and profile fields; for UPI require an 8–24 character UTR; create payment and subscription in `pending` state; reject duplicate UTRs; return `{ receiptNo, paymentId, status }` |
| GET | `/payment/receipt/{receipt_no}/` | Return `{ payment, subscription }`; allow staff or the owning member/receipt holder only |

Checkout input fields are `name`, `phone`, `age`, `gender`, `address`, `paymentMode` (`UPI` or `Cash`), and `utr`. The production server must verify payment status; the client must never mark a payment as paid based on form submission alone.

## Existing Django integration gap

The current project exposes DRF resource serializers and Django form-based login, signup, checkout, and receipt pages. It does not currently provide the JSON auth, checkout, or receipt contract above. In API mode, the dashboard adapter also leaves `myPayments` and `mySubscriptions` empty until the API supplies those user-scoped collections. Seed mode remains the complete local demo path until the backend contract is implemented.
