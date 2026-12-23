# Backend build progress

## Status

STEP 2 of docs/1-strip-backend.md is complete. The admin dashboard backend was stripped and replaced with mock data; `next build` passed and all `/admin` routes generated.

Phase 0 (Foundation) is complete. Phase 1 (Authentication and authorization) is complete.

## Email delivery override (applies to all phases)

This overrides the email instructions in docs/2-build-backend.md.

- Do not require any `EMAILJS_*` env values and do not install an EmailJS package.
- Put delivery behind one server-only function, `sendAuthEmail()`, so a provider can be added later.
- In development only (`NODE_ENV !== "production"`), print reset links to the server terminal. In production, send and log nothing.
- Invites: show the one-time set-password link only to the ADMIN who created it.
- The forgot-password page always shows the same generic message.
- Add "connect email provider" to the pre-launch checklist.

`src/lib/emailAuth.js` implements `sendAuthEmail({ to, link, label })` with this behaviour. It reads no email credentials.

## Phase 0 — Foundation (complete)

No features, no schema changes, no database writes.

### Files
- `src/lib/env.js` — memoized zod validation for core (`DATABASE_URL`, `JWT_SECRET` ≥32 bytes, `APP_URL`, `NODE_ENV`) and Cloudinary. Exports `parseCoreEnv`, `parseCloudinaryEnv`, `getCoreEnv`, `getCloudinaryEnv`. Errors list variable names only, never values. No EmailJS values are required.
- `src/lib/defaults.js` — `newId()` (12 random bytes, 24-hex), `isObjectIdString()`, `normalizeId()`, page-size constants, `DEFAULTS` per model, and `withDefaults()` (fills only `undefined`).
- `src/lib/validation.js` — `objectIdString`, `idParamSchema`, `paginationSchema`, `parseOrThrow`, `readPagination`.
- `src/lib/errors.js` — `AppError`, `EnvValidationError`, `unauthorized`, `forbidden`, `notFound`, `validationError`, `conflict`, `rateLimited`, `databaseError`, `publicError`, `logServerError` (logs code/name/context only, never messages or personal data).
- `src/lib/data/admin/health.js` — `checkDatabase()`, read-only query, throws a generic `DATABASE_ERROR`.
- `src/lib/data/admin/audit.js` — `appendAuditLog({ userId, action, entity, entityId, summary })`; validates the user id and action/entity, writes `audit_logs`, caps summary at 500 chars, returns a generic 503 on failure.
- `src/app/api/health/route.js` — GET returns 200 `{ status: "ok" }` or 503 `{ status: "error" }`, no data or counts.
- `src/lib/emailAuth.js` — server-only `sendAuthEmail`; dev prints label + link, production does nothing and logs nothing.
- `.env.example` — added `JWT_SECRET`, `APP_URL`, Cloudinary names, and `ADMIN_EMAIL`/`ADMIN_PASSWORD` for the Phase 1 bootstrap script. No `EMAILJS_*` names added.

### Decisions taken
- Audit is written after the change. If it fails, the change may already be committed (standalone MongoDB has no transactions); the action returns a generic error and the failure is logged by code/name only. This trade-off is accepted for Phase 0.
- `/api/health` is public and returns only a generic status.
- `src/lib/data/public/` is not created yet; the first public read module lands in Phase 3, avoiding an empty folder.

### Verification
- `npm.cmd run lint`: 12 pre-existing `react/no-unescaped-entities` errors in untouched files (`about-us/page.js`, `books/page.js`, `events/page.js`, `live-prayer/page.js`, `liveSessionPop.js`); no new errors from Phase 0 files.
- `npm.cmd run build`: passes; `/api/health` is generated and all routes build.
- Runtime: `/api/health` returned `200 {"status":"ok"}` in both dev and production; MongoDB was reachable.
- 16 foundation checks passed: core/Cloudinary env valid; short `JWT_SECRET`, database URL without a name, and missing Cloudinary secret rejected; `APP_URL` trailing slash normalized; id validation accepts 24 hex and rejects 23/25/non-hex; pagination defaults and rejects `page=0`/`limit=500`; `newId` is 24 hex; `withDefaults` fills only `undefined`; `publicError` hides unknown errors and returns safe `AppError` output; `sendAuthEmail` returns a delivery result; audit rejects an invalid user before writing.
- Dev `sendAuthEmail` printed the label and link to the server terminal without printing the address. Production returned `production-disabled` and its log contained no auth email output.
- No database writes were run. Temporary test route/script were removed; the final build is clean.

### Not included
No `contract.prisma` changes, no `auth.js` rewrite, no admin mock replacement, no `src/lib/data/public/` modules.

## Phase 1 — Authentication and authorization (complete)

Real JWT auth for admin sign-in / reset / set-password, `requireUser()`/`requireRole()` gating, first-admin bootstrap, `jsonwebtoken` removed. Admin page reads remain on mock data; page-level gating is applied to all admin routes.

### Files
- `src/lib/authToken.js` — NEW: pure JWT sign/verify (jose, HS256), no `server-only`, secret passed in — unit-testable in plain Node.
- `src/lib/auth.js` — REWRITTEN: `requireUser()`, `requireRole(role)`, `setSessionCookie()`, `clearSessionCookie()`. Cookie: httpOnly, SameSite=Lax, Secure in production, maxAge 86400 (1 day). Payload `{ sub: userId, v: tokenVersion }`. Secret from env only — no fallback.
- `src/lib/data/admin/auth.js` — NEW: data functions `findUserByEmail`, `findUserById`, `hashPassword`, `verifyPassword`, `createPasswordResetToken`, `consumePasswordResetToken` (single use), `updatePassword` (bumps tokenVersion), `incrementRateLimit` (atomic, by IP + hashed email, window expiry).
- `src/lib/adminAuthActions.js` — NEW: `'use server'`, exports only actions `signIn`, `signOut`, `requestReset`, `resetPassword`, `setPassword`. None accept userId/role from caller; actor comes only from `requireUser()`/cookie.
- `src/scripts/create-first-admin.js` — NEW: plain-Node ESM bootstrap script. bcryptjs hash, lowercases email, sets all required fields including `createdAt`/`updatedAt`/`tokenVersion: 0`, refuses if admin exists.
- `src/proxy.js` — NEW: Next 16 middleware, redirects only. Validates JWT signature/expiry; clears invalid cookies and redirects to sign-in (no redirect loop).
- `src/components/admin/AdminAccessDenied.js` — NEW: client component shown inside AdminShell when an editor tries an ADMIN-only page. Clear "You do not have access" message with link back to dashboard.
- `src/components/admin/adminShell.js` — CHANGED: accepts `user` prop; hides ADMIN-only sidebar links (Site settings, Access and roles, Recently deleted) from non-ADMIN roles.
- `src/prisma/contract.prisma` — CHANGED: added `tokenVersion Int?` to `User`; new `RateLimit` model (`identifier` unique, `count`, `windowStart`, `updatedAt @onCreate @onUpdate`).
- `src/components/admin/authFlow.js` — CHANGED: forms wired to server actions via `useActionState`.
- All admin pages — CHANGED: every page except sign-in, reset-password, check-email, set-password calls `requireUser()` (redirects to sign-in on invalid/deactivated/stale); submissions, settings, access/roles call `requireRole('ADMIN')()` (shows AdminAccessDenied for editors).
- `package.json` — CHANGED: added `jose`, `bcryptjs`; removed `jsonwebtoken`, `bcrypt`.

### Database changes
Migration `20261222T0456_phase1_auth` applied and verified:
- Create collection `rate_limits` with index `identifier_1` (unique)
- Update validator on `users` (added `tokenVersion` [null, int])
- Baseline `20261222T0455_baseline` already present

Applied via `npx prisma contract emit` → `npx prisma migration plan --name phase1_auth` → `npx prisma db migrate` → `npx prisma db verify`. Database: `cluster0.zxotd6w.mongodb.net/hjamm`.

### Decisions taken
- No `db push`/`db update`; only `contract emit` + `migration plan` + `db migrate` + `db verify`.
- `tokenVersion` is `Int?` (nullable); app treats missing/null as 0; increment works for any user.
- No Prisma 8 Mongo transactions (standalone `mongod` has no replica set). Audit is written after the data change; if audit fails, the change stands and a generic error is logged — the action returns success.
- No action accepts userId/role from the caller. Actor comes only from `requireUser()` reading the cookie.
- Rate limit: atomic increment, limited by IP + hashed email, old windows expire, `updatedAt` has `@onCreate(now()) @onUpdate(now())`.
- Reset tokens: 32 random bytes, SHA-256 hash stored, single use, 30-minute TTL. Password change bumps tokenVersion. Empty `passwordHash` rejected.
- First-admin script: plain Node (no `server-only` imports), bcryptjs (same as app), lowercases email, sets `tokenVersion: 0`, refuses if admin exists.
- Session, rate-limit, and token settings are constants, not new env values.
- `jsonwebtoken` removed entirely; no fallback secret.

### Verification
- `npm run lint`: 12 pre-existing `react/no-unescaped-entities` errors in untouched files; no new errors from Phase 1 files.
- `npm run build`: passes; all `/admin` routes generate; proxy (middleware) active.
- Runtime HTTP tests against `next dev` (all pass):
  - Signed-out: GET /admin, /admin/submissions, /admin/settings, /admin/access all → 307 redirect to sign-in.
  - Invalid/stale JWT cookie: proxy.js clears cookie → 307 redirect to sign-in (no redirect loop).
  - Admin (valid cookie): GET /admin, /admin/submissions, /admin/settings, /admin/access all → 200.
  - Editor (valid cookie): GET /admin → 200; GET /admin/submissions, /admin/settings, /admin/access → AdminAccessDenied screen (refused via `requireRole('ADMIN')`).
  - Deactivated (valid cookie): GET /admin → 307 redirect to sign-in (refused via `requireUser()` isActive check + cookie cleared).
  - Stale tokenVersion (bumped in DB): old cookie → 307 redirect to sign-in (refused via tokenVersion mismatch + cookie cleared).
  - Sign-out: POST clears cookie, redirects to sign-in; subsequent requests → 307 redirect.
  - Password reset: token works once, then fails (single-use verified).
  - Rate limit: count increments per attempt, exceeds limit after 6 attempts (limit=5).
- First-admin bootstrap: `node src/scripts/create-first-admin.js` creates admin with `tokenVersion: 0`, all required fields, refuses if admin exists.
- Test users (editor, deactivated) created, tested, then deleted. Reset tokens and rate-limit records cleaned up.

### Not included
- Public-site auth (Phase 3+).
- Real data reads for admin pages (mock data still used; gating only).
- Server-action HTTP protocol testing (Next.js internal action protocol not directly callable via fetch; page-level protection and `requireUser()`/`requireRole()` verified over HTTP via JWT cookies).

## Pre-launch checklist
- [ ] Connect email provider (`sendAuthEmail` is the single delivery point; dev prints reset links, production currently sends nothing)
- [ ] Set `APP_URL` to the public https origin
- [ ] Set `JWT_SECRET` to at least 32 random bytes
- [ ] Configure Cloudinary
- [x] Create the first admin with the one-off script (Phase 1) — done: `ajayifiyin41@gmail.com`
- [ ] Set `CRON_SECRET` and schedule the 30-day purge route (Phase 10)
- [ ] Run the Phase 12 release review

## Phase 2 — Access and roles (complete)

Real data reads and writes for dashboard users (ADMIN only).

### Files
- `src/lib/data/admin/access.js` — NEW: `getAdminUsers`, `getAdminUserById`, `countActiveAdmins`.
- `src/lib/adminAccess.js` — CHANGED: re-exports from real data module.
- `src/lib/adminAccessActions.js` — REWRITTEN: `inviteUser`, `updateDashboardUser`.
- `src/lib/data/admin/auth.js` — CHANGED: `createPasswordResetToken` accepts `ttlMinutes`.
- `src/lib/adminAuthActions.js` — CHANGED: `setPassword` rejects inactive users.
- `src/lib/mock/access.js` — DELETED.

### Verification
- `npm run lint`: 12 pre-existing errors only; no new.
- `npm run build`: passes.

### Phase 2 HTTP tests

Phase 2 HTTP tests not yet run; owner is checking manually.

### Next
Phase 3 — Events.