<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# HJAMM rules (Next.js app router, JavaScript, Tailwind, Prisma + MongoDB)

## Look first

- Before each task, read this file and list src/components, src/components/admin, src/components/ui and src/lib. Reuse before creating. Much of the admin UI already exists (adminShell, eventsTable, submissionsInbox, submissionFilters, dashboardError, eventForm): extend those, don't rebuild them inside a page.
- The project is JavaScript (.js; shadcn files are .jsx). Don't convert to TypeScript. Import with "@/", use constants from src/routes.js for links, import Prisma from "@/prisma/db".
- One task = one Figma frame or one named feature. Don't touch unrelated files, rename files, or change src/prisma/contract.prisma without asking.

## Where things go

- components/ui: shadcn primitives only (kebab-case .jsx).
- components/admin: admin composites, camelCase .js (pageHeader, sectionCard, detailRow, statusBadge, emptyState, callout, dataTable).
- components/: public-site blocks.
- lib/: data and server actions, named admin<Thing>.js. Shared helpers: lib/utils.js (cn), lib/date.js (ALL date formatting, never inline toLocaleDateString).
- page.js only loads data and composes components. Never define components, helpers or JSX config objects inside a page file.
- Extract to a component when JSX repeats twice or exceeds ~40 lines.

## Components: install from shadcn, never hand-build primitives

- Order of preference: (1) an existing component in components/ui or components/admin, (2) a shadcn component, (3) a new composite built from those.
- If a primitive is missing from components/ui (badge, card, table, tabs, alert, alert-dialog, dropdown-menu, pagination, skeleton, dialog, sheet, popover, tooltip, switch, etc.), do NOT write it yourself. Search and install it from shadcn using the shadcn MCP, or run `npx shadcn@latest add <name>` (components.json already exists). Then use it.
- Only write a primitive from scratch if shadcn has no equivalent, and say so in your summary.
- Never run `shadcn add` with an overwrite flag on a component that already exists in components/ui without asking. If it already exists, edit the existing file.
- Buttons use components/ui/button.jsx. Its default style is for the public site (uppercase, large). Admin screens use sentence case and compact sizes from the Figma frame, so add an "admin" variant and sizes (sm, default) to button.jsx and use those. Never use the default style in admin pages, and don't fix it with long className strings.

## Reusability: think in shared components

- Before building anything, ask: will this appear on another page? If it might, make it a shared component first and use it from the page.
- The shadcn files in components/ui are OUR code and can be edited directly. When a design needs something the primitive doesn't offer (a new Button variant, a different Badge colour, a new Card padding, a size), add it to the shadcn component itself as a cva variant or size, using theme tokens. Don't override it with long className strings at each call site, and don't create a copy of the component.
- Keep primitives generic. If the need is specific to this app (a StatusBadge for submissions, a PageHeader, a DetailRow, a SectionCard, an EmptyState), create a composite in components/admin that wraps the shadcn primitive. Composites take props (variant, label, icon, children), not hard-coded content.
- After you add or change a shared component, search the codebase (grep) for places that duplicate its markup and switch them to the shared component. Mention these in your summary.
- If you change a shared component's props or look, check every existing usage and keep them working.
- Add a short comment at the top of each new shared component saying what it is for and its props.

## Icons

- lucide-react only. Never write inline <svg>.
- If the exact icon doesn't exist, use the closest semantic match (check the name exists in the installed version). Never reuse an unrelated icon (no Calendar for "status", no Search for "urgency").
- Decorative icons get aria-hidden. Icon-only buttons need aria-label. Size with size-4 style utilities.

## Styling

- No hardcoded hex colors. Use theme tokens in globals.css; if a Figma color is missing, add a token once, then use it.
- Tailwind spacing is 4px per unit: 8px = gap-2, 12px = gap-3, 16px = p-4. Never paste Figma px values as scale numbers (gap-8 = 32px). Use arbitrary values like gap-[13px] only when nothing fits.
- Repeated type styles become shared classes or cva variants; don't repeat strings like font-switzer text-[12px] leading-[17px] text-[...].
- flex-col, gap, items-_, justify-_ only work on elements that are also flex or grid.
- Layouts must work at mobile width.

## No dead UI

- Every button, tab, input, filter and pagination control must work or be visibly disabled with a TODO.
- Filters, tabs, search and pagination use URL search params in server components. Table rows link to their detail page.
- Mutations use server actions in lib/admin*Actions.js: validate with zod, check session and role, then revalidatePath. Use "use client" only on the smallest leaf that needs it.
- Tabular data uses the shadcn Table so headers and cells align. Tabs use shadcn Tabs.

## Routes and states

- error.js and loading.js already exist at src/app/admin and are inherited by child routes. Don't add copies per child segment unless the UI differs. Error UI reuses components/admin/dashboardError.js.
- Follow the existing events outcome pattern; for new modules prefer sonner toasts and AlertDialog unless the Figma frame shows a full page.
- Don't leave empty folders.

## Data and security

- No Prisma calls in components or pages; use lib/. Wrap data functions used by both generateMetadata and the page in React cache().
- Don't fetch more than needed (use a small count query for the sidebar badge, not all dashboard data).
- - Wrap each admin dashboard page in <AdminShell> exactly like the existing pages (copy the pattern from admin/submissions/page.js). Do not move it into a layout unless I ask for that as a separate task.
- Reuse the existing session/auth helper (see authFlow and sign-in); if you can't find it, ask. Every admin page, server action and route handler checks session and role on the server.
- Never return passwordHash or tokens to the client. CSV export is server-side and role-checked.
- The Prisma contract has no @default: set ids and defaults in code. Filter deletedAt: null on soft-deleted models.

## Finish

- No unused imports or console.log. Run lint and build, fix errors, then list created/changed files and anything left disabled.
- After building a frame, compare your result with the Figma frame screenshot (text size, casing, spacing, colors, shell, empty states) and fix every visible difference before you say you're done.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
