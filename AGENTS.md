# Repository Guidelines

## Project Structure & Module Organization

This Next.js App Router frontend uses a Laravel Sanctum API. Routes, layouts, boundaries, API proxies, and Server Actions live in `src/app/`; role-specific pages are under `src/app/(workspace)/`. Put reusable controls in `src/components/ui/`, shared presentation in other `src/components/` folders, and API adapters, schemas, and queries in `src/features/<feature>/`. Server infrastructure belongs in `src/lib/server/`, environment parsing in `src/config/`, shared types in `src/types/`, and static assets in `public/`. Unit tests are colocated with source; browser tests live in `e2e/`. See `docs/frontend-architecture.md` for details.

## Build, Test, and Development Commands

- `npm ci` installs the exact dependency versions from `package-lock.json`.
- `npm run dev` starts the local Next.js server at `http://localhost:3000`.
- `npm run check` runs ESLint, TypeScript checking, and all Vitest tests.
- `npm run build` creates the production build and catches integration errors.
- `npm run test:watch` runs Vitest interactively while developing.
- `npm run test:e2e` runs Playwright against a managed development server; install Chromium once with `npx playwright install chromium`.

## Coding Style & Naming Conventions

Use strict TypeScript, two-space indentation, double quotes, semicolons, and the `@/` alias for `src/` imports. Follow existing import grouping and run `npm run lint` before submitting. Name components and exported types in PascalCase, functions and variables in camelCase, and files in kebab-case (for example, `booking-status-badge.tsx`). Follow Next.js route names such as `page.tsx`, `layout.tsx`, `route.ts`, and `actions.ts`. Prefer Server Components; add `"use client"` only for browser state or interaction.

## Testing Guidelines

Vitest, Testing Library, and MSW cover units and components. Name colocated tests `*.test.ts` or `*.test.tsx`; name Playwright tests `e2e/*.spec.ts`. Add focused tests for validation, server adapters, actions, and user-visible flows. No numeric coverage threshold is configured. Run `npm run check` for routine changes and include `npm run test:e2e` when routes or workflows change.

## Commit & Pull Request Guidelines

Use descriptive branch names such as `fix/...`, `feature/...`, `refactor/...`, or `chore/...`; do not include `codex` or `agent` in branch names.

Use the Conventional Commit-style subjects established in history, such as `feat(vendor): add inventory filters` or `test(auth): cover login failures`. Keep commits focused. Pull requests should explain what changed and why, list verification commands, link relevant issues, and include before/after screenshots for UI changes.

## Security & Configuration

Copy `.env.example` to `.env.local`; never commit credentials or private keys. Keep Sanctum tokens in HTTP-only cookies, validate API responses with Zod, and route private images or authenticated browser requests through server-side boundaries rather than exposing Laravel URLs or tokens to client code. For backend details, use the local API documentation: [http://localhost:8000/docs/api.json](http://localhost:8000/docs/api.json).
