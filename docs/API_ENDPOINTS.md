# API Endpoint Inventory

**Status:** Proposed target contract, derived from the current frontend and provisional repository schema. Verify `sports/models.py` against the separately supplied schema before backend development. This file specifies endpoints only; it does not implement them.

**Existing vs. proposed:** Unless explicitly marked as existing below, every `/api/v1/...` path is proposed. Current code registers the 14 collection resources under unversioned `/api/` as read-only DRF viewsets, plus the staff-only `/api/dashboard/`. The existing Django auth, checkout, receipt, session, attendance, and payment-status routes are template/form or non-API workflows and are not equivalent to the proposed JSON endpoints.

## Conventions

- **Base:** `/api/v1/`; trailing slashes are used consistently.
- **Content:** JSON request and response bodies. `Accept: application/json`; JSON mutations use `Content-Type: application/json`. Payment status is the current exception and uses URL-encoded `action`.
- **Success shapes:** collections use DRF page-number pagination: `{ "count": n, "next": url|null, "previous": url|null, "results": [...] }`. Single objects are JSON objects. Deletes return `204 No Content`.
- **Pagination parameters:** `page` and `page_size`. The frontend currently reads only the first `results` array and does not follow `next`; paginated operation requires a later frontend integration change. Until then, return a complete raw array or a single-page `{results}` response.
- **Errors:** DRF-compatible JSON, normally `{ "detail": "…" }`; validation may use `{ "field_name": ["…"] }`.
- **Common statuses:** `200` read/update/action success; `201` create success; `204` delete/logout success; `400` validation; `401` unauthenticated; `403` forbidden; `404` missing record; `409` duplicate UTR/unique conflict; `405` unsupported method; `500` unexpected server failure.
- **Versioning:** these are target `/api/v1` paths. Current frontend constants default to `/api` and current Django routes are unversioned, so this is a documented migration requirement, not an existing route claim.

## Authentication

The frontend defaults to cookie/session mode (`credentials: include`, CSRF header on unsafe requests). Choose this or a complete bearer contract; the current bearer implementation does not persist a token or call refresh.

| Endpoint | Purpose / related data | Request | Response | Auth / permissions | Statuses |
|---|---|---|---|---|---|
| `POST /api/v1/auth/login/` | Authenticate a user | `{ "username": "…", "password": "…" }` | `AuthUser`: `{ id, username, email, name, role, isStaff, isSuperuser }`; cookie mode also sets server session cookie | Anonymous | `200`, `400`, `401` |
| `POST /api/v1/auth/signup/` | Create a member account and its identity/profile relationship as decided by the approved schema | `{ "username": "…", "email": "…", "name": "…", "password": "…" }` | `AuthUser`; new account must be a member, never client-selected staff | Anonymous | `201`, `400`, `409` |
| `POST /api/v1/auth/logout/` | Invalidate current server session/token | Empty JSON body; cookie mode must accept CSRF | Empty body | Authenticated | `204`, `401` |
| `GET /api/v1/auth/me/` | Return server-verified current identity | None | `AuthUser` | Authenticated | `200`, `401` |
| `POST /api/v1/auth/refresh/` | Conditional only if bearer tokens are selected | Refresh credential per the chosen token design | New access token or documented error | Valid refresh credential | Not required for cookie/session mode; define statuses if bearer mode is completed |

`/auth/me/` exists in `frontend/src/config/endpoints.ts` but is not called by current `AuthContext`. Refresh is not called or configured by the frontend.

## Dashboard

| Endpoint | Purpose / related tables | Request | Response | Auth / permissions | Statuses |
|---|---|---|---|---|---|
| `GET /api/v1/dashboard/` | Role-aware aggregate for Member, MemberMembership, Payment, TrainingSession, Coach, Staff, Sport, Tournament | None; identity comes from authenticated request | Staff: `{ counts: { members, coaches, staff, sports, sessions, tournaments, payments }, total_revenue, upcoming_session_ids, recent_payments }`. Member: `{ counts, upcoming_session_ids, my_payments, my_subscriptions }`; member rows must be scoped to the authenticated user. Names and field casing must be aligned with `DashboardData` through the frontend adapter. | Authenticated; response fields vary by server-verified role | `200`, `401`, `403` |

**Current status:** `/api/dashboard/` exists and is staff-only. `/api/v1/dashboard/` is proposed. The current adapter maps counts, revenue, and upcoming-session IDs, fetches staff payments separately, and returns empty `myPayments`/`mySubscriptions` for members. The member dashboard is therefore not complete in API mode.

## Entity collection reads

Every response row includes its primary key. Relation IDs are writable fields where a frontend mutation exists; human-readable relation labels are read-only display fields. **Current status:** the unversioned `/api/{resource}/` route families exist as read-only DRF viewsets and require `IsAdminUser`. The versioned paths below are proposed. Current list filtering is client-side; query parameters below describe the target scalable contract and require client integration before use.

| Endpoint | Purpose / related tables | Response fields (per row) | Query parameters | Auth / permissions | Statuses |
|---|---|---|---|---|---|
| `GET /api/v1/sports/` | Sports list/search; Sport | `sport_id, sport_name, sport_type, fees, duration, description, category` | `search` optionally; `page,page_size` only after client pagination support | Anonymous list required by homepage; do not expose unrelated data | `200`, `400` |
| `GET /api/v1/members/` | Staff member directory; Member | `member_id, name, age, gender, phone, email, address` | `search` optionally; page params conditional | Staff only; sensitive contact fields must not be public | `200`, `401`, `403` |
| `GET /api/v1/coaches/` | Coach directory; Coach, Sport | `coach_id, name, age, gender, phone, sport, sport_name, experience` | `search` optionally; page params conditional | Authenticated; homepage currently uses local editorial coach content | `200`, `401`, `403` |
| `GET /api/v1/staff/` | Staff directory; Staff | `staff_id, name, gender, phone, email, role, salary` | `search` optionally; page params conditional | **Target: staff only.** Current `/staff` frontend route is only under `RequireAuth`; route/UI permission must be reconciled or member response must omit sensitive fields such as salary and personal contact data | `200`, `401`, `403` |
| `GET /api/v1/memberships/` | Membership plan directory; Membership | `membership_id, plan_name, duration, fees, start_date, end_date, status` | `search` optionally; page params conditional | Staff only in current route tree | `200`, `401`, `403` |
| `GET /api/v1/member-memberships/` | Subscription list; MemberMembership, Member, Membership | `record_id, member, member_name, membership, plan_name, joining_date, expiry_date, amount, status` | `search` optionally; page params conditional | Staff only for collection; members get own rows through dashboard | `200`, `401`, `403` |
| `GET /api/v1/payments/` | Payment review list; Payment, Member | `payment_id, member, member_name, amount, payment_date, payment_mode, payment_status, receipt_no` | `search` optionally; status filter optional only if added to client | Staff only; members get own rows through dashboard/receipt | `200`, `401`, `403` |
| `GET /api/v1/facilities/` | Facility list; Facility, Sport | `facility_id, facility_name, location, capacity, sport, sport_name, opening_time, closing_time` | `search` optionally; page params conditional | Authenticated | `200`, `401`, `403` |
| `GET /api/v1/equipment/` | Inventory; Equipment, Sport | `equipment_id, equipment_name, sport, sport_name, quantity, price, equipment_condition, purchase_date` | `search` optionally; condition/sport filters only if moved server-side | Authenticated | `200`, `401`, `403` |
| `GET /api/v1/training-sessions/` | Session calendar/list; TrainingSession, Sport, Coach, Facility | `session_id, sport, sport_name, coach, coach_name, facility, facility_name, session_date, session_time, duration` | Target filters: `search, sport, week, ordering, page, page_size`; current client sends none | Authenticated; staff mutations below | `200`, `401`, `403` |
| `GET /api/v1/attendance/` | Attendance list/calendar; Attendance, Member, TrainingSession | `attendance_id, member, member_name, session, session_label, attendance_date, status, check_in_time, remarks` | Target filters: `search, status, week, ordering, page, page_size`; current client sends none | Staff may read all; a member must only receive their own attendance. Current UI is available to any authenticated user, so this scope must be enforced server-side | `200`, `401`, `403` |
| `GET /api/v1/session-enrollments/` | Enrollment list; SessionEnrollment, Member, TrainingSession | `enrollment_id, member, member_name, session, session_label, enrollment_date, status, fee, payment_status` | `search` optionally; page params conditional | Staff may read all; a member must only receive their own enrollments | `200`, `401`, `403` |
| `GET /api/v1/tournaments/` | Public homepage calendar and tournament directory; Tournament, Sport | `tournament_id, tournament_name, sport, sport_name, venue, start_date, end_date, entry_fee` | `search` optionally; page params conditional | Anonymous list required by homepage | `200`, `400` |
| `GET /api/v1/tournament-registrations/` | Read-only registrations list; TournamentRegistration, Member, Tournament | `registration_id, member, member_name, tournament, tournament_name, registration_date, team_name, payment_status, result` | `search` optionally; page params conditional | Staff may read all; a member must only receive their own registrations | `200`, `401`, `403` |

The current UI does not call individual entity detail endpoints. Do not add `GET /{id}/` merely to claim CRUD coverage; add one only if a future frontend interaction requires a separately fetched record.

## Session operations

**Current status:** the frontend requires these JSON mutations, but the existing DRF TrainingSessionViewSet is read-only. Server-rendered session form routes are not equivalent JSON endpoints. All three mutations below are proposed.

| Endpoint | Purpose / related tables | Required request fields | Optional request fields | Response / statuses | Permission |
|---|---|---|---|---|---|
| `POST /api/v1/training-sessions/` | Create session; TrainingSession references Sport, Coach, Facility | `{ sport, coach, facility, session_date, session_time, duration }` | None currently defined | Created session with serializer fields; `201`, `400`, `401`, `403`, `409` | Staff |
| `PATCH /api/v1/training-sessions/{session_id}/` | Edit session | Any supplied subset of the create fields; current form sends all | None | Updated session; `200`, `400`, `401`, `403`, `404` | Staff |
| `DELETE /api/v1/training-sessions/{session_id}/` | Delete session | None | None | Empty body; `204`, `401`, `403`, `404`, or `409` if related-record policy blocks deletion | Staff |

The frontend demo validates related sport/coach/facility IDs, matching sport assignments, ISO date/time values, and duration 15–300 minutes. The server must validate these independently. The approved schema must determine deletion behavior for Attendance and SessionEnrollment references.

## Attendance operations

**Current status:** the frontend requires these JSON mutations, but the existing DRF AttendanceViewSet is read-only. Server-rendered attendance form routes are not equivalent JSON endpoints. All three mutations below are proposed.

| Endpoint | Purpose / related tables | Required request fields | Optional request fields | Response / statuses | Permission |
|---|---|---|---|---|---|
| `POST /api/v1/attendance/` | Create attendance; Attendance references Member and TrainingSession | `{ member, session, attendance_date, status }` | `check_in_time`, `remarks` | Created attendance with `member_name` and `session_label`; `201`, `400`, `401`, `403`, `409` | Staff |
| `PATCH /api/v1/attendance/{attendance_id}/` | Edit attendance | Any supplied subset of create fields; current form sends all | `check_in_time`, `remarks` may be null | Updated attendance; `200`, `400`, `401`, `403`, `404` | Staff |
| `DELETE /api/v1/attendance/{attendance_id}/` | Delete attendance | None | None | Empty body; `204`, `401`, `403`, `404` | Staff |

Frontend validation uses statuses `present`, `late`, `absent`; `check_in_time` is nullable; remarks are limited to 100 characters. Server validation is required.

## Payment approval

**Current status:** a Django page/workflow route exists at `/payments/{payment_id}/status/` outside `/api/`; it is not the JSON route below. The frontend calls a path relative to `/api`, while the DRF PaymentViewSet is read-only. The `/api/v1/` operation is proposed.

| Endpoint | Purpose / related tables | Request | Response | Auth / permissions | Statuses |
|---|---|---|---|---|---|
| `POST /api/v1/payments/{payment_id}/status/` | Approve/reject Payment and its matching pending MemberMembership | `application/x-www-form-urlencoded`: `action=approve` or `action=reject` | Updated Payment JSON | Staff only | `200`, `400`, `401`, `403`, `404`, `409` |

The current adapter expects this relative path beneath its API base. The existing Django status route is registered outside `/api/`, while the DRF PaymentViewSet is read-only; this endpoint is not currently compatible with API mode.

## Checkout and receipt

**Current status:** `/checkout/{plan_slug}/` and `/payment/receipt/{receipt_no}/` are Django page routes, not JSON API routes. The frontend's API adapter returns `501` for these operations. The `/api/v1/` routes below are proposed.

| Endpoint | Purpose / related tables | Request | Response | Auth / permissions | Statuses |
|---|---|---|---|---|---|
| `POST /api/v1/checkout/{plan_slug}/` | Submit checkout; Member, Membership, MemberMembership, Payment | `{ name, phone, age, gender, address, paymentMode, utr }`; `paymentMode` is `UPI` or `Cash` | `{ receiptNo, paymentId, status }`; payment and subscription start pending | Authenticated member; UTR 8–24 chars for UPI; server enforces duplicate UTR and ownership rules | `201`, `400`, `401`, `404`, `409` |
| `GET /api/v1/payment/receipt/{receipt_no}/` | Render receipt; Payment and related MemberMembership | None | `{ payment, subscription }` where `subscription` may be `null` | Staff or owning member only | `200`, `401`, `403`, `404` |

These are required by the frontend but `httpService.checkout()` and `httpService.getReceipt()` currently return `501` without making HTTP requests.

## Operations not required by current screens

- No frontend action submits a tournament registration; the registration module is read-only. Do not specify a registration `POST` until that UI exists.
- Homepage membership cards use `frontend/src/config/plans.ts`, and editorial coach profiles use local frontend content. They do not currently require membership-plan or coach API reads for those homepage sections.
- Access-denied and not-found screens are frontend-only states and have no endpoint requirement.
- Current directory modules do not create/update/delete members, coaches, staff, sports, facilities, equipment, memberships, enrollments, tournaments, or registrations.
- No frontend code calls a standard `PUT` endpoint. Session and attendance edits use `PATCH`.
- No frontend code calls standard detail reads for those entities; current views use collection data.
