# Atelier Lumen Shop

Atelier Lumen is an interview-ready Spanish shopping experience for a fictional interior-lighting studio. It opens on an editorial catalog with twelve original SVG luminaires, four finishes per model, server-owned prices, durable local carts, PostgreSQL-backed reservations, and a clearly labelled local payment simulator.

The existing `captcha` project is preserved at the repository root. This application lives in `shop/` because the existing Vite/React app is an unrelated hiring-audit product and is not a compatible Next.js/PostgreSQL base.

## Quick start from a clean clone

Requirements: Node.js 24, npm 11, and PostgreSQL 16+ installed locally. Docker Desktop is optional.

```bash
cd shop
copy .env.example .env       # PowerShell: Copy-Item .env.example .env
npm ci
npm run dev:local
```

Open <http://localhost:3000>. `dev:local` creates a PostgreSQL cluster in `shop/.local/postgres` on port `55432`, applies migrations, seeds an empty database, and starts Next.js. It does not use Docker or an external account. The generated cluster is ignored by Git.

The local PostgreSQL binaries must be available through `PATH`. On Windows, the script also discovers the standard `C:\Program Files\PostgreSQL\<version>\bin` installation path. Set `PG_BIN` when PostgreSQL is installed elsewhere.

Stop the generated local database when you are finished:

```bash
npm run local:db:stop
```

The seed is intentionally repeatable and resets the demo shop data only when the local database has no products; run `npm run db:seed` manually when you explicitly want a reset. Do not run it against a database containing real orders.

To run the web process with an already running PostgreSQL service instead of the managed local cluster:

```bash
cd shop
copy .env.example .env
npm ci
npm run db:deploy
npm run db:seed
npm run dev
```

Demo credentials:

- Buyer: `sofia@atelier.test` / `demo`
- Admin test account: `admin@atelier.test` / `demo`

The admin account is only for demonstrating the protected inventory screen. The local payment simulator never accepts card details.

## 90-second demo

1. Open the catalog, choose `Salón`, `Hasta 200 €`, and `Solo disponibles`; the selection is reflected in the URL.
2. Change a product to `Terracota`. Its illustration, price, and stock label change together. Add it and reload: the cart is still there.
3. Open the cart and click **Entrar como comprador demo**. Click **Reservar y pagar**, then **Simular éxito**. The server recalculates the price and atomically reserves stock before the payment state changes to `PAID`.
4. Open **Mis pedidos** to show the buyer’s own order. Visit `/admin/inventario` with the admin account to edit a variant’s stock; a buyer receives `403` from the same API even if they call it directly.
5. For the failure path, create another cart and choose **Simular rechazo** or **Cancelar**. The reservation is released exactly once. A success event arriving after expiry is recorded as a late payment and does not resurrect the order.

## Architecture

```text
Next.js App Router (Spanish UI)
  ├─ Server pages + route handlers
  ├─ NextAuth Credentials / signed JWT session
  ├─ Zod request validation and database role checks
  └─ PostgreSQL via Prisma
       ├─ Product / ProductVariant (price and stock per finish)
       ├─ Order / OrderLine (price snapshot in euro cents)
       ├─ StockReservation (ACTIVE → CONFIRMED or RELEASED)
       └─ Payment / PaymentEvent (provider + event idempotency)
```

The critical order path is in `src/lib/orders.ts`. It uses a PostgreSQL `Serializable` transaction, a conditional `UPDATE ... WHERE stock >= quantity`, and retries serialization conflicts. Prices are read from `ProductVariant` inside that transaction; the client never supplies a trusted price. Every order line stores `unitPriceCents` and `lineTotalCents` at order creation.

The local provider calls `processPayment` with `provider = local-simulator`. `PaymentEvent(provider, externalEventId)` is unique, so a duplicated confirmation returns the existing order instead of changing inventory again. Cancellation and expiry use compare-and-set updates on `ACTIVE` reservations before incrementing stock. A late successful payment leaves an `EXPIRED` order and a `LATE` payment record.

Stripe Checkout is an optional test-mode adapter in `src/lib/payments/stripe.ts` and the two Stripe route handlers. It creates a server-priced Checkout Session, verifies `stripe-signature` with the raw webhook body, and confirms the order only from the server-side event. The return URL only renders status. No card data is handled by this app.

## Tests and verification

The CI workflow in `.github/workflows/ci.yml` starts PostgreSQL 16 and runs migrations, seed, lint, typecheck, integration tests, production build, and Playwright Chromium tests.

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`tests/order.integration.test.ts` is intentionally a real PostgreSQL test, not an in-memory substitute. It runs two concurrent buyers against a single unit, checks idempotent order creation and payment events, tests price tampering, and verifies cancel/expiry release exactly once. `tests/e2e/store.spec.ts` covers URL filters, finish selection, cart persistence, demo login, the local success payment, buyer order visibility, and the unauthenticated inventory API.

The most interesting failure to reproduce is the stock race:

1. Start the database and apply the seed/migration.
2. Run `npm test` with `DATABASE_URL` set.
3. In the first test, two `createOrder` calls execute concurrently against a fixture variant with `stock = 1`.
4. Assert that `Promise.allSettled` has one fulfilled result and one `StockConflictError`; the variant ends at stock `0` with one active reservation.

This catches the common bug where both requests read stock before either writes it.

## Design decisions and limits

- The product and finish copy is fictional and stored in the repeatable Prisma seed. Each variant stores an original SVG illustration generated from a small set of authored geometric motifs.
- Euro amounts are integer cents in the server/database. The UI formats them only for display.
- Local carts use `localStorage`; server checkout is still authoritative and explains how to recover when a variant changed or sold out.
- NextAuth Credentials is used because the demo must run without external accounts. A production version should add a managed identity provider, stronger account recovery, rate limiting, CSRF review, and email verification.
- Reservation expiry is invoked on checkout/order reads and through the protected maintenance route. A production deployment should run `POST /api/maintenance/expire` from a scheduler or move this job to a worker.
- The Docker Compose stack uses demo credentials and a local database volume. Rotate `NEXTAUTH_SECRET`, do not seed production, and add observability, backups, fulfilment transitions, refunds, and tax/shipping rules before real use.
- Screenshots were not generated in this environment because the desktop browser bridge was unavailable; the Playwright flow is the repeatable visual smoke test. Publishing and deployment were intentionally left untouched.

## File map

- `prisma/schema.prisma` — schema and explicit order/payment/reservation states.
- `prisma/seed.ts` — 12 products, 48 variants, demo users, and original SVGs.
- `src/lib/orders.ts` — serializable reservation/payment state machine.
- `src/app/page.tsx` — URL-driven catalog filters.
- `src/components/cart-context.tsx` — reload-safe cart state.
- `src/app/api/admin/inventory/route.ts` — server-side ADMIN authorization.
- `tests/order.integration.test.ts` — PostgreSQL race and idempotency coverage.
- `tests/e2e/store.spec.ts` — Playwright purchase journey.
- `docker-compose.yml` — local PostgreSQL + web startup option.

The local bootstrap lives in `scripts/dev-local.mjs`; the Compose file remains an optional alternative.

## Deployment

No deployment or publication has been performed. The container is deliberately local/demo-only until a deployment target, secrets policy, migrations policy, and payment configuration are authorized.
