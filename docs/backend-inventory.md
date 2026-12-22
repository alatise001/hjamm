# Backend inventory — HJAMM admin dashboard strip

## Baseline

Baseline commit: **`3fcc874`** ("Merge pull request #17 from alatise001/routing-and-functionality"), which is the merge-base of `admin-dashboard` (current HEAD `ac66d81` "checkpoint before backend reset") and `master`.

The admin-dashboard work added on top of the baseline is two commits:
- `9924607` auth and dashboard home
- `ac66d81` checkpoint before backend reset

The baseline (`3fcc874`) contained no `src/prisma/`, no `src/app/api/`, no `src/lib/admin*`, no `src/lib/auth.js`, no `src/lib/devAuth*`, and no admin routes. Baseline backend code that predates the admin work: `src/lib/emailService.js` (EmailJS prayer-request email), `src/lib/calemdarFunctions.js`, `src/lib/date.js`, `src/lib/utils.js`.

## Scope notes (hard rules from docs/1-strip-backend.md)

- Keep: `src/prisma/` (contract.prisma, contract.json, contract.d.ts, db.ts), all UI and styling, routes, components.
- Keep baseline behaviour exactly (existing public forms / email sending via EmailJS).
- Do not run any command that writes to the database.
- Do not print, edit or commit `.env` or `kilo.json`.

## Inventory table

| file | function | what it reads or writes | used by | existed at baseline? | action | risk noted |
|------|----------|------------------------|---------|----------------------|--------|------------|
| src/lib/auth.js | `assertAdminSession()` — verifies `admin_session` JWT cookie, returns ADMIN/EDITOR payload | Reads `admin_session` cookie; verifies with `JWT_SECRET` | All admin `use server` actions + all `/api/admin/*` route handlers | No | STUB | Session gating removed; page-level reads are not gated (see security) |
| src/lib/devAuth.js | Demo auth helpers: `isDevAuthEnabled`, `signDevToken`, `safeAdminPath`, `DEV_COOKIE`, `COOKIE_OPTIONS` | Reads `JWT_SECRET`, `DEMO_AUTH`, `NODE_ENV` env vars | `devAuthActions.js`, `sign-in/page.js` | No | KEEP (helpers only) | Hardcodes fallback secret `hjamm-dev-secret`; demo token path is a backdoor when `DEMO_AUTH=true` |
| src/lib/devAuthActions.js | `devLogin` server action — sets `admin_session` cookie, redirects | Writes `admin_session` cookie via `cookies()` | `authFlow.js` sign-in | No | STUB | Self-issued admin session |
| src/lib/adminAccess.js | `getAdminUsers`, `getAdminUserById` (cached) — user list + detail | Reads `users` collection | `admin/access/*` pages | No | STUB → mock data | Exposes user emails/roles in lists |
| src/lib/adminAccessActions.js | `inviteUser`, `updateDashboardUser` | Writes `users` collection | `admin/access/invite`, `admin/access/[id]` forms | No | STUB | Creates users with empty `passwordHash` |
| src/lib/adminBooks.js | `getAdminBooks`, `getAdminBook` (cached) | Reads `books` collection | `admin/books`, `admin/books/[id]` | No | STUB → mock data | — |
| src/lib/adminBooksActions.js | `createBook`, `updateBook`, `toggleBookVisible` | Writes `books`; writes base64 cover images | `admin/books/new`, `admin/books/[id]/form` | No | STUB | — |
| src/lib/adminBannerActions.js | `updateEventBanner` | Writes `events`; writes files to `public/uploads/events/` | `admin/events/[id]/banner` | No | STUB | Writes to disk |
| src/lib/adminDashboard.js | `getAdminDashboardData`, `getAdminSubmission` + date/shortId helpers | Reads `events`, `prayer_requests`, `volunteer_applications`, `event_registrations`, `gallery_photos` | `admin/page.js`, `admin/submissions/[id]`, `admin/submissions/inbox` | No | STUB → mock data | Aggregates submission counts used for sidebar badge |
| src/lib/adminDeleted.js | `getDeletedRecords`, `getRestorableItem`, `getDeletedItem` (cached) | Reads `events`, `ministries`, `gallery_collections`, `gallery_photos`, `books`, `team_members`, `testimonials` | `admin/deleted`, `admin/deleted/[id]` | No | STUB → mock data | Soft-delete bin with 30-day recovery |
| src/lib/adminDeletedActions.js | `restoreDeletedItem` | Writes `deletedAt: null` on target collections | `admin/deleted/[id]/outcome` | No | STUB | — |
| src/lib/adminEventActions.js | `createEvent`, `archiveEvent`, `unpublishEvent`, `moveEventToDeleted` (+ `saveBanner`) | Writes `events`; writes/deletes files in `public/uploads/events/` | `admin/events/new`, `admin/events/[id]/form`, archive/unpublish/delete | No | STUB | File system writes/deletes |
| src/lib/adminEvents.js | `getAdminEvents`, `getAdminEvent` | Reads `events` collection | `admin/events`, `admin/events/[id]` | No | STUB → mock data | — |
| src/lib/adminGallery.js | `getAdminCollections`, `getAdminCollection`, `getPendingPhotosCount`, `getPendingPhotos`, `updateGalleryCollection`, `getAdminPhoto`, `getSubmittedPhoto`, `approveSubmittedPhoto`, `rejectSubmittedPhoto`, `updateGalleryPhoto`, `deleteGalleryPhoto` | Reads/writes `gallery_collections`, `gallery_photos` | `admin/gallery`, `admin/gallery/[id]`, review pages | No | STUB → mock reads; STUB actions | — |
| src/lib/adminGalleryActions.js | `approvePhoto`, `rejectPhoto` server actions | Writes `gallery_photos` status | Gallery review flow | No | STUB | Redirects to success screens |
| src/lib/adminLiturgicalSessions.js | `getAdminScheduleEntries`, `getAdminScheduleEntry`, `getAdminScheduleEntriesCount`, `frequencyLabel` | Reads `schedule_entries` | `admin/schedule`, `admin/schedule/[id]` | No | STUB → mock data | — |
| src/lib/adminLiturgicalSessionsActions.js | `createScheduleEntry`, `updateScheduleEntry`, `toggleScheduleEntryActive` | Writes `schedule_entries` | `admin/schedule/new`, `admin/schedule/[id]/form` | No | STUB | — |
| src/lib/adminMinistries.js | `getAdminMinistries`, `getAdminMinistry`, `getAdminMinistriesCount` | Reads `ministries` | `admin/ministries`, `admin/ministries/[id]` | No | STUB → mock data | — |
| src/lib/adminMinistriesActions.js | `createMinistry`, `updateMinistry` | Writes `ministries` | `admin/ministries/new`, `admin/ministries/[id]/form` | No | STUB | — |
| src/lib/adminPrayerLines.js | `getAdminPrayerLines`, `getAdminPrayerLine`, `getAdminPrayerLinesCount`, `frequencyLabel`, `frequencyDisplay` | Reads `prayer_lines` | `admin/prayer-lines`, `admin/prayer-lines/[id]` | No | STUB → mock data | — |
| src/lib/adminPrayerLinesActions.js | `createPrayerLine`, `updatePrayerLine`, `togglePrayerLineActive` | Writes `prayer_lines` | `admin/prayer-lines/new`, `admin/prayer-lines/[id]/form` | No | STUB | — |
| src/lib/adminSettings.js | `getAdminSettings` | Reads `site_settings` (key `main`) | `admin/settings` | No | STUB → mock data | — |
| src/lib/adminSettingsActions.js | `updateAdminSettings` | Writes `site_settings` | `admin/settings/form` | No | STUB | — |
| src/lib/adminSubmissions.js | `getSubmissions`, `getNewSubmissionsCount`, `getSubmission`, `submissionReference`, `submissionTypeConfig`, `submissionTypeIcons`, `fetchSubmissions` | Reads `prayer_requests`, `volunteer_applications`, `event_registrations` | `admin/submissions`, `admin/submissions/[id]`, `admin/dashboard`, badge | No | STUB → mock data | New-submissions count used for sidebar badge |
| src/lib/adminSubmissionsActions.js | `exportSubmissionsCsv`, `markSubmissionAsReviewed`, `copyReference` | Reads submission collections; `markSubmissionAsReviewed` writes `status: HANDLED` | Export page, submission actions | No | STUB | CSV exposes name/email |
| src/app/api/admin/submissions/export/route.js | `GET` CSV export | Reads submissions via `fetchSubmissions` | `admin/submissions/export/page.js` (`fetch`) | No | DELETE | Route handler only used by removed code |
| src/app/api/admin/gallery/collections/route.js | `GET`/`POST` gallery collections | Reads/writes `gallery_collections` | `admin/gallery/new/page.js` (`fetch`) | No | DELETE | Route handler only used by removed code |
| src/app/api/admin/gallery/collections/[id/]/route.js | `PATCH` collection | Writes `gallery_collections` | Gallery collection edit | No | DELETE | Route handler only used by removed code |
| src/app/api/admin/gallery/photos/[id]/route.js | `PATCH`/`DELETE` photo | Writes `gallery_photos` | `admin/gallery/[collectionId]/photos/[photoId]` | No | DELETE | Route handler only used by removed code |
| src/app/api/admin/gallery/photos/bulk/route.js | `POST` bulk photo upload | Writes `gallery_photos` | `admin/gallery/bulk-upload/BulkUploadGalleryPage.client.js` (`fetch`) | No | DELETE | Route handler only used by removed code |
| src/app/api/admin/gallery/submissions/[id]/approve/route.js | `POST` approve photo | Writes `gallery_photos` | Gallery review | No | DELETE | Route handler only used by removed code |
| src/app/api/admin/gallery/submissions/[id]/reject/route.js | `POST` reject photo | Writes `gallery_photos` | Gallery review | No | DELETE | Route handler only used by removed code |
| src/prisma/contract.prisma | HJAMM admin data model (MongoDB) | Defines schema (kept per hard rule) | `db.ts`, generated files | No | KEEP | Not runtime code; kept |
| src/prisma/contract.json | Generated contract | Serialized schema | `db.ts` | No | KEEP | Generated; kept |
| src/prisma/contract.d.ts | Generated contract types | TS types | `db.ts` | No | KEEP | Generated; kept |
| src/prisma/db.ts | MongoDB client (`db` export) | Connects via `DATABASE_URL`; throws if missing | All `admin*` lib files | No | KEEP | Throws at import if `DATABASE_URL` unset; mock libs avoid calling it |
| src/lib/emailService.js | `sendPrayerRequestEmail` — sends prayer request via EmailJS | Reads EmailJS env keys; calls `api.emailjs.com` | `missionForm.js`, `petitoionForm.js` (public forms) | Yes | KEEP | Baseline behaviour — do not touch; logs success/failure |
| src/lib/calemdarFunctions.js | Baseline calendar helpers | — | Public pages | Yes | KEEP | Baseline |
| src/lib/date.js | Date formatting (baseline, modified) | — | Public + admin | Yes | KEEP | Modified by admin work; keep |
| src/lib/utils.js | `cn` helper (baseline) | — | UI | Yes | KEEP | Baseline |
| src/app/layout.js, globals.css, page.js, header.js, routes.js | Baseline app shell + routing (modified to add admin route constants) | — | Whole app | Yes | KEEP | Admin route constants kept harmlessly |
| migrations/ | Prisma migration artifacts (`app/refs/db.json`, snapshots) | — | Prisma tooling only | No | DELETE | Only used by removed backend code |
| prisma.config.ts | Prisma ORM config | Reads `DATABASE_URL` | `prisma` CLI / `contract:emit` | No | DELETE | Only used by removed backend code |
| seedEditProfile.tmp.mjs | Seed script — inserts a team member into MongoDB | Writes `team_members` via `mongodb` | Manual run only | No | DELETE | Script that writes to the database; do not run |
| package.json (added deps) | `@prisma/orm-*`, `bcrypt`, `dotenv`, `jsonwebtoken`, `mongodb`, `temporal-polyfill`, `@types/node`, `@types/react`, `prisma` (dev), `shadcn` bump | — | Removed backend code | No | DELETE packages only used by removed code | `dotenv`/`jsonwebtoken` still used by kept `db.ts`/`auth.js`; do not remove those |

## STEP 1.3 search results (every backend term across src/ and root)

Terms searched: `@/prisma`, `db.`, `use server`, `route.js`/`route.ts`, `fetch(`, `cookies(`, `headers(`, `process.env`, session/token/password, email sending, middleware/proxy, seed/script files.

- `@/prisma` / `db.`: 25 `admin*` lib files + `src/app/api/admin/submissions/export/route.js` + 6 gallery route handlers import `db` from `@/prisma/db`. `adminDashboard.js` imports it lazily (`await import('@/prisma/db')`).
- `use server`: 13 files — `devAuthActions.js` and all 12 `admin*Actions.js` files.
- `route.js`: 7 route handlers under `src/app/api/admin/` (no `route.ts` anywhere).
- `fetch(`: `src/lib/emailService.js` (baseline EmailJS, keep), `BulkUploadGalleryPage.client.js`, `admin/submissions/export/page.js`, `admin/gallery/new/page.js` (these three call the route handlers to be deleted — will break after deletion).
- `cookies(` / `headers(`: `devAuthActions.js` (`cookies()`), `auth.js` (`cookies()`). No `headers(` usage.
- `process.env`: `emailService.js` (baseline EmailJS keys), `devAuth.js` (`JWT_SECRET`, `DEMO_AUTH`, `NODE_ENV`), `auth.js` (`JWT_SECRET`), `missionForm.js` / `petitoionForm.js` (baseline EmailJS keys), `db.ts` (`DATABASE_URL`), `prisma.config.ts` (`DATABASE_URL`), `adminEventActions.js` / `adminBannerActions.js` (`process.cwd()` for file paths).
- Session/token/password: `auth.js` (JWT verify, `admin_session` cookie), `devAuth.js` (signs dev JWT, `DEV_COOKIE = 'admin_session'`), `contract.prisma` (`passwordHash` on `User`, `tokenHash` on `PasswordResetToken`), `adminAccessActions.js` (writes `passwordHash: ''` on invite).
- Email sending: `src/lib/emailService.js` + `missionForm.js` / `petitoionForm.js` (baseline public forms via EmailJS — keep unchanged).
- Middleware/proxy: none found (no `src/middleware.*`).
- Seed/script files: `seedEditProfile.tmp.mjs` (writes to `team_members`), `migrations/` (prisma migration artifacts).

No hits in `src/app/admin` page server components for `fetch(` — data reads happen directly via lib functions, not fetch.

## Security problems observed

1. **Admin page reads are not session-gated.** Only `use server` actions and `/api/admin/*` route handlers call `assertAdminSession()`. Admin server-component pages (e.g. `admin/events`, `admin/submissions`) read data directly without a session check — read access to admin data is not protected at the page level.
2. **Demo/backdoor auth path.** `devAuth.js` hardcodes fallback JWT secret `hjamm-dev-secret` and issues an `admin_session` cookie trusted by `assertAdminSession()` whenever `DEMO_AUTH=true` outside production. `devLogin` lets any visitor self-issue an admin session.
3. **Empty passwordHash on invite.** `inviteUser` creates users with `passwordHash: ''` — invited accounts have no usable password.
4. **Private data exposed to client.** Submission lists expose `name` and `email`; CSV export includes name/email. Intended for admin inbox, but note.
5. **Password reset surface exists without backend.** `/admin/reset-password`, `/admin/check-email`, `/admin/set-password` pages exist (route constants in `routes.js`) but `check-email` is a static page and no reset-token backend is implemented.
6. **Secrets referenced from env at runtime.** `emailService.js`, `missionForm.js`, `petitoionForm.js` read EmailJS keys from `process.env` (baseline behaviour); not stored in repo.

## Files to create in STEP 2

`src/lib/mock/` — one domain file per mock domain (events, submissions, gallery, ministries, prayer-lines, schedule/books/team/settings/access/deleted), each exporting the same function names/return shapes as the real lib so pages do not need rewriting. Mock data must be obviously fake (no real names/emails/phones) with enough rows for lists, empty states, and detail pages.

## Open question for approval

`src/prisma/` and `db.ts` were added by the admin work but the hard rule says to keep them. `db.ts` throws at runtime if `DATABASE_URL` is unset; STEP 2 mock libs avoid calling `db`, so the app won't hit that path. Confirm this approach before STEP 2.
