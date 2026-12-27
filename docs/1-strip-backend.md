# Task: remove the unplanned backend and leave a clean UI on mock data

Follow AGENTS.md. This task has two steps. Do STEP 1, then STOP and wait for my approval.

## Hard rules
- Do not run any command that writes to the database (db init, migrations, seed, drop, scripts that import @/prisma/db).
- Do not print, edit or commit .env or kilo.json.
- Keep: src/prisma/ (contract.prisma, generated files, db.ts), all UI and styling, routes, components.
- Do not add features, redesign, or "improve" anything outside this task.
- Never delete backend code that existed before the admin dashboard work.

## STEP 1: inventory (read only, no code changes)
1. Run `git branch -a` and `git log --oneline -20`. Tell me which branch or commit you think is the baseline from before the admin work, and ask me to confirm.
2. Compare against it: `git diff --name-status <baseline>` plus untracked files.
3. Search all of src/ and the project root for: "@/prisma", "db.", "use server", route.js/route.ts, "fetch(", "cookies(", "headers(", "process.env", session/token/password code, email sending, middleware/proxy files, seed or script files, and packages added to package.json.
4. Check whether contract.prisma or db.ts changed since the baseline or since they were written, and show the diff.
5. Write docs/backend-inventory.md with a table: file | function | what it reads or writes | used by | existed at baseline? | action (KEEP / STUB / DELETE) | risk noted.
6. List separately any security problem you see (unprotected pages or actions, secrets in code, private data sent to the client).
STOP here.

## STEP 2: strip (only after I approve the table)
1. Keep the same file names, function names and return shapes in src/lib so pages do not need rewriting. Replace each database body with data from src/lib/mock/<domain>.js.
2. Mock data must be obviously fake (no real names, emails or phone numbers) and include enough rows to show lists, empty states and detail pages.
3. Server actions keep their signature but do nothing except return { ok: false, message: "Not connected yet" }. The UI shows that message. No action may redirect to a success screen.
4. Delete route handlers, scripts and packages that only the removed code used. Remove their env names from .env.example.
5. Leave baseline behaviour (for example existing public forms or email sending) exactly as it was at the baseline.
6. Verify: search again for every term in STEP 1.3 and explain each remaining hit. Run lint and build. Open every /admin route and report any that errors.
7. Update docs/backend-inventory.md with what was removed. It is the checklist for rebuilding.
