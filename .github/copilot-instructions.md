# Copilot instructions for MACM Store Application

These rules help AI coding agents work productively in this repo. Prefer concrete patterns already used here over generic best practices.

## Architecture at a glance

- Next.js 14 (App Router) + TypeScript + Tailwind. Entry: `src/app/**` pages and layouts; shared UI in `src/components/ui/*` (shadcn-style Button, Card, etc.).
- Feature modules live under `src/modules/<feature>/` with a consistent shape:
  - `services/` for business logic and external I/O (Firestore, payments, etc.)
  - `components/` feature-specific UI
  - `hooks/` custom hooks
  - Types come from `src/types/*`
- Firebase is the backend (Auth + Firestore + Storage). Initialization in `src/lib/firebase.ts`. Formatting utils in `src/lib/utils.ts`.
- Payments use PayHere. The service is `src/modules/payments/services/PayHereService.ts`. Do not call PayHere directly from pages/components—go through this service.

## Core flows and files to know

- Landing + pricing: `src/app/page.tsx`
- Auth: `src/modules/auth/services/auth.service.ts` (+ `useAuth` and `LoginForm` under `src/modules/auth`) uses Firebase Auth and Firestore user docs. Permission helpers: `AuthService.hasPermission` and `AuthService.canAccess`.
- Subscription flow: `/signup` → `/payment?plan=<id>`
  - Payment UI: `src/app/payment/page.tsx` pulls `plan` via search params and renders summary.
  - PayHere integration: `payHereService.createCheckoutSession(plan, user, orderId)` creates the POST payload and `getCheckoutUrl()` is targeted by a dynamic form submit.
  - DEV mode bypass: set `NEXT_PUBLIC_DEV_PAYMENT=true` to show simulate buttons that redirect to `/payment/success` or `/payment/cancel`.
  - S2S notify handler: `src/app/api/payment/notify/route.ts` validates via `payHereService.verifyNotification()` and processes results.
- Admin areas: `src/app/admin/**` (dashboard, pos, inventory, billing) and `src/app/super-admin/page.tsx`.

## Conventions and patterns

- Use the service layer: add data access or integrations under `src/modules/<feature>/services`. Example: update billing logic in `src/modules/billing/services/billing.service.ts` and import it from pages/components.
- Keep UI primitives consistent: import from `src/components/ui/*` (e.g., `Button`, `Card`, `Input`). Tailwind for layout/styling.
- Types first: import and reuse domain types from `src/types/index.ts` and `src/types/saas.ts` (e.g., `Plan`, `User`).
- Client components: add `"use client"` when using React hooks, router, or browser-only APIs in App Router.
- Currency formatting: use `formatCurrency` from `src/lib/utils.ts`.

## Environment and configuration

- Copy `.env.local.example` → `.env.local` and set Firebase + PayHere:
  - `NEXT_PUBLIC_FIREBASE_*`, `PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET`, `NEXT_PUBLIC_APP_URL`
  - For local payment testing: `NEXT_PUBLIC_DEV_PAYMENT=true`
- PayHere return/cancel/notify URLs are derived from `NEXT_PUBLIC_APP_URL`.

## Commands and workflows

```bash
# Dev server
npm run dev

# Type-check and lint
npm run type-check
npm run lint

# Build and start
npm run build
npm start
```

## Integration notes and gotchas

- PayHere vs README: The README mentions Stripe, but the live code integrates PayHere. Prefer `PayHereService` for payments.
- Payment notify: Always validate PayHere notifications via `verifyNotification` before trusting. Persist resulting payment/subscription data via the service layer (Firestorm models live under `users`, `subscriptions`, etc.).
- Don’t embed secrets in components. Read config from env and `src/lib/firebase.ts`.

## Extending the app (examples)

- New feature page under admin: add `src/app/admin/<feature>/page.tsx` using `Card`, `Button`, etc., and call into a new `src/modules/<feature>/services/*.ts` for logic.
- New payment method or provider: add a sibling service under `src/modules/payments/services/`, mirror the `PayHereService` interface (create session, verify notify), and keep pages provider-agnostic.
