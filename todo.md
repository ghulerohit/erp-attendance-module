# Attendance Module — TODO

Your module marks attendance. You **must not own student records or user accounts** — those belong to SIS and Auth respectively. See `docs/PROJECT_CONTEXT.md`.

## 🔴 Red — Project Hygiene (Common Standards — do first)

These items are **the same for every module**. See `docs/PROJECT_CONTEXT.md` for full specs.

### H1. Adopt the canonical folder structure
**Why:** Your root layout is already clean — `README.md`, `backend/`, `frontend/`. Just align internal sub-structure.
**Change for this module:**
- **Verify `backend/` internals:** should be `backend/app/{main.py,core/,api/v1/,models/,schemas/,services/,dependencies/,db/}` with `backend/alembic/`, `backend/alembic.ini`, `backend/requirements.txt`, `backend/tests/`.
- **Verify `frontend/` internals:** should be `frontend/src/{api/,auth/,pages/,components/,hooks/}` with `frontend/package.json`, `frontend/vite.config.js`, `frontend/tailwind.config.js`.
- Add `docs/` if you have any markdown — currently you don't have stray docs which is good.
- After verification, root contains ONLY: `README.md`, `run.sh`, `run.ps1`, `.env.example`, `.gitignore`, `docs/` (if any), `backend/`, `frontend/`.

### H2. Add `run.sh` and `run.ps1`
**Why:** No setup script today; OCR-Tesseract is a system dep that often blocks first-time setup.
**Change:**
- `run.sh` + `run.ps1` at repo root — contract in `docs/PROJECT_CONTEXT.md`.
- Must: check Python 3.10+, Node 18+, Postgres 14+, **AND `tesseract-ocr` system package** (brew/apt/choco install with prompt — this is special for your module).
- venv; pip install; npm install; `.env.example`→`.env`; `alembic upgrade head`; start backend on **port 8006** + frontend on **port 5178**.

### H3. Frontend AuthGate — verify every page render
**Why:** Today faculty/student/admin all log in via your local `User` table. After your Module-Specific #1 (delete local User table), AuthGate becomes the only gate.
**Change:**
- `frontend/src/auth/AuthGate.jsx` (new) — wraps router. On mount + route change: `GET /api/auth/me` on your own backend. 401 → redirect to `${VITE_AUTH_URL}/login?redirect=<current>`. 200 → context.
- `frontend/src/api/client.js` (new) — single axios w/ auth interceptor.
- `backend/app/api/v1/auth.py` → `GET /api/auth/me` (decodes JWT, no local DB lookup needed once `User` table is dropped).
- Per-route role gating: faculty session/attendance routes `<AuthGate allowedRoles={['Faculty','admin']}>`; student self-view `<AuthGate allowedRoles={['Student']}>` matching `user_id`.

### H4. Handle every role explicitly (Faculty is critical here)
**Why:** Attendance has the strongest dependency on a Faculty role (which Auth hasn't formally added yet — see Auth todo H4). You must handle it, plus all 8 standard roles. TPO has a niche read-only need (checking placement-applicants' attendance for eligibility).
**Change:**
- `backend/app/core/roles.py` (new) — mirror Auth's `/api/roles/catalog`. Include `Faculty` with a comment "pending in Auth — coordinate with Auth module owner".
- `backend/app/dependencies/auth.py` — `require_roles(*allowed)` Depends.
- **Self-only enforcement:** Student endpoints must check `student_id == current_user.user_id`.
- **Faculty scoping:** Faculty can only mark/edit attendance for sessions where they're the assigned faculty (`AttendanceSession.faculty_id == current_user.user_id`).
- **HOD scoping:** HOD can mark/edit attendance for any session in their department.
- `frontend/src/pages/AccessDenied.jsx` (new) — see context.md.

**This module's role matrix:**

| Role | Access in Attendance |
|---|---|
| Student | `GET /attendance/students/me` only; view own register; no marking |
| Guest | 403 |
| admin | Full read/write on all sessions, all attendance, all reports |
| principal | Same as admin |
| vice_principal | Same as admin |
| hod | Full CRUD on sessions + attendance for **own department**; reports filtered to own dept |
| accountant | 403 |
| TPO | Read-only — `GET /attendance/students?student_ids=...` for filtering placement-applicants by attendance % (eligibility) |
| Faculty *(pending — but you need it now)* | `POST /sessions` for own classes, `POST /attendance/students` for own sessions only, `POST /ocr` for own sessions, view own classes' registers |

### H5. Naming consistency (rename to canonical)
**Why:** Most of your enum values are Title Case (`Lecture`, `Present`, `Manual`) which contradicts the system standard. Your OCR source enum embeds a version (`OCR-Spatial-V2`) — versions don't belong in enum values. See full naming rules in `docs/PROJECT_CONTEXT.md`.

**Filename + folder-name conventions — audit the WHOLE repo, not just the renames below.** This is the *same principle every module follows*; full table in the "Naming conventions" section of `docs/PROJECT_CONTEXT.md`. Walk the tree file-by-file and rename anything that doesn't match:
- **Folders:** all lowercase, **no spaces** — `backend/`, `frontend/`, `docs/` (never `sis-frontend/`, `placement-frontend/`, `Requirement Documents/`). Python packages `snake_case`. No double-nested same-name folders (`x/x/`).
- **Python files:** `snake_case.py` (e.g. `student_service.py`); classes inside are `PascalCase`.
- **React components:** `PascalCase.jsx`/`.tsx` (e.g. `AuthGate.jsx`). **JS utilities:** `camelCase.js` (e.g. `formatDate.js`). **Config files:** lowercase (`vite.config.js`, `tailwind.config.js`).
- **Test files:** `test_<unit>.py` (Python) / `<Component>.test.tsx` (JS).
- **Same concept = same name everywhere** at the wire: `student_id` (never `studentId`/`sid`), `user_id`, `department_id`. DB column name = API JSON key, both `snake_case`.

**Renames to apply:**

| Current | Target | Notes |
|---|---|---|
| **Repo:** `erp-attendance-module` | `pvg-attendance` | Drop redundant `-module` suffix |
| `AttendanceSession.session_type` values: `'Lecture'`, `'Practical'` | `'lecture'`, `'practical'` | Lowercase snake |
| `AttendanceSession.attendance_for` values: `'Student'`, `'Employee'` | `'student'`, `'employee'` | Lowercase; also consider renaming field to `subject_type` for clarity (you're tracking *who* the session is for) |
| `StudentAttendance.status` values: `'Present'`, `'Absent'` | `'present'`, `'absent'` | Lowercase |
| `StudentAttendance.source` values: `'Manual'`, `'OCR-Spatial-V2'`, `'SIS'` | `'manual'`, `'ocr'`, `'sis'` | Drop version from enum value. Add separate `ocr_version` column (e.g., `'spatial_v2'`) for source=ocr rows |
| `EmployeeAttendance.employee_type` values: `'Staff'` | `'staff'` | Lowercase |
| `Student.class_name` denormalized column | **delete** — Module-Specific #2 (query SIS) | |
| `Student.full_name`, `email`, `roll_no` denormalized columns | **delete** — same | Keep only `student_id` |
| `User` model | **delete** — Module-Specific #1 (use Auth) | |
| `AttendanceAuditLog.entity_type`, `entity_id` | (keep — generic audit columns) | ✓ |
| `Subject.subject_code`, `subject_name`, `subject_department` | If this is really a `Course` (which Academic Planning calls `Course`), rename: `Subject` → `Course`, table `subjects` → `courses` | Use canonical term across system — **see naming glossary in context.md**. Or remove this model entirely and FK to Academic's `Course` table. |

**API endpoint paths to align:**
- `/login` (root!) → `/api/v1/auth/login` — but better: **delete entirely** after Module-Specific #1 (Auth module owns login).
- `/sessions`, `/attendance/students`, `/attendance/employees` → `/api/v1/sessions`, `/api/v1/attendance/students`, `/api/v1/attendance/employees`.
- `/ocr` → `/api/v1/attendance/ocr` (sub-path under attendance resource).
- `/sync/students`, `/sync/users` → **delete** (Module-Specific #2/#3).

**Env vars to standardize:**
- `ATTENDANCE_PORT=8006`
- `DATABASE_URL`
- `JWT_SECRET`
- `AUTH_URL`, `SIS_URL`, `NOTIFY_URL`, `ACADEMIC_URL`
- `NOTIFY_API_KEY` = `ATT_KEY_2026`

### H6. Code quality bar (lint, type-check, test)
**Why:** Bulk attendance writes + OCR pipeline = many edge cases. Without tests, every fix risks reintroducing an old bug.
**Change:**
- `.pre-commit-config.yaml` — `black`, `ruff`, `prettier`, `eslint`.
- `backend/pyproject.toml` — `ruff` + `mypy --strict` + `pytest --cov` ≥ 70%.
- `frontend/.eslintrc.cjs`.
- `.editorconfig`.
- `.github/workflows/ci.yml`.
- **OCR test fixtures** — `backend/tests/fixtures/ocr_samples/` with known-input / known-output pairs. Run on every PR; CI fails if accuracy drops.

### H7. Observability (health, logging, request IDs)
**Why:** OCR pipelines are the most "magic" thing in this module — when they misdetect attendance, finger-pointing happens. Trace logs explain.
**Change:**
- `GET /healthz`, `GET /readyz` (DB + Tesseract binary reachable).
- **Structured JSON logging** — every OCR call logs: image hash, detected session_id, confidence score, marked students count.
- **Request ID middleware** + propagation on outbound calls to SIS, Notify, Auth.
- **Sentry stub.**
- **OCR confidence threshold alert** — when confidence < 0.7, log warning + send to Notify with `ATT_KEY_2026` so admin can manually verify.

---

## 🔴 Red — Module-Specific (do after hygiene)

### 1. Delete your local `User` table — use Auth module instead
**Why:** You currently have a `User` model with username/email/role/hashed_password. This duplicates the Auth module. If a user's role changes in Auth, your copy goes stale.
**Change:**
- `app/models.py` — delete the `User` model.
- `app/routes/auth.py` (or wherever `/login` lives) — delete it. Authentication happens at the Auth module; you only verify JWTs.
- Add `app/dependencies/auth.py` — `get_current_user()` that decodes JWT with shared `SECRET_KEY`.
- Migration: `alembic revision --autogenerate -m "drop_user_table"`.

### 2. Delete your local `Student` table — query SIS instead
**Why:** You have `Student(student_id, full_name, email, class_name, roll_no)`. SIS owns this. When a student changes class, your copy goes stale.
**Change:**
- `app/models.py` — delete the `Student` model.
- `app/services/sis_client.py` (new) — wrapper around `GET <SIS_URL>/api/v1/students/{id}` and class-roster queries.
- Update `StudentAttendance` model — keep `student_id` (FK in name only), drop denormalized fields.
- For displaying student names in registers: cache results from SIS in a Redis or in-memory cache with short TTL.
- `app/routes/sync.py` — `POST /sync/students` becomes unnecessary; remove (or repurpose to warm the cache).

### 3. Remove the SIS dummy-data fallback
**Why:** Today `/sync/students` falls back to dummy data if SIS is unreachable. This means attendance can be marked against students who don't exist.
**Change:** `app/routes/sync.py` — remove the dummy fallback. If SIS is down, fail the request (or queue it for retry). Surface the failure in audit logs.

### 4. Apply JWT auth to all routes
**Why:** Today most routes have no auth — anyone can mark anyone's attendance.
**Change:** Apply `Depends(get_current_user)` on every router. Faculty-only routes (`POST /attendance/students`, `POST /sessions`, `POST /ocr`) must check `role in ['Faculty', 'admin']`. Student endpoints can have `role in ['Student']` with `student_id == current_user.user_id`.

## 🟠 Orange — Important

### 5. OCR session auto-detection — log mismatches
**Why:** The OCR feature auto-detects which session based on the image. When it picks wrong, attendance gets attached to the wrong session and is hard to debug.
**Change:**
- `app/services/ocr_service.py` — return a confidence score along with the detected session.
- Log low-confidence detections to `AttendanceAuditLog` with the input image hash so admins can review.

### 6. Move notify URL to env
**Why:** `/api/notifications/{bulk|single}` — if these call notify module, the URL is probably hardcoded.
**Change:** `app/core/config.py` — read `NOTIFY_URL` and `NOTIFY_API_KEY=ATT_KEY_2026` from env.

### 7. Bulk attendance — transaction wrapping
**Why:** Marking attendance for 60 students in one session shouldn't be 60 separate transactions.
**Change:** `app/routes/attendance.py` — wrap bulk inserts in a single transaction. Rollback all on partial failure.

### 8. Audit log every status change
**Why:** You have `AttendanceAuditLog` — make sure every Present↔Absent flip writes a row.
**Change:** `app/services/attendance_service.py` — write audit row on every status mutation. Add `changed_by` from JWT user_id.

## 🟡 Yellow — Polish

### 9. Bump React 18 → 19, Vite 5 → 8
**Why:** Siblings on React 19 + Vite 8. You're behind.
**Change:** `frontend/package.json` — update major versions, run, fix breaks.

### 10. Theme usage — only 71 token uses
**Why:** Theme is imported (^1.1.0 — good) but not deeply used in UI.
**Change:** Audit `frontend/src/pages/*.jsx` for inline colors; replace with `--erp-*` tokens.

### 11. Align FastAPI version
**Why:** Pin to `fastapi==0.135.2` for consistency.
**Change:** `backend/requirements.txt`.

### 12. CSV export — add date range presets
**Why:** Currently exports filtered by date/session_type. Add "this week / this month / semester" presets.
**Change:** `frontend/src/pages/StudentAttendancePage.jsx` — add preset buttons.

### 13. Tesseract dependency — document install
**Why:** OCR needs system-level `tesseract-ocr` package. If contributors miss this, OCR feature silently fails.
**Change:** `README.md` — add a "System dependencies" section with `apt install tesseract-ocr` (or brew equivalent).
