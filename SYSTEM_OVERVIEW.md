# UniVote — System overview

This document describes how the election management system is structured: data model, ballot lifecycle, auditing, and major API behaviors. Use it alongside the root **`README.md`** for setup and dependencies.

---

## 1. High-level architecture

- **Frontend:** Single-page app (React + Vite). Talks to the backend over HTTP with **JWT** bearer tokens.
- **Backend:** Django + Django REST Framework. Default database is **SQLite** (`backend/db.sqlite3`).
- **Authentication:** Custom user model (`api.User`) with email login; role is inferred from linked profiles (**Voter**, **Candidate**, **Admin**, **Auditor**, **Faculty**).
- **Media:** Candidate profile images are stored under `MEDIA_ROOT` (`backend/media/`) and served in **DEBUG** via Django static URL routing.

---

## 2. Roles and responsibilities

| Role | Typical use |
|------|-------------|
| **Admin** | Create/publish/archive elections, upload voter CSV, manage candidates, view admin reports (hourly activity, election overview, vote velocity / device & IP clusters). |
| **Voter** | Log in, open ballot when voting is open, cast one ballot per published election, view receipt. |
| **Candidate** | Often also a voter; may use ballot UI; can manage ballot-facing profile (`/api/me/candidate-profile/`). |
| **Auditor** | Read-only analytics: election results, program/year breakdowns, ballot timeline, apathy-style metrics (no vote mutation). |
| **Faculty** | Modeled in the schema; not central to the voting flows documented here. |

---

## 3. Authentication and tokens

- **Login:** `POST /api/login/` returns JWT **access** and **refresh** tokens (see project views).
- **Refresh:** `POST /api/token/refresh/` (SimpleJWT).
- **Authorization:** `Authorization: Bearer <access_token>` on API requests.
- **Password policy:** First-time / CSV-imported voters may have `must_change_password`; enforced before voting via API permissions.

---

## 4. Database model (conceptual tables)

Django creates extra tables for migrations, sessions, and auth internals. Below are the **domain** tables defined under `api/models.py`.

### 4.1 `api_user` (custom `User`)

Email-based `AbstractUser` subclass (`USERNAME_FIELD = email`, no `username`).

| Column (conceptual) | Notes |
|---------------------|--------|
| `id` | PK |
| `email` | Unique |
| `first_name`, `last_name` | |
| `password` | Hashed |
| `must_change_password` | Forces password change flow |
| Plus Django defaults | `is_active`, `is_staff`, `is_superuser`, timestamps, etc. |

### 4.2 `api_voter`

| Column | Notes |
|--------|--------|
| `user_id` | PK, FK → `api_user`, one-to-one |
| `student_number` | Unique |
| `voter_public_id` | UUID; anonymous-facing id for ballot UI |
| `year_level`, `degree_program` | Demographics for auditor charts |

### 4.3 `api_candidate`

| Column | Notes |
|--------|--------|
| `voter_id` | PK, FK → voter (candidate **is** a voter row; admin create requires that voter to exist already — usually CSV import) |
| `election_id` | FK → election (nullable until assigned) |
| `alias`, `party`, `description` | |
| `position` | Chairperson / Vice Chairperson / Councilor |
| `profile_photo` | Optional image |
| `created_at`, `updated_at` | |

### 4.4 `api_election`

| Column | Notes |
|--------|--------|
| `name`, `description` | |
| `start_datetime`, `end_datetime` | Checked constraint: end after start |
| `status` | `draft` \| `published` \| `archived` |
| `published_at` | Set when published |
| `created_by_id` | FK → user |
| `created_at`, `updated_at` | |

**Derived `state` (not a column):** `scheduled`, `ongoing`, `ended`, `archived`, or draft semantics — computed from `status` and wall-clock time (`USE_TZ = True`, default `TIME_ZONE = UTC`).

### 4.5 `api_electionenrollment`

Roster of voters eligible for a given election when enrollment rows exist.

| Column | Notes |
|--------|--------|
| `id` | PK |
| `election_id`, `voter_id` | Unique together |
| `created_at` | |

**Signal:** On `Candidate` save, if `election_id` is set, `ElectionEnrollment.get_or_create` runs so candidates are always enrolled in their election (`api/signals.py`).

### 4.6 `api_ballot`

One row per **(voter, election)** submission.

| Column | Notes |
|--------|--------|
| `id` | PK |
| `voter_id`, `election_id` | Unique together — at most one ballot per voter per election |
| `submitted_at` | Server time when row created |
| `client_submit_latency_ms` | Optional: browser-reported ms from ballot UI ready to submit |
| `device_fingerprint_hash` | SHA-256 hex of client-built fingerprint string |
| `submission_ip` | Server-observed client IP (best-effort; proxy-aware ops matter) |
| `submission_user_agent` | Server `User-Agent` from submit request (truncated) |
| `client_install_id` | Optional UUID persisted in browser `localStorage` for this site |

Together, fingerprint + install ID + IP + timestamps support **admin fraud-pattern reports** (clusters of distinct voters sharing signals).

### 4.7 `api_ballotline`

Normalized choices on a ballot.

| Column | Notes |
|--------|--------|
| `id` | PK |
| `ballot_id` | FK → ballot |
| `position` | Same labels as candidate positions |
| `candidate_id` | FK if voting for a candidate |
| `abstain` | True if abstaining that line |

Rules enforced in **`cast_ballot`**: chair and vice are single-seat; councilors allow multiple lines up to app limit; candidate IDs must belong to the active election.

### 4.8 `api_admin`, `api_auditor`, `api_faculty`

One-to-one extension tables from `api_user` — presence determines admin/auditor/faculty role routing on the frontend.

---

## 5. How ballots are stored

1. Client loads **`GET /api/voters/ballot-session/`** → election, candidates, whether ballot already cast.
2. Client submits **`POST /api/voters/cast-ballot/`** with `election_id`, structured choices, plus optional audit payload (`client_latency_ms`, `device_fingerprint`, `client_install_id`).
3. Server validates: voter role, password-not-forced-change, active election window, optional **enrollment** membership if any enrollment rows exist for that election, no duplicate ballot (`IntegrityError` → 409).
4. In a **transaction**, creates **`Ballot`** then **`BallotLine`** rows in bulk.
5. Audit fields on `Ballot` are populated from request metadata (IP, UA) and validated optional client fields.

Ballots are **immutable** after creation (no update API in normal flow); corrections are operational/procedural outside this schema.

---

## 6. Election lifecycle (admin)

Typical sequence:

1. **Draft:** `POST /api/elections/` then `PATCH` for dates/name.
2. **Publish:** `POST /api/elections/{id}/publish/` — sets status published; publishing another election archives the previously published one (see viewset logic).
3. **Unpublish:** Allowed only in certain states (e.g. not while voting is ongoing); clears published marker back to draft when permitted.
4. **Archive:** After voting ended, admin archives so a new cycle can be drafted.

Voters only receive a “votable” election when status is published **and** current time is within `[start_datetime, end_datetime]` (`_get_votable_election`).

---

## 7. Eligibility and turnout denominators

- **Admin overview and auditor reports:** ``eligible_voters`` is the number of voters with an **`ElectionEnrollment`** row for that election (same as **Voter roster**). With **no** enrollments yet, the eligible count is **0** and turnout uses that denominator.
- **`cast_ballot`:** The voter must have an **`ElectionEnrollment`** row for the active votable election — non-rostered voters receive **400** (“You are not enrolled for this election.”). **`GET /api/voters/ballot-session/`** returns **`is_enrolled`** and omits **`candidates`** when voting is open but the caller is not enrolled.

---

## 8. Admin features (reports & CSV)

### 8.1 Voter CSV import

- **Endpoint:** `POST /api/voters/upload-csv/` — **`IsAuthenticated` + `IsAdmin`**; multipart field **`file`** (`.csv`).
- **Columns:** Required header fields `first_name`, `last_name`, `student_number`, `email`, `year_level`, `degree_program` (case-insensitive names). See root **`README.md`** for examples.
- **Creates:** `User` (password = `student_number`, `must_change_password=True`) + `Voter`.
- **Enrollment:** If **`_get_published_election()`** is non-null at import time, **`ElectionEnrollment.objects.get_or_create(election=pub, voter=voter)`** runs — tying CSV voters to the roster used by **`cast_ballot`** when enrollments exist for that election.
- **Skips:** Existing `student_number`. **Errors:** Duplicate `email` for a new student number.
- **Integrates with voting:** `CannotVoteUntilPasswordChanged` blocks ballot API until **`POST /api/change-password/`**. After password change, voting follows normal enrollment + window checks (§7).

### 8.2 Voter roster (API)

- **List:** `GET /api/admin/election-voter-roster/{election_id}/?q=&limit=&offset=` — paginated voters with `enrolled` and `has_ballot`; archived elections return **404**.
- **Enroll:** `POST .../enroll/` JSON `{ "voter_ids": [...] }` — `get_or_create` per voter; response includes `created`, `already_enrolled`, `unknown_voter_ids`.
- **Unenroll:** `POST .../unenroll/` — deletes enrollment rows; voters with an existing **Ballot** for that election are listed in `blocked_has_ballot` and are not removed.

Admin UI: **Voter roster** section on the Admin Dashboard drives these endpoints.

### 8.3 Other admin APIs

- **Election overview:** `GET /api/admin/election-overview/{election_id}/` — eligible counts, ballots cast, turnout %, candidate counts by position.
- **Voting activity by hour:** `GET /api/admin/election-ballots-by-hour/{election_id}/?date=YYYY-MM-DD` — 24 buckets in Django’s active timezone.
- **Vote velocity:** `GET /api/admin/election-vote-velocity/{election_id}/?date=&period=&flagged_only=` — sequential gaps between ballot timestamps; flags gaps under a threshold (e.g. 5 seconds); optional latency Y-axis from stored client latency or deterministic fallback.
- **Submission clusters:** `GET /api/admin/election-device-fingerprints/{election_id}/` returns:
  - shared **fingerprint hash** across voters,
  - shared **`client_install_id`** across voters,
  - shared **`submission_ip`** across voters — each table lists clusters with distinct voter counts.

---

## 9. Auditor features

- **`GET /api/auditor/election-results/{election_id}/`** — aggregates: ballots cast, eligible voters, tallies by position/program/year, apathy-related breakdowns.
- **`GET /api/auditor/election-ballot-timeline/{election_id}/`** — daily counts by cohort for line charts.

Auditors **cannot** mutate elections or ballots via these endpoints.

---

## 10. REST surface (quick reference)

Router-backed:

- **`/api/elections/`** — CRUD + `active`, `publish`, `unpublish`, `archive`
- **`/api/candidates/`** — CRUD tied to published election rules

Selected function routes (`api/urls.py`):

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/login/` | Login |
| GET | `/api/me/` | Current user / role |
| GET/PATCH | `/api/me/candidate-profile/` | Candidate ballot photo/profile |
| POST | `/api/change-password/` | Password change |
| GET | `/api/voters/ballot-session/` | Ballot state |
| POST | `/api/voters/cast-ballot/` | Submit ballot |
| GET | `/api/voters/voting-receipt/` | Receipt |
| POST | `/api/voters/upload-csv/` | Voter import |
| GET | `/api/admin/election-voter-roster/<election_id>/` | Roster table (search + pagination) |
| POST | `/api/admin/election-voter-roster/<election_id>/enroll/` | Bulk enroll voters |
| POST | `/api/admin/election-voter-roster/<election_id>/unenroll/` | Bulk unenroll (blocked if voted) |

JWT: `/api/token/`, `/api/token/refresh/`.

---

## 11. Operational nuances

- **Time zones:** Stored datetimes are timezone-aware; hourly buckets use `timezone.get_current_timezone()`. Configure `TIME_ZONE` / `USE_TZ` for production expectations.
- **Client IP:** Behind reverse proxies, configure Django/trusted headers so `submission_ip` reflects the real client; otherwise clusters may reflect proxy IPs only.
- **CORS:** Allowed origins are listed in `backend/backend/settings.py` (default Vite dev URLs).
- **Security:** `DEBUG = True` and insecure `SECRET_KEY` in repo settings are for **development only** — replace for any real deployment.

---

## 12. Frontend routes (summary)

Defined in `frontend/src/App.jsx` — login, voter dashboard/vote/receipt, candidate dashboard/profile, admin dashboard, auditor dashboard, protected by role.

---

This overview reflects the codebase’s intent: **transparent ballot storage**, **role separation**, and **auditable metadata** for investigations alongside standard election administration.
