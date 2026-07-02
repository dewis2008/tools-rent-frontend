# Tools Rent frontend

Tools Rent is a Next.js App Router frontend backed by a Laravel Sanctum API.

Private reads happen in Server Components through `src/lib/server/laravel.ts`.
Mutations use Server Actions. The Sanctum bearer token is held in an HTTP-only,
same-site cookie and is never available to client-side JavaScript. Private tool
images are streamed through `/api/tool-images/:toolId` so credentials and backend
URLs are not exposed to the browser.

## Getting started

Copy `.env.example` to `.env.local`, configure the Laravel URL, then run:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Environment values are validated at their server/client boundaries. See
`.env.example` for the full contract. The Laravel base URL is required when an
authenticated API route is requested; Stripe remains optional until checkout is
rendered.

## Frontend structure

The interface uses an industrial workshop design system, self-hosted Geist
fonts, centralized English copy, and Lithuanian regional formatting. The folder
map and architectural boundaries are documented in
[`docs/frontend-architecture.md`](docs/frontend-architecture.md).

## Verification

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run build
npm run test:e2e
```

Run all static and unit checks together with `npm run check`.

Playwright browser binaries may need to be installed once with
`npx playwright install chromium` before running end-to-end tests locally.
