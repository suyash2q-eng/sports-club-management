# API Gap Report

**Audit scope:** current React frontend (`frontend/src/App.tsx`, API service/types/config, documented interaction audit), current Django route declarations and read-only DRF viewsets, and the provisional 14-model reference in `sports/models.py`.

**Schema caveat:** no separately supplied schema artifact was found. Findings about fields, FKs, and constraints are provisional until checked against the owner's schema.

## Executive result

The API documentation and integration are **not complete** against the requested checklist. `docs/api-contract.md` is a useful partial adapter contract, but the four requested specification files were absent before this audit and have now been drafted. Existing JSON endpoints cover the 14 resource collection families and staff dashboard, but important permission and method mismatches prevent API mode from supporting current frontend flows.

## Existing vs. required

| Area | Existing in repository | Frontend requirement / gap |
|---|---|---|
| Resource reads | 14 DRF `ReadOnlyModelViewSet` families under `/api/` | All 14 collection reads are used. Public homepage queries sports and tournaments anonymously, but those viewsets use `IsAdminUser`; public requests will be denied. |
| Operational read permissions | Current operational SPA routes are mostly authenticated-member routes | Existing DRF viewsets all use `IsAdminUser`; members therefore cannot read several screens the SPA allows them to open. Scope personal attendance/enrollment/registration data to the member; expose only non-sensitive directories as appropriate. |
| Staff directory privacy | `/staff` is an authenticated route in the SPA; the API serializer returns phone, email, and salary | Decide whether `/staff` is staff-only (and align route access) or provide a restricted member-safe representation. Do not expose salary/contact data to every authenticated member by default. |
| Dashboard | `GET /api/dashboard/`, staff-only | Staff aggregates exist. Member `my_payments` and `my_subscriptions` are absent from `httpService.getDashboard()` output, despite being expected by `DashboardData` and the member dashboard. |
| Auth | Django template/form routes exist; no JSON auth routes are registered | Frontend API adapter expects JSON login/signup/logout. `/auth/me/` is configured but unused. No bearer refresh call exists. |
| Payment approval | A Django route exists at `/payments/{id}/status/`; DRF PaymentViewSet is read-only | Frontend calls `${VITE_API_BASE_URL}/payments/{id}/status/` with default base `/api`, i.e. `/api/payments/{id}/status/`. That API route is not registered; the existing page route is outside `/api` and is not a DRF JSON action. |
| Training sessions | DRF TrainingSessionViewSet is read-only; server-rendered session form routes exist | Frontend API adapter calls POST, PATCH, DELETE under `/training-sessions/`; no equivalent write operations are available in the DRF viewset. |
| Attendance | DRF AttendanceViewSet is read-only; server-rendered attendance form routes exist | Frontend API adapter calls POST, PATCH, DELETE under `/attendance/`; no equivalent write operations are available in the DRF viewset. |
| Checkout | Existing Django form/template route; API adapter returns `501` | JSON `POST /checkout/{plan_slug}/` is required for API mode; validate profile input and UTR/duplicate rules server-side. |
| Receipt | Existing Django page route; API adapter returns `501` | JSON receipt read is required for API mode; enforce staff/owner authorization. |
| Tournament registration | Read-only view and read-only DRF viewset | Current frontend has no registration mutation form or DataService mutation. A registration POST is not currently required. |
| Versioning | Frontend default base is `/api`; Django router is unversioned `/api/` | Target contract needs `/api/v1/`; frontend config or a compatibility routing strategy must later align with it. |
| Filtering/search | Frontend fetches collections and filters/sorts in memory | No query params are sent by current `httpService`. Documented server search/filter params would require frontend adapter work to use them. |
| Pagination | `requestCollection()` accepts arrays or `{ results }` | It does not follow `next` or retain count/page metadata. A multi-page DRF response can silently omit later results. |
| Schema mapping | `api-contract.md` lists model-shaped fields; `sports/models.py` has 14 model classes | No separately supplied schema, full relationship/constraint verification, or approved schema-to-endpoint mapping was available. |

## CRUD and operation coverage

Counts are separated to avoid implying that read-only UI modules need mutations:

- **Frontend service interface:** 27 method-level API operations. Twenty-five currently issue HTTP requests; checkout and receipt are explicit `501` stubs. The unused `/auth/me/` constant is additional to those 27 methods.
- **Read coverage:** 14 of 14 modeled resource collections have frontend list methods and DRF read-only route families. This is 100% list-read route coverage, but not permission/data completeness.
- **Write-capable frontend resources:** TrainingSession and Attendance. The frontend requires three mutation methods for each (POST, PATCH, DELETE), six total. Compatible DRF write coverage is **0/6 = 0%** because both viewsets are read-only.
- **Custom payment operation:** payment approval/rejection is one additional required business mutation. A page-level route exists, but not at the frontend's `/api/...` URL and not as a JSON DRF endpoint; compatible API coverage is **0/1**.
- **Checkout and receipt:** two API-mode operations are required by the frontend service interface but both return 501 without making a request: **0/2 implemented in the API adapter**.
- A schema-wide full-CRUD percentage is **not computable** until the supplied schema is available. Twelve current collection modules have no create/update/delete UI, so CRUD for them is not currently a frontend requirement. GET-by-ID and PUT are not called by current frontend code.

The older `api-contract.md` names all six session/attendance mutation operations and the payment-status action, so its *operation-name* coverage is 7/7; that does not mean these operations are implemented or fully specified.

## Missing or incomplete documentation requirements

- Separate `API_REQUIREMENTS.md`, `API_ENDPOINTS.md`, `API_SCHEMA_MAPPING.md`, and `API_GAP_REPORT.md` were absent before this audit.
- The older contract does not consistently give each endpoint required/optional fields, query parameters, response examples, status codes, auth/permission rules, or table relationships.
- It has no schema-by-schema uniqueness, nullability, and cardinality verification.
- It does not settle cookie-session versus bearer-token auth behavior. Bearer mode currently lacks token persistence and refresh integration; cookie mode still requires JSON auth routes and an agreed identity bootstrap.
- It documents pagination as a possible `results` envelope, but not end-to-end traversal, and the frontend cannot consume all pages.
- It does not clearly distinguish existing routes from proposed target routes or consistently identify the `/api` versus `/api/v1` prefix.

## Required decisions before backend development

1. Supply/approve the database schema; reconcile it with the provisional model mapping in `API_SCHEMA_MAPPING.md`.
2. Approve `/api/v1/` as the target base and decide whether the frontend API base will change or a compatibility route will be provided.
3. Approve anonymous list permissions for homepage sports and tournaments; keep member/staff/payment data private.
4. Choose session-cookie auth or a complete bearer-token lifecycle. Do not enable the current incomplete bearer mode as-is.
5. Decide whether dashboard personal data belongs in the dashboard response or dedicated authenticated self-service endpoints. The current UI needs own payments/subscriptions.
6. Provide JSON checkout, receipt, payment-status, session mutation, and attendance mutation operations with the permissions and field validation listed in `API_ENDPOINTS.md`.
7. Choose a pagination contract and update the frontend adapter before returning multiple pages.

No backend or frontend implementation changes are included in this report.
