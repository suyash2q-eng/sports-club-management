# API-to-Schema Mapping

## Source and confidence

**Provisional source:** `sports/models.py`, which contains 14 Django model classes with explicit `db_table` names. The separately supplied schema requested by the project owner was not present in the workspace when this document was drafted. Therefore this mapping is a repository-based provisional reference, not confirmation of the user's approved schema. Replace/verify it against the supplied schema before backend work.

No Django code was changed to produce this document.

## Entity and column mapping

`PK` = primary key. `FK` = required foreign key unless marked nullable. Fields marked optional are declared with `blank=True` and/or `null=True` in the current model file. Every FK shown below currently uses `DO_NOTHING`; this is the code's behavior, not a recommendation for deletion policy.

| Table / model | Primary key | Columns and current nullability | Unique constraints | Frontend API mapping |
|---|---|---|---|---|
| `attendance` / Attendance | `attendance_id` AutoField | `member` FK→Member, `session` FK→TrainingSession, `attendance_date` DateField, `status` CharField(20), `check_in_time` TimeField optional, `remarks` CharField(100) optional | None declared | `GET/POST /attendance/`; `PATCH/DELETE /attendance/{attendance_id}/` |
| `coach` / Coach | `coach_id` AutoField | `name` CharField(50), `age` IntegerField, `gender` CharField(10), `phone` CharField(15), `sport` FK→Sport, `experience` IntegerField | `phone` | `GET /coaches/` |
| `equipment` / Equipment | `equipment_id` AutoField | `equipment_name` CharField(50), `sport` FK→Sport, `quantity` IntegerField, `price` Decimal(10,2), `equipment_condition` CharField(30) optional, `purchase_date` DateField optional | None declared | `GET /equipment/` |
| `facility` / Facility | `facility_id` AutoField | `facility_name` CharField(50), `location` CharField(50), `capacity` IntegerField, `sport` FK→Sport, `opening_time` TimeField, `closing_time` TimeField | None declared | `GET /facilities/` |
| `member` / Member | `member_id` AutoField | `name` CharField(50), `age` IntegerField, `gender` CharField(10), `phone` CharField(15), `email` CharField(50) optional, `address` CharField(100) | `phone`; `email` (nullable and blankable) | `GET /members/`; used by attendance, payment, subscription, enrollment, and registration representations; member's own data must be identity-scoped |
| `member_membership` / MemberMembership | `record_id` AutoField | `member` FK→Member, `membership` FK→Membership, `joining_date` DateField, `expiry_date` DateField, `amount` Decimal(10,2), `status` CharField(20) optional | None declared | `GET /member-memberships/`; dashboard/receipt relationship data; updated by payment approval business rule |
| `membership` / Membership | `membership_id` AutoField | `plan_name` CharField(30), `duration` IntegerField, `fees` Decimal(10,2), `start_date` DateField optional, `end_date` DateField optional, `status` CharField(20) optional | `plan_name` | `GET /memberships/`; checkout selects plan by slug/name, but slug is frontend configuration, not a schema column |
| `payment` / Payment | `payment_id` AutoField | `member` FK→Member, `amount` Decimal(10,2), `payment_date` DateField, `payment_mode` CharField(20), `payment_status` CharField(20) optional, `receipt_no` CharField(30) | `receipt_no` | `GET /payments/`; `POST /payments/{payment_id}/status/`; checkout creates; receipt reads |
| `session_enrollment` / SessionEnrollment | `enrollment_id` AutoField | `member` FK→Member, `session` FK→TrainingSession, `enrollment_date` DateField, `status` CharField(20) optional, `fee` Decimal(10,2), `payment_status` CharField(20) optional | None declared | `GET /session-enrollments/` |
| `sport` / Sport | `sport_id` AutoField | `sport_name` CharField(50), `sport_type` CharField(30), `fees` Decimal(10,2), `duration` IntegerField, `description` CharField(100) optional, `category` CharField(30) | `sport_name` | `GET /sports/`; referenced by Coach, Equipment, Facility, Tournament, TrainingSession |
| `staff` / Staff | `staff_id` AutoField | `name` CharField(50), `gender` CharField(10), `phone` CharField(15), `email` CharField(50) optional, `role` CharField(30), `salary` Decimal(10,2) | `phone`; `email` (nullable and blankable) | `GET /staff/`; staff authorization is based on auth-user flags, not a declared Staff-to-user FK |
| `tournament` / Tournament | `tournament_id` AutoField | `tournament_name` CharField(50), `sport` FK→Sport, `venue` CharField(50), `start_date` DateField, `end_date` DateField, `entry_fee` Decimal(10,2) | None declared | `GET /tournaments/`; public homepage list and authenticated tournament directory |
| `tournament_registration` / TournamentRegistration | `registration_id` AutoField | `member` FK→Member, `tournament` FK→Tournament, `registration_date` DateField, `team_name` CharField(50) optional, `payment_status` CharField(20) optional, `result` CharField(30) optional | None declared | `GET /tournament-registrations/`; current UI is read-only |
| `training_session` / TrainingSession | `session_id` AutoField | `sport` FK→Sport, `coach` FK→Coach, `facility` FK→Facility, `session_date` DateField, `session_time` TimeField, `duration` IntegerField | None declared | `GET/POST /training-sessions/`; `PATCH/DELETE /training-sessions/{session_id}/` |

## Relationship cardinality inferred from current models

These are inferred from `ForeignKey` declarations. Re-check against the supplied schema. There are no `OneToOneField` or direct `ManyToManyField` declarations among the 14 models.

| Relationship | Cardinality | API representation currently expected |
|---|---|---|
| Sport → Coach | One Sport to many Coaches | `sport` ID + read-only `sport_name` |
| Sport → Facility | One Sport to many Facilities | `sport` ID + `sport_name` |
| Sport → Equipment | One Sport to many Equipment rows | `sport` ID + `sport_name` |
| Sport → Tournament | One Sport to many Tournaments | `sport` ID + `sport_name` |
| Sport → TrainingSession | One Sport to many TrainingSessions | `sport` ID + `sport_name` |
| Coach → TrainingSession | One Coach to many TrainingSessions | `coach` ID + `coach_name` |
| Facility → TrainingSession | One Facility to many TrainingSessions | `facility` ID + `facility_name` |
| Member → Attendance | One Member to many Attendance rows | `member` ID + `member_name` |
| TrainingSession → Attendance | One TrainingSession to many Attendance rows | `session` ID + `session_label` |
| Member → Payment | One Member to many Payments | `member` ID + `member_name` |
| Member → MemberMembership | One Member to many subscriptions | `member` ID + `member_name` |
| Membership → MemberMembership | One plan to many subscription records | `membership` ID + `plan_name` |
| Member → SessionEnrollment | One Member to many enrollments | `member` ID + `member_name` |
| TrainingSession → SessionEnrollment | One TrainingSession to many enrollments | `session` ID + `session_label` |
| Member → TournamentRegistration | One Member to many registrations | `member` ID + `member_name` |
| Tournament → TournamentRegistration | One Tournament to many registrations | `tournament` ID + `tournament_name` |

The following are many-to-many relationships represented by association tables, not direct M2M fields: Member↔Membership through `member_membership`; Member↔TrainingSession through `session_enrollment`; Member↔Tournament through `tournament_registration`.

## Schema facts not established by this source

- The code declares no composite unique constraints, check constraints, enum choices, or database indexes in these model `Meta` classes.
- Most non-nullable fields are required by the current Django model declarations; nullable/blankable exceptions are listed above. Actual database nullability must be checked against the supplied schema, because this file is described as auto-generated.
- `Member.email` and `Staff.email` are both nullable, blankable, and unique. Confirm the intended database's treatment of multiple null values.
- Auth identity is represented by `AuthUser` in the frontend, but there is no `User` model or `Staff`/`Member` one-to-one relation in `sports/models.py`. The identity-to-profile rule used by the demo is email-based and must be confirmed before designing production account linkage.
- The frontend has a configured membership plan slug, but the current Membership table has no slug column. The API must resolve the existing plan configuration to a Membership row without pretending that `slug` is a database column.
- Amounts are represented as `number` in TypeScript while database models use Decimal fields. The JSON numeric precision/serialization contract should be confirmed.

## Relationship endpoint needs

The current UI uses flattened relation labels and IDs; it does not call nested relationship endpoints. Collection representations should include the related fields named by the frontend types/serializers. Write operations must validate FK IDs server-side. Separate nested routes are not required by current frontend behavior.
