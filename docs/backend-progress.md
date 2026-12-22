# Backend strip progress — Phase 1

## Status
STEP 2 of docs/1-strip-backend.md complete. The admin dashboard backend has been stripped and replaced with mock data. Build (`next build`) passes; all `/admin` routes generate without errors.

## What was done
- Kept `src/prisma/` (contract.prisma, contract.json, contract.d.ts, db.ts), `prisma.config.ts`, `migrations/`, and all Prisma/auth packages per instructions.
- Deleted `src/lib/devAuth.js` and `src/lib/devAuthActions.js` (removes DEMO_AUTH, `signDevToken`, `safeAdminPath`, the `admin_session` demo cookie, and the `hjamm-dev-secret` fallback).
- Deleted all 7 `src/app/api/admin/*` route handlers (gallery collections/photos/submissions and submissions export).
- Deleted `seedEditProfile.tmp.mjs` (a database-write script).
- Kept `src/lib/auth.js` unchanged for phase-1 review (no database calls; its JWT-secret fallback is a known item for phase 1).
- Replaced every `src/lib/admin*.js` database body with data from `src/lib/mock/<domain>.js`:
  - read functions return obviously fake data (lists, empty states, detail pages);
  - all `use server` actions keep their signatures but return `{ ok: false, message: "Not connected yet" }` and never redirect to a success screen.
- Kept pure helpers (formatDate, formatSubmissionTime, shortId, frequencyLabel, frequencyDisplay, submissionReference, submissionTypeConfig, submissionTypeIcons).
- Removed `fetch(` calls to deleted routes from:
  - `src/app/admin/submissions/export/page.js` (Download CSV button disabled, shows "Not connected yet")
  - `src/app/admin/gallery/new/page.js` (Create collection button disabled, shows "Not connected yet")
  - `src/app/admin/gallery/bulk-upload/BulkUploadGalleryPage.client.js` (collections + upload removed, upload disabled)
- Fixed sign-in page + authFlow to no longer import the deleted devAuth modules (dev sign-in disabled).

## Phase 1 follow-up items (not done in this strip)
1. **Guard admin page reads.** Only `use server` actions and `/api/admin/*` routes called `assertAdminSession()`. Admin server-component pages (lists and detail pages) read mock data without a session check. Phase 1 should add a session guard at the admin page/layout level so unauthenticated requests cannot read admin data.
2. **Reject sign-in for empty passwordHash.** `inviteUser` previously created users with `passwordHash: ''`. Phase 1 should ensure sign-in rejects any account whose `passwordHash` is empty (no usable password).

## Verification
- `npm run lint`: no new errors introduced (12 pre-existing `react/no-unescaped-entities` errors remain in baseline files untouched by this task).
- `npm run build`: passes; all `/admin` routes generate.
