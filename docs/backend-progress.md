# Backend build progress

## Status

STEP 2 of docs/1-strip-backend.md is complete. The admin dashboard backend was stripped and replaced with mock data; `next build` passed and all `/admin` routes generated.

Phase 0 (Foundation), Phase 1 (Authentication and authorization), Phase 2 (Access and roles), Phase 3 (Events), Phase 4 (Ministries), Phase 5 (Submissions inbox), Phase 6 (Prayer lines and liturgical schedule), Phase 7 (Gallery), Phase 8 (Books, team, and testimonials), Phase 9 (Site settings and announcement banner), and Phase 10 (Recently deleted) are implemented. Lint and the production build pass. The remaining browser/action permission matrix should be completed before moving into production.

## Email delivery override (applies to all phases)

This overrides the email instructions in docs/2-build-backend.md.

- Do not require any `EMAILJS_*` env values and do not install an EmailJS package.
- Put delivery behind one server-only function, `sendAuthEmail()`, so a provider can be added later.
- In development only (`NODE_ENV !== "production"`), print auth links to the server terminal. In production, send transactional invites and password resets through Resend.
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
- Resend auth email is configured through `sendAuthEmail`; development prints secure links and production sends through `RESEND_*` credentials.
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
- [x] Connect Resend email provider (`sendAuthEmail` and the transactional email service)
- [ ] Set the production `APP_URL` to the public https origin (local development uses `http://localhost:3000`)
- [ ] Set the production `JWT_SECRET` to at least 32 random bytes
- [ ] Add the verified Cloudinary values to the production environment
- [x] Create the first admin with the one-off script (Phase 1) — done: `ajayifiyin41@gmail.com`
- [ ] Set `CRON_SECRET` and schedule `POST /api/admin/purge-deleted` with `Authorization: Bearer <secret>`
- [x] Run the Phase 12 release review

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

Phase 2 HTTP/action tests still need a final browser or HTTP verification pass for signed-out, EDITOR, ADMIN, invalid input, invite, role change, deactivation, and last-admin protection.

## Phase 3 — Events (complete, runtime matrix pending)

Events now use Prisma-backed admin and public data modules. Admin list filters run on the server before pagination; public list search and category filters do the same. Event pages and home event cards no longer use mock event data.

### Stabilization changes

- `src/lib/data/admin/events.js` owns admin event queries and mutations, checks EDITOR/ADMIN access for content operations and ADMIN access for archive/delete, validates IDs and categories, filters soft-deleted rows, keeps `publishedAt` consistent, and writes audit entries.
- `src/lib/data/public/events.js` returns only published, non-deleted upcoming events and exposes only fields required by public pages. Shared reads used by page and metadata are wrapped with React `cache()`.
- Event date helpers in `src/lib/date.js` centralize `Africa/Lagos` formatting, form-value conversion, and parsing. A `datetime-local` value is parsed as fixed WAT rather than the server machine timezone.
- `src/lib/eventConstants.js` contains client-safe event categories so client components do not import the server-only `node:crypto` dependency from `defaults.js`.
- Event create/edit forms include summary, draft/publish flows, role-aware actions, explicit form errors, and a disabled-after-save banner step for new events. Creating a draft no longer navigates to a published-only result route.
- Event tables use the shadcn Table and URL-backed filters, tabs, search, month/category filtering, and pagination.
- Cloudinary banner uploads now use a same-origin signature route, signed allowed formats, client type/size validation, server asset verification, canonical Cloudinary `secure_url`, editable-event guards, old-asset cleanup logging, and data-layer persistence.
- Public event pages use Next Image, lucide icons, functioning filter/pagination controls, related upcoming events, correct currency formatting, and visible disabled registration controls when no registration URL exists.
- Archive/delete confirmation pages are ADMIN-only; unpublish remains available to EDITOR and ADMIN. Confirmation actions show failures and navigate only after a successful result.
- Access/role actions no longer write Prisma directly. Invite links are now shown to the creating ADMIN, contain both token and email, and the manage-user form sends the field expected by the action.
- JWT subjects now contain the user ObjectId plus token version; email is no longer included in the token.
- Password reset links now open a token-aware completion form, and `APP_URL` is read through validated environment access.

### Verification

- `npm run lint`: passes with no errors or warnings.
- `npm run build`: passes using `next build --webpack`. The default Turbopack build repeatedly panicked while spawning PostCSS workers for local font CSS in this environment, so the repository build script now uses the stable webpack builder.
- WAT helper smoke test: `2026-12-24T09:30` round-trips to `2026-12-24T08:30:00.000Z` and back to the same WAT input/month.
- JWT smoke test: verification returns the expected `userId` and `tokenVersion`.
- `git diff --check`: passes.
- Production localhost HTTP smoke could not complete because the session sandbox proxy could not reach the local `next start` port even though the server reported ready. Do this runtime matrix before release: signed-out redirects, EDITOR restrictions, ADMIN access, invalid IDs/input, archive/delete permissions, upload origin rejection, draft creation, published creation, empty list, and not-found routes.

## Phase 4 — Ministries (complete, runtime matrix pending)

Ministries are now Prisma-backed in the admin and public areas. The Home and Ministries pages use only visible, non-deleted records, and the volunteer form writes to `VolunteerApplication`.

### Files
- `src/lib/data/admin/ministries.js` — role-checked admin list/detail/create/update/soft-delete functions, slug uniqueness, ordering, visibility, audit entries, and deleted-row filtering.
- `src/lib/data/public/ministries.js` — minimal public ministry DTOs, visible/non-deleted reads, slug detail reads, and validated ministry-linked volunteer application creation.
- `src/lib/adminMinistriesActions.js` — zod validation, create/update/delete actions, role checks, revalidation, and safe field errors.
- `src/lib/publicMinistryActions.js` — validated public volunteer application action with a honeypot and safe responses.
- `src/lib/adminMinistries.js` — switched from mock to real data.
- `src/lib/mock/ministries.js` — deleted.
- Admin ministry forms/list — dead sample controls removed, display order uses the form, publish/hide works, soft delete is available, pagination receives its page count.
- Public Home/Ministries/detail pages — use real ministry records and generated slugs.
- `src/components/missionForm.js` — stores volunteer applications in MongoDB instead of sending the application through client EmailJS.
- `src/lib/adminMinistryImageActions.js`, `src/components/admin/ministryImageField.js`, and `/api/admin/ministries/[id]/image-sign` — authenticated direct-to-Cloudinary ministry banner upload, verified save, replacement cleanup, preview, and removal.
- Ministry `imagePublicId` optional field and migration `20261224T1058_phase4_ministry_image_public_id` for safe Cloudinary replacement/purge tracking.

### Decisions
- No `contract.prisma` or database migration was needed; the existing `Ministry` and `VolunteerApplication` models contain all required fields.
- Display order is managed through the edit form rather than a non-functional drag handle.
- A soft-deleted ministry is hidden immediately and remains available for the later Recently Deleted phase.
- Public volunteer submission validation is added now; the broader public-form rate-limit policy remains part of Phase 5.

### Verification
- `npm run lint`: passes.
- `npm run build`: passes.
- `npx prisma db verify`: database contract signature and schema match.
- No remaining ministry mock imports or `"Not connected yet"` ministry actions.
- `npx prisma db verify`: contract and schema match after the ministry image migration.
- Runtime matrix still to exercise in-browser: signed-out redirect, EDITOR and ADMIN create/edit, invalid input, empty list, not-found ministry, publish/hide, sort order, soft-delete, public visibility, volunteer submission, hidden/deleted exclusion, and ministry selection validation.

## Phase 5 — Submissions inbox (complete, runtime matrix pending)

The five Figma inbox frames are implemented with real Prisma-backed prayer requests, volunteer applications, event registrations, detail views, status/urgency review, and CSV export.

### Files
- `src/lib/data/admin/submissions.js` — ADMIN-only unified reads, filters, pagination, detail lookup by id + type, status/urgency updates, handled-by auditing, and CSV escaping.
- `src/lib/adminSubmissionsActions.js` — review/update and CSV server actions with role checks, zod validation, revalidation, and safe responses.
- `src/lib/data/public/submissions.js` and `src/lib/publicSubmissionActions.js` — validated, rate-limited prayer request persistence with a honeypot.
- `src/lib/mock/submissions.js` — deleted.
- `src/components/admin/submissionsInbox.js` — Figma-aligned shadcn Table list with URL filters, tabs, status badges, pagination, and export.
- `src/components/admin/submissionActions.js` and the submission detail page — shared prayer/volunteer/registration review layout with real status controls.
- `src/app/admin/submissions/export/ExportSubmissionsForm.jsx` — working client CSV download from the ADMIN-only server action.
- `src/components/petitoionForm.js` — prayer requests now persist to MongoDB instead of client EmailJS.

### Privacy and validation
- All submission reads and mutations call `requireRole("ADMIN")`; EDITOR cannot see prayer data, counts, detail pages, or exports.
- CSV cells beginning with `=`, `+`, `-`, or `@` are escaped to prevent spreadsheet formula injection.
- Public prayer and volunteer submissions use length validation, honeypots, and rate limiting.
- Event registration detail uses the existing `EventRegistration` relation; no public registration form exists yet in the current UI.

### Verification
- `npm run lint`: passes.
- `npm run build`: passes.
- Runtime matrix still to exercise in-browser: signed-out redirect, EDITOR refusal, ADMIN list/detail, all three submission types, status update, prayer urgency toggle, invalid/unknown type, empty list, filters, pagination, CSV formula escaping, prayer form submission, volunteer form submission, and rate limit.

## Phase 6 — Prayer lines and liturgical schedule (complete, runtime matrix pending)

Prayer lines and schedule entries now use Prisma-backed admin and public data.

### Files
- `src/lib/data/admin/prayerLines.js` — role-checked list/detail/create/update/toggle functions, ordering, availability filtering, and audit entries.
- `src/lib/data/admin/schedule.js` — recurring/one-time schedule CRUD, supported IANA timezone validation, weekday parsing, ordering, filtering, and audit entries.
- `src/lib/data/public/livePrayer.js` — active prayer lines and next schedule occurrences, using Temporal to resolve recurring dates and timezone-aware times.
- `src/lib/adminPrayerLinesActions.js` and `src/lib/adminLiturgicalSessionsActions.js` — zod validation, role checks, revalidation, and safe action responses.
- Admin prayer-line and schedule tables now follow the standard shadcn Table pattern; action toggles and forms are connected.
- `/live-prayer` now renders database prayer lines with working telephone links.
- The Home page Live Events section now renders active schedule entries and the date selector updates the schedule query.
- `src/scripts/seed-live-prayer.js` imports the six existing public prayer lines and three schedule examples without duplicates.
- `src/lib/mock/prayerLines.js` and `src/lib/mock/schedule.js` — deleted.

### Decisions
- No contract migration was required; `PrayerLine` and `ScheduleEntry` already contain the required fields.
- Schedule records default to Eastern Time (`America/New_York`) and support common North American, African, European, Asian, and Australian IANA timezones. Public sessions are converted to the viewer's browser timezone.
- One-time sessions require `onDate`; recurring sessions require one or more `daysOfWeek`.
- Seed records are matched by prayer-line name and schedule title, so rerunning the command does not duplicate data.

### Verification
- `npm run lint`: passes.
- `npm run build`: passes.
- `npx prisma db verify`: database contract and schema match.
- `npm run seed:live-prayer`: inserted 6 prayer lines and 3 schedule entries; rerun inserted 0 duplicates. Seed synchronization moved the three seeded schedule records to Eastern Time.
- Runtime matrix still to exercise in-browser: signed-out redirect, EDITOR/ADMIN CRUD, invalid input, active/inactive prayer-line visibility, recurring and one-time schedule creation, date selection, timezone display, Home placement, and `/live-prayer` call links.

## Phase 7 — Gallery (complete, runtime permission matrix pending)

Gallery collections, approved photos, public submissions, and moderation now use Prisma-backed data and Cloudinary uploads.

### Files
- `src/lib/data/admin/gallery.js` — collection/photo CRUD, moderation, ordering, soft delete, and audit entries.
- `src/lib/data/public/gallery.js` — approved-only public collections and rate-limited public submissions.
- `src/lib/adminGalleryActions.js` and `src/lib/publicGalleryActions.js` — zod validation, role checks, Cloudinary asset verification, and safe action responses.
- Admin collection, bulk-upload, photo-edit, and submission-review screens now match the supplied Figma flow.
- `/gallery` now renders published database collections and provides a working public upload form.
- `src/scripts/seed-gallery.js` imports the three original static gallery collections and their covers without duplicates.
- `src/lib/mock/gallery.js` was deleted.

### Decisions
- Staff uploads are approved and direct-uploaded to Cloudinary; only verified metadata reaches Prisma.
- Public submissions are pending and never appear publicly until approved into a collection.
- Existing gallery assets remain relative local URLs; new staff/public uploads use Cloudinary.
- Gallery uploads keep the 5 MB per-image limit and a 20-photo staff bulk-upload cap.

### Verification
- `npm run lint`: passes.
- `npm run build`: passes.
- Public `/gallery` renders the three seeded collections and the collection viewer modal opens correctly.
- `npm run seed:gallery`: initial run inserted 3 collections and 3 approved photos; rerun inserted 0 duplicates.
- Signed-in admin upload/moderation runtime testing remains to be exercised with each role.

## Phase 8 — Books, team, and testimonials (complete, runtime permission matrix pending)

Books, leadership profiles, and testimonials now use Prisma-backed admin and public data.

### Files
- `src/lib/data/admin/content.js` — book/profile CRUD, filtering, ordering, visibility, testimonial moderation, and audit entries.
- `src/lib/data/public/content.js` — visible books/team and approved-only public testimonials.
- `src/lib/adminBooksActions.js` and `src/lib/adminTeamActions.js` — zod validation, role checks, Cloudinary asset verification, and real mutations.
- `/books`, `/books/[slug]`, `/about-us`, and Home featured books now read database records.
- `src/scripts/seed-content.js` imports the four existing books, eleven leadership profiles, and three public testimonials.
- `src/lib/mock/books.js` and `src/lib/mock/team.js` were deleted.

### Decisions
- Existing local asset paths remain valid; new covers and profile photos upload directly to Cloudinary with a 5 MB limit.
- Only visible books and profiles and approved testimonials are public.
- Team images and book covers are verified by the server before their URLs are persisted.

### Verification
- `npm run lint`: passes.
- `npm run build`: passes.
- Public Books list/detail, Home featured books, About Us team, and approved testimonials render from MongoDB.
- `npm run seed:content`: total records migrated to 4 books, 11 team profiles, and 3 testimonials; rerun inserted 0 duplicates.

## Phase 9 — Site settings and announcement banner (complete, runtime permission matrix pending)

Site configuration now uses a single MongoDB `SiteSettings` record with key `main`, controlled by ADMIN-only actions.

### Files
- `src/lib/data/admin/settings.js` — ADMIN-only settings read/save and audit entries.
- `src/lib/data/public/settings.js` — public settings read with safe fallback values.
- `src/lib/adminSettingsActions.js` — validation for contact details, http(s) links, and active announcement messages.
- `src/components/admin/siteSettingsForm.js` — Figma-aligned settings form and announcement toggle.
- `src/components/announcementBanner.js` — public announcement strip.
- Header and Footer components now use persisted donation, social, contact, address, and footer values.
- `src/scripts/seed-settings.js` — creates the initial `main` settings record without overwriting it.
- `src/lib/mock/settings.js` was deleted.

### Decisions
- Exactly one `SiteSettings` record is used, keyed as `main`.
- Announcement text is required when the banner is active.
- Social, donation, and announcement URLs only accept http/https links.
- Existing public values remain available as fallback if the database is temporarily unavailable.

### Verification
- `npm run lint`: passes.
- `npm run build`: passes.
- `npm run seed:settings`: created the main record successfully.

## Phase 10 — Recently deleted (complete, runtime/cron pending)

Recently deleted now reads all real soft-deletable collections and supports restore plus a protected 30-day purge.

### Files
- `src/lib/data/admin/deleted.js` — registry-driven deleted-item reads, safe restore, expiry calculation, hard purge, and Cloudinary cleanup.
- `src/lib/adminDeletedActions.js` — ADMIN restore action with outcome redirect.
- `src/app/api/admin/purge-deleted/route.js` — bearer-protected scheduled purge endpoint.
- `src/components/admin/deletedTable.js`, `restoreDeletedForm.js`, and `restoreDeletedActionResult.js` — Figma-aligned Phase 10 UI.
- `src/lib/mock/deleted.js` was deleted.

### Decisions
- Supported records: Events, Ministries, Gallery collections/photos, Books, Team members, and Testimonials.
- Restore clears `deletedAt` and resets publication/visibility to safe draft, hidden, or pending states.
- Purge only hard-deletes records at least 30 days old and removes tracked Event/Ministry Cloudinary assets first.
- Configure a random `CRON_SECRET` of at least 32 bytes and schedule a POST with `Authorization: Bearer <secret>`.

### Verification
- `npm run lint`: passes.
- `npm run build`: passes.
- Signed-in restore and scheduled purge execution remain to be tested with real deleted records.

### Next
## Phase 11 — Overview dashboard (complete, runtime permission matrix pending)

The Overview dashboard now uses live aggregate and audit data rather than mock records.

### Files
- `src/lib/data/admin/dashboard.js` — Mongo aggregate counts, limited upcoming-event/submission reads, and role-filtered recent activity.
- `src/components/admin/dashboard.js` — real navigation links and ADMIN/EDITOR panel variants.
- `src/lib/adminDashboard.js` — re-export bridge from the real data module.
- `src/lib/mock/dashboard.js` was deleted.

### Decisions
- Metric counts use Mongo query-builder aggregation rather than loading full collections.
- Upcoming events and each private submission type use ordered, limited reads.
- ADMIN sees private submission counts and recent submissions.
- EDITOR sees pending testimonials and activity only; private submission and user/settings audit summaries are removed.

### Verification
- `npm run lint`: passes.
- `npm run build`: passes.
- ADMIN/EDITOR browser matrix remains to exercise in a signed-in session.

### Next
Phase 12 — Release review (complete with deployment prerequisites).

## Phase 12 — Release review (complete)

### Code/security review
- Upgraded Next.js and `eslint-config-next` from 16.2.9 to 16.5.3 and Zod from 4.4.3 to 4.6.6 after the production dependency audit identified patched security advisories.
- `npm audit --omit=dev` reports zero production vulnerabilities.
- Closed action-level authorization gaps for ADMIN-only site-settings updates and Recently Deleted restores. Both actions now call `requireRole('ADMIN')()` and reject denied roles.
- Removed the invited user's email address from failed email-delivery log context.
- Confirmed `.env` is ignored and no credential patterns are tracked in Git.
- Confirmed all admin action modules perform an internal `requireUser()` or `requireRole()` gate; public submission actions remain explicitly public with validation, rate limiting, and honeypot protection.

### Runtime smoke review
- Public routes `/`, `/about-us`, `/events`, `/ministries`, `/books`, `/gallery`, `/live-prayer`, and `/api/health` return 200.
- Signed-out `/admin` redirects to `/admin/sign-in` with 307.
- Public gallery signing rejects a missing/invalid origin with 403.
- The purge route is protected by `CRON_SECRET`; local execution correctly remains unavailable until that secret is configured.
- Browser validation of the new Figma homepage was completed at desktop width, including its live data sections and working destinations.
- `npm run lint` and `npm run build` pass with Next 16.5.3 using the repository webpack build script.

### Remaining before deployment
- Set production `APP_URL` to the final HTTPS origin.
- Configure a production `JWT_SECRET`, Resend, and Cloudinary credentials in the hosting environment.
- Configure a random 32+ byte `CRON_SECRET` and schedule the purge endpoint.
- Exercise the signed-in ADMIN/EDITOR permission matrix in the deployment preview with real test accounts.
- Exercise a restore and a 30+ day purge against disposable production-preview records.

## Email flows (complete for available features)

Resend now sends the following from the verified `RESEND_FROM_EMAIL` sender:
- Dashboard invitation with a single-use 48-hour set-password link.
- Password reset with a single-use 30-minute reset link.
- Password reset/set-password security confirmations.
- ADMIN user role or account-status change notifications.
- Internal notifications for prayer requests, volunteer applications, and public gallery submissions.
- Acknowledgements to prayer request, volunteer, and gallery submitters when an email is provided.
- Gallery approval/rejection notices to submitters.

Public submission and gallery emails are best-effort: the database write remains authoritative if Resend is temporarily unavailable. Event-registration emails remain disabled because no public registration creation flow exists yet; the admin inbox supports imported/existing registration records only.