# Team Weekly Report System - Project Map

## Purpose

Build a minimum usable team weekly report system under the assignment constraints. The project must prove the workflow, not only the UI: project map, plan, small commits, command output with exit codes, independent review findings, and a reusable `SKILL.md`.

## Required Scope

- Resource: `WeeklyReport`
- Data shape: `id`, `author`, `week`, `done`, `nextPlan`, `risk`, `createdAt`
- API:
  - `GET /api/reports`
  - `GET /api/reports?author=<name>`
  - `GET /api/reports/:id`
  - `POST /api/reports`
  - `PUT /api/reports/:id`
  - `DELETE /api/reports/:id`
- UI:
  - One report list page
  - One shared create/edit form component
- Validation:
  - `author` is required
  - `week` is required
  - `week` must match `YYYY-Www`, for example `2026-W26`
- Storage:
  - In-memory storage for the minimum implementation. SQLite is allowed by the brief, but unnecessary setup risk is not justified here.

## Declared Tech Stack

- Node.js 24
- TypeScript for backend code and type checking
- Node built-in `http` server, no runtime framework dependency
- Native H5 frontend: HTML, CSS, and browser JavaScript
- Node built-in `node:test` for API/domain tests
- Biome for linting
- In-memory persistence

## Entry Points

- Development server: `pnpm start`
- Production build output: `dist/`
- H5 entry page: `public/index.html`
- API server entry: `src/server.ts`

## Verification Commands

- Test: `pnpm test`
- Type check: `pnpm typecheck`
- Lint: `pnpm lint`

Each command must be captured in the evidence document with the real exit code and relevant output snippet.

## Planned Modules

- `src/domain/report.ts`: report types, input validation, ID/time helpers.
- `src/store/memoryStore.ts`: in-memory CRUD store and author filtering.
- `src/http/app.ts`: request routing, JSON parsing, status codes, and static file serving.
- `src/server.ts`: starts the HTTP server.
- `public/index.html`: H5 shell with list and editor regions.
- `public/styles.css`: responsive interface styling.
- `public/app.js`: client-side list, filter, create, edit, delete, and shared form behavior.
- `tests/*.test.ts`: unit and API behavior checks.
- `docs/evidence.md`: six evidence sections in the required order.
- `SKILL.md`: reusable workflow skill for this class of assignment.

## Risk Areas

- Week validation can silently accept invalid values if the regex is too loose.
- Small-commit evidence fails if one commit touches more than three files.
- The UI may pass manually while API error statuses are wrong; API tests must cover validation and not-found paths.
- `Git` remote link cannot be produced unless a remote account/token is available. Local commit history can still be produced.
- Evidence must include real exit codes, not summary claims.

