# Task: build the HJAMM backend, one phase at a time

Follow AGENTS.md. Read docs/backend-inventory.md and docs/backend-progress.md (create it if missing) before anything else.

## How to work
- Do ONE phase per session: the first unfinished one in docs/backend-progress.md.
- First write a short plan (files, data functions, actions, schema changes, open questions) and STOP for approval.
- After approval: implement, verify, update docs/backend-progress.md, then STOP. Never start the next phase on your own.
- This repo uses Prisma 8 on MongoDB. Its API differs from older Prisma. Read prisma-8.md, src/prisma/db.ts and contract.prisma before writing a query. Do not write queries from memory.
- Ask before changing contract.prisma, installing a package, or running a command that writes to the database. Show the command first.

## Rules for every phase
- Data access only in src/lib/data/*.js, each file starting with `import "server-only"`.
- Admin functions call requireUser() or requireRole("ADMIN") themselves. Proxy, layouts and hidden buttons are not protection.
- Public-site reads live in src/lib/data/public/*.js and return only published or visible, non-deleted records, with only the fields the page shows.
- Every server action: check session and role, validate with zod, pick allowed fields one by one (never spread form input into a query), write, add an AuditLog entry, revalidatePath, return a safe message.
- Validate ObjectId strings before querying. MongoDB enforces no foreign keys, so check related records exist.
- The contract has no defaults: set ids and default values in src/lib/defaults.js.
- Never send passwordHash, tokens or internal errors to the client. Never log personal data.
- Lists are paginated. Deletes are soft (deletedAt) and every list filters them out.
- Secrets live only in .env. Add the variable NAMES to .env.example.
- Replace that module's mock data with real data, then delete its mock file.

## Done means
Lint and build pass, and you report the result of each check: signed out (redirected or refused), EDITOR, ADMIN, invalid input, empty list, not found. Include calling the actions without permission, not only visiting pages.

## Phases
0. Foundation: env validation, db connection check, lib/data layout, defaults helper, zod helpers, error handling, audit helper. No features.
1. Authentication and authorization: Better Auth with MongoDB (check its current docs; if it conflicts with User or PasswordResetToken in the contract, propose the schema change first). Sign in, sign out, forgot, reset and set password using the existing pages. Public sign-up DISABLED. Roles ADMIN and EDITOR. Block inactive users on the next request. Rate-limit sign-in and reset with storage that works on serverless. Same response whether or not an email exists. Reset links expire and work once. proxy.js only redirects; real checks are in requireUser(). A one-off script creates the first admin from env values.
2. Access and roles (ADMIN only): invite user by set-password link, change role, deactivate. The last active admin cannot be removed or demoted.
3. Events: list, create, edit, draft/publish, unpublish, archive, soft delete, banner upload (server checks type and size). Connect public events pages and home cards.
4. Ministries: CRUD, order, visibility. Connect public pages and the volunteer form.
5. Submissions inbox (ADMIN only): prayer requests, volunteer applications, event registrations. Status, urgent flag, search, filters, pagination, detail view, CSV export (escape cells starting with = + - @). Public forms get length limits, rate limiting and a honeypot. Check the detail route: it reads `type` from params, but the folder is only [id].
6. Prayer lines and liturgical schedule (store time plus timezone). Connect public pages.
7. Gallery: collections, bulk upload, captions, moderation of public submissions. Unapproved photos are never publicly listed.
8. Books, team, testimonials. Connect public pages.
9. Site settings and announcement banner (ADMIN only, single record key "main"). Only allow http(s) links.
10. Recently deleted: restore, and purge after 30 days by a scheduled route protected with a secret.
11. Overview: counts and recent activity using small count queries. EDITOR sees no private submission data.
12. Release review: audit every action and route for auth, check git history for secrets, run the public site end to end, list what to set up in production.
