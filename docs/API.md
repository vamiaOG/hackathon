# Tsehay V2 — API Documentation

All endpoints return JSON. Sensitive routes include `Cache-Control: no-store`.

## Public / Survivor-Facing Endpoints (No Account Required)

### `GET /api/health`
Returns service readiness and database connectivity status.

### `POST /api/assistant`
Ephemeral support assistant endpoint. **Never stores conversation text in the database or logs.**
- **Body:** `{ "message": string, "language": "en" | "am" | "om" | "ti" }`
- **Flow:** Runs `runDeterministicSafetyCheck()` first. If immediate danger is detected, short-circuits to `mode: "URGENT_HELP"` with verified hotlines (`991`, `7711`, `8844`, `9043`, `8797`). Blocks prompt injection attempts (`mode: "BLOCKED_INJECTION"`). Otherwise responds strictly from vetted curated KB or returns honest `OUT_OF_SCOPE` with human handover.

### `GET /api/directory`
Searches support services.
- **Query params:** `category`, `region`, `q`, `emergency=true|false`

### `GET /api/education`
Returns educational articles and self-check quizzes (`?category=...`).

### `GET /api/affirmations`
Returns Silence Breaker multilingual daily affirmations.

### `POST /api/reports`
Submits an optional encrypted survivor support request or anonymous neighbor/relative/teacher safe concern.
- **Validation:** Enforces granular non-bundled consent (`purpose_storage: true`, separate `purpose_callback`, separate `purpose_partner_share` with named organization).
- **Response (`201`):** `{ ok, reference_code, deletion_token, expires_at, retention_days }`

### `POST /api/reports/withdraw`
Withdraws consent and cryptographically erases the stored encrypted payload and referral notes.
- **Body:** `{ "reference_code": string, "deletion_token": string }`

---

## Protected Staff Endpoints (`/api/staff/*`)

Requires HTTP-only `SameSite=Strict` signed cookie (`tsehay_staff_session`).

- `POST /api/staff/login` — Authenticates username + scrypt password + 6-digit TOTP MFA (locks for 10 min after 5 failures).
- `POST /api/staff/logout` — Clears staff session cookie.
- `GET /api/staff/me` — Returns authenticated staff profile and role permissions.
- `GET /api/staff/cases` — Least-privilege scoped list (`support_worker`: assigned only; `case_coordinator`: regional/unassigned; `system_admin`: blocked / `[]`).
- `PATCH /api/staff/cases/[id]` — Updates status, adds encrypted internal notes, or assigns worker (coordinator only).
- `POST /api/staff/referrals` — Creates referral ONLY if `consent_records.purpose_partner_share = 1` and `status = 'active'` (coordinator only).
- `POST /api/staff/directory` — Adds service provider entry (coordinator/admin).
- `GET / PATCH /api/staff/admin` — Anonymized audit events & staff active status toggle.
- `GET /api/staff/demo-totp` — Synthetic demo authenticator simulator (strictly disabled when `NODE_ENV=production`).
