# Tools Rent frontend

Tools Rent is a marketplace for renting tools. This repository contains the
Next.js App Router frontend for a Laravel API that uses Sanctum for authentication.

- **Marketplace** · Browse tools and vendors, view listings, and check availability.
- **Customer account** · Reserve tools, pay with Stripe, and view pickup lock codes.
- **Vendor workspace** · Manage listings, bookings, and pickup lock codes.
- **Admin workspace** · Manage users, vendor approvals, categories, listing moderation, and refunds.

## Local development

Use Node.js 24 and npm. Start the Laravel backend before opening the frontend.
From this repository, run these commands on a fresh checkout.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `LARAVEL_API_URL` in
`.env.local` if your backend runs on a different origin. The example uses
`http://localhost:8000`, and the default without an override is
`http://127.0.0.1:8000`.

### Environment variables

See [`.env.example`](.env.example) for the full list, including API path overrides.

| Variable | When to set it |
| --- | --- |
| `LARAVEL_API_URL` | To point the frontend server at your Laravel API. Use the origin without an `/api/v1` suffix. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | To use Stripe checkout. Set a publishable key from the Stripe account configured in Laravel. |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | To display the marketplace map. Enable the Google Maps Embed API and use a browser key restricted by HTTP referrer. |

## Project structure

- [`src/app`](src/app) contains marketplace routes, role-specific workspaces, and Server Actions.
- [`src/features`](src/features) groups code by domain, including auth, tools, bookings, and payments.
- [`src/components`](src/components) contains shared UI and layout components.

Server Components use the [server-side Laravel client](src/lib/server/laravel.ts)
for private reads, and Server Actions handle mutations. An HTTP-only, same-site
cookie holds the Sanctum token. The frontend serves private tool images through
`/api/tool-images/:toolId`.

## Checks and production build

```bash
npm run check     # ESLint, TypeScript, and Vitest
npm run build    # Production build
npm run start    # Serve the production build
```

### End-to-end tests

Install the Laravel backend's Composer dependencies and make sure PHP CLI has
SQLite support. Playwright looks for a Laravel checkout at `../backend` by
default. Set `LARAVEL_BACKEND_DIR` if the checkout lives elsewhere.

```bash
npx playwright install chromium
npm run test:e2e
```

The test runner starts the frontend, a Laravel server with a temporary seeded
SQLite database, and a local Stripe API stub.
