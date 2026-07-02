# Frontend architecture

The frontend follows a feature-oriented Next.js App Router structure. Shared UI
stays small and generic; API contracts, server queries, and business-specific
components live with their feature.

```text
src/
├── app/                  # Routes, layouts, loading and error boundaries
│   ├── (workspace)/      # Authenticated role-specific routes
│   ├── api/              # Browser-safe backend proxies
│   └── login/            # Sign-in UI and server actions
├── components/
│   ├── brand/            # Brand primitives
│   ├── errors/           # Reusable error presentation
│   ├── layout/           # Application shells and navigation
│   ├── payments/         # Stripe client boundary
│   ├── tools/            # Tool presentation components
│   └── ui/               # Low-level controls
├── config/               # Validated server and public environments
├── features/             # Feature contracts, API adapters and server queries
├── i18n/                 # Locale constants and centralized English copy
├── lib/                  # Formatting, utilities and server infrastructure
├── test/                 # Shared test setup
└── types/                # Cross-feature API transport types
```

## Current route map

- `/tools` is the public, server-filtered equipment catalog.
- `/tools/[id]` contains the public gallery, pricing, pickup context and live
  availability check.
- `/vendor`, `/vendor/tools`, and `/vendor/bookings` are authenticated vendor
  operations routes. Vendor booking details expose only lifecycle transitions
  currently allowed by the booking window and backend state machine.
- `/account`, `/account/bookings`, and `/account/bookings/[id]` are
  authenticated customer rental routes. Pending bookings continue through
  `/account/bookings/[id]/checkout`; Stripe redirects to
  `/account/bookings/[id]/payment-return`, where webhook-backed payment state
  is presented without trusting URL parameters.
- `/api/tool-images/[toolId]` retains its legacy segment name but receives an
  image-resource ID, streaming public or authorized private image resources
  without exposing Laravel credentials to browser JavaScript.

Public catalog routes use optional Sanctum authentication so signed-in users
can receive fields that their role is authorized to view. Vendor routes require
an active vendor session and scope inventory queries to the authenticated
vendor profile.

## Design contract

- Warm bone is the canvas, charcoal carries hierarchy, safety amber marks
  action, and muted forest green identifies operational state.
- Controls are compact, corners stay restrained, and borders provide structure.
- Geist and Geist Mono are served from `public/fonts`; builds make no Google
  Fonts request.
- Tool photography is the dominant public visual and remains present in dense
  vendor inventory views.

## Language and regional formats

English UI copy is centralized in `src/i18n/messages/en.ts`. Operational values
use `lt-LT`, `EUR`, and `Europe/Vilnius` through `src/lib/format.ts`. This keeps
copy and regional formatting separate for future language expansion.

## Boundaries

- Server environment variables are parsed lazily by `src/config/env.ts`.
- Browser-exposed variables are validated independently in
  `src/config/public-env.ts`.
- API responses are treated as untrusted input and validated with Zod.
- Auth tokens remain in an HTTP-only cookie. Private images are streamed through
  a same-origin route, so Laravel URLs and credentials never reach client code.
