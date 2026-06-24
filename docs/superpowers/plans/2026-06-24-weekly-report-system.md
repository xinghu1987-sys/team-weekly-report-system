# Weekly Report System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a minimum usable team weekly report system with five REST API operations, one H5 list page, one shared create/edit form, workflow evidence, and a reusable skill artifact.

**Architecture:** A single Node.js process serves both the JSON API and the static H5 frontend. Business rules live in small TypeScript modules, storage is an in-memory repository, and browser JavaScript calls the API directly. The implementation favors low setup risk over framework breadth because the assignment penalizes environment delays.

**Tech Stack:** Node.js 24, TypeScript, Node built-in `http`, native H5, `node:test`, Biome, in-memory storage.

---

## Requirement Understanding

Deliver a workflow-compliant minimum weekly report system: five REST endpoints plus a usable H5 list/form UI, backed by validation and evidence that the six-step process was actually followed.

## Approach Options Considered

1. **Recommended: Node.js 24 + TypeScript + native H5**
   - Pros: low runtime dependency risk, enough structure for type checking and API tests, easy to keep commits small.
   - Cons: UI is hand-written instead of React, so form state must stay deliberately simple.

2. **Express/Fastify + React/Vite**
   - Pros: familiar ecosystem and cleaner frontend component model.
   - Cons: depends on package installation and more files; higher risk of breaking the `<=3 files per commit` evidence rule.

3. **Python FastAPI + React**
   - Pros: clean API typing if dependencies exist.
   - Cons: FastAPI, pytest, ruff, and mypy are not installed in this environment.

## Exact File List

- Create: `package.json`
- Create: `tsconfig.json`
- Create: `biome.json`
- Create: `src/domain/report.ts`
- Create: `src/store/memoryStore.ts`
- Create: `src/http/app.ts`
- Create: `src/server.ts`
- Create: `public/index.html`
- Create: `public/styles.css`
- Create: `public/app.js`
- Create: `tests/report.test.ts`
- Create: `tests/memoryStore.test.ts`
- Create: `tests/api.test.ts`
- Create: `docs/evidence.md`
- Create: `SKILL.md`
- Create: `reflection.md`

## Minimum Implementation Path

1. Scaffold TypeScript scripts and tooling, then commit the setup.
2. Add failing domain validation tests, implement `WeeklyReport` validation, and commit.
3. Add failing store CRUD/filter tests, implement the in-memory store, and commit.
4. Add failing API tests for list/detail/create/update/delete and validation, implement HTTP routing, and commit.
5. Add the H5 list and shared create/edit form, then commit.
6. Run test/typecheck/lint commands, capture exit codes, perform review, fix any P0, and commit evidence plus `SKILL.md`.

## Three Most Likely Failure Points

1. **Dependency install risk:** `pnpm add -D typescript @types/node @biomejs/biome` may need network approval. If it fails, stop and report; do not pretend typecheck/lint exists.
2. **API path parsing risk:** `/api/reports/:id` and `/api/reports?author=` must be separated correctly, especially for not-found and filter tests.
3. **Evidence risk:** A working app still fails grading if `git log`, `git show --stat`, command exit codes, and review findings are not pasted in order.

## Verification Commands

- Test: `pnpm test`
- Type check: `pnpm typecheck`
- Lint: `pnpm lint`

Each final evidence entry must include the command, exit code, and relevant output snippet.

## Commit Discipline

Each commit must touch no more than three files. Planned commit groups:

1. `docs: add project map and implementation plan`
   - `AGENTS.md`
   - `docs/superpowers/plans/2026-06-24-weekly-report-system.md`
2. `chore: add typescript toolchain`
   - `package.json`
   - `tsconfig.json`
   - `biome.json`
3. `feat: add report validation`
   - `src/domain/report.ts`
   - `tests/report.test.ts`
4. `feat: add memory report store`
   - `src/store/memoryStore.ts`
   - `tests/memoryStore.test.ts`
5. `feat: add reports api`
   - `src/http/app.ts`
   - `src/server.ts`
   - `tests/api.test.ts`
6. `feat: add h5 weekly report ui`
   - `public/index.html`
   - `public/styles.css`
   - `public/app.js`
7. `docs: add evidence and reusable skill`
   - `docs/evidence.md`
   - `SKILL.md`
   - `reflection.md`

## Review Plan

Run an independent review against the final diff and the PDF-derived requirements. Findings must use P0/P1/P2 labels and include `file:line`. Any P0 must be fixed before final evidence is written.

## Stop Point

This is the required Plan step. Business code starts only after the user confirms with a clear implementation signal such as `implement as planned`.
