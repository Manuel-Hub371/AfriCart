# AfriCart — Audit, Target Architecture & Implementation Checklist

_Last updated: 2026-10-09. This document is the living engineering record for the
marketplace rebuild. Sections 1–4 are the audit and target; Section 5 tracks work._

---

## 1. Current architecture (as built)

Two independently deployable Next.js 15 apps plus managed Postgres and Cloudinary.

```
frontend/   customer Next.js App Router UI (port 3000) — deploys to Vercel/Netlify
  app/                     customer routes AND vendor routes (/vendor/*); NO admin routes
  components/              customer + vendor components, components/ui primitives
  lib/api/client.ts        central fetch client -> backend origin
  middleware.ts            edge middleware; does NOT verify JWT, forwards cookies to backend /api/auth/me

admin/      SEPARATE administrator Next.js app (port 3002) — deploys to admin.africart.com
  app/admin/**             admin routes (gateway + dashboard); kept on /admin/* for safety
  components/admin/**      admin shell/sidebar/overview + modals
  lib/auth/context.tsx     admin-only AuthProvider -> /api/admin/auth/* (never customer auth)
  lib/auth/admin-service.ts admin auth client

backend/    Next.js API-only app (port 3001) — deploys to Render
  app/api/**               REST route handlers only
  lib/auth/**              JWT (jose HS256), cookies, server sessions, password reset, email verification
  lib/security/**          in-memory rate limiter
  lib/db/**                Prisma client + demo marketplace bootstrap
  modules/<domain>/        service + repository + dto (Zod)
  prisma/                  schema (44 models) + migrations (0_init baseline)
  render.yaml (root)       web service + cron + managed DB

PostgreSQL (Render)   Cloudinary (media)   Resend/SendGrid (email)
```

**Auth model:** separate customer (`/api/auth/*`) and admin (`/api/admin/auth/*`)
endpoints. Login/register create a `Session` row and embed `sessionId` in the
`afriCart_accessToken` (15 min) / `afriCart_refreshToken` (7 day) HttpOnly cookies.
`getAuthenticatedAdminUser()` re-queries the DB, requires `status = ACTIVE` and an
`ADMIN` role, and verifies the server session. `getAuthenticatedUserId()` is the
generic guard used by ~40 routes.

**RBAC:** `Role`/`Permission`/`UserRole`/`RolePermission` tables plus a static
`RolePermissionsMap`. Roles are always derived server-side from the DB.

**Payments:** none. Checkout writes `paymentStatus: "PAID"` directly
(`modules/orders/repository.ts`). This is a documented simulation.

---

## 2. Identified problems (prioritized)

### Critical
- **C1 — Live DB credentials committed** in `render.yaml` (DATABASE_URL, both the
  web service and cron). Full production DB access to anyone with the repo/history.
- **C2 — Cloudinary API key + secret committed** in `render.yaml`. Arbitrary
  upload/overwrite/delete on the production Cloudinary account.
- These are leaked in git history → **rotation is mandatory** (see §7).

### High
- **H1 — Session revocation not enforced on generic routes.** `getAuthenticatedUserId`
  accepted a valid JWT (even the refresh token) without checking the server session,
  so logout / password-reset / suspension did not invalidate tokens until expiry (up
  to 7 days). **Fixed this pass.**
- **H2 — Hardcoded demo vendor password** (`AfriCart123!`) with auto-seed on server
  start unless `SEED_DEMO_DATA=false`. **Fixed this pass** (fail closed; prod opt-in only).
- **H3 — Admin app is not actually separate.** Admin UI used to live inside the
  customer `frontend/` app (shared build, shared bundle, shared `middleware`).
  **Fixed this pass:** a self-contained `admin/` Next.js app now owns all `/admin/*`
  routes, `components/admin/*`, an admin-only `AuthProvider` (`/api/admin/auth/*`),
  and its own guard; the customer app's admin routes/components and all admin
  redirects/middleware were removed. Remaining: deployment/DNS for `admin.africart.com`.
- **H4 — Financial operations unsafe.** Checkout marks orders PAID with no gateway;
  commission rates are hardcoded and inconsistent (5% in admin vs 10% in vendor);
  no Payment/Refund/Commission/Payout records; money is stored as `Float`.

### Medium
- **M1 — Rate limiting gaps + non-shared store.** In-memory only (single instance),
  and register / register-vendor / upgrade were unthrottled. **Register, register-vendor
  and upgrade now throttled; shared store still outstanding.**
- **M2 — `auth/upgrade` re-issued tokens without `sessionId`** (permanently
  un-revocable) and didn't re-check account status. **Fixed this pass.**
- **M3 — CSRF** relies on `SameSite=Lax` only; no Origin/token check on mutations.
- **M4 — `isPublic` / store `status` / `acceptingOrders` can drift**; the
  `bootstrap:live` script mass-approves every PENDING store (`bootstrap-live-marketplace.ts`).
- **M5 — Permission strings are not enforced** on routes (role membership + ownership only).
- **M6 — `AdminApprovalRequest` model + migration exist but the flow is unused** (endpoints 410).
- **M7 — All order/store/product/campaign/ticket statuses are free-form strings** (no enums/state machine).
- **M8 — Support is a single-row ticket** (no thread, no dispute/order linkage).

### Low
- **L1 — Self-XSS** in vendor markdown preview (`dangerouslySetInnerHTML` on
  unescaped input). **Fixed this pass.**
- **L2 — Frontend dead controls / placeholders**: footer dead links + non-functional
  newsletter; checkout hardcodes step `2`, discount `50`, uses `alert()`; cart hardcodes
  shipping; checkout success uses a hardcoded `vendorOrders` array; product report/compare
  are non-functional; category-label typos in `lib/constants/store-categories.ts`.
- **L3 — Missing hot-path DB indexes** (Store(status,isPublic,deletedAt), Order(paymentStatus),
  AuditLog(actorId,createdAt), SupportTicket(userId), Store(vendorProfileId), Product(categoryId), …).
- **L4 — Route inconsistency** `/store/[id]` vs `/stores/[id]`; duplicate hardcoded category maps.
- **L5 — Images**: `next.config.ts` remotePatterns hostname `"**"`; many raw `<img>`.

---

## 3. Proposed target architecture

- **Four independently deployable units:**
  `frontend/` (customer, `africart.com`), **`admin/` (new, `admin.africart.com`)**,
  `vendor/` (optional split, `vendor.africart.com`), `backend/` (API).
- Admin app: own layout/nav/login/design language; talks to the same backend only via
  `/api/admin/*`; never imports customer UI; not indexable.
- Backend: keep Next.js route-handler REST shape; add a reusable
  `requirePermission(perm)` guard; move all financial rules into services.
- Database: keep Prisma/Postgres, add versioned migrations for the new models in §4.
- Media/email/payments unchanged providers, but all secrets via env only.

---

## 4. Required database & API changes

### Schema (migration required)
1. **Money → `Decimal @db.Decimal(12,2)`** for every currency column; add `currency`.
2. **`Payment` / `PaymentTransaction`** (orderId, provider, providerRef, amount, currency,
   status, capturedAt, failureReason). Stop defaulting `Order.paymentStatus` to PAID.
3. **`Refund`** (orderId/orderItemId, amount, reason, status, providerRef, processedBy).
4. **`CommissionRule`** + **`OrderItemCommission`** (persist rate & amount per line item).
5. **`Payout` / `PayoutItem`** (vendor, amount, status, period, paidAt, reference) + maker-checker.
6. **`OrderStatusHistory`** (orderId, from, to, actorId, reason) and enums for all statuses.
7. **`StoreApprovalRequest`** separating approval from publication; remove mass-approve.
8. **`Coupon` / `CouponRedemption`**, **`SupportTicketMessage`/`Dispute`**, **CMS** models.
9. Constraints/indexes: `Review @@unique(customerProfileId, productId)`, unique `ProductVariant.sku`
   per store, `CartItem @@unique(customerProfileId, productId, variantId)`, the L3 indexes.

### API
- Real payment initiation + webhook verification; mark PAID only from verified provider events.
- Commission/payout endpoints with idempotency keys and transactional balances.
- `requirePermission` applied to admin/staff routes (Super Admin, Vendor Manager, Finance, Support, Analyst).
- Audit-log every privileged action; make AuditLog append-only in practice.
- Admin staff invite/approval lifecycle (Registration → Pending → Approved → Active).

---

## 5. Implementation progress

Legend: [x] done · [~] in progress · [ ] not started

### This pass (security hardening — verified)
- [x] **H1** `getAuthenticatedUserId` now verifies the server session when the token
      carries `sessionId` → logout/reset/suspension take effect immediately.
- [x] **M2** `auth/upgrade` carries `sessionId` (or creates one) and re-checks `ACTIVE`.
- [x] **H2** Removed hardcoded demo password; seeding is skipped unless
      `DEMO_VENDOR_PASSWORD` is set; `instrumentation` only seeds demo in production
      when `SEED_DEMO_DATA === "true"`.
- [x] **M1 (partial)** Rate limits added to `/api/auth/register`,
      `/api/auth/register-vendor`, `/api/auth/upgrade`.
- [x] **L1** Vendor markdown preview HTML-escapes input before rendering.
- [x] Verified: backend `tsc` 0 errors, backend lint clean, backend `next build` OK;
      frontend `tsc` 0 errors, frontend lint only pre-existing warnings.

### Backlog (prioritized)
- [ ] **C1/C2 rotation** (owner action; see §7) + move secrets to `sync: false`.
- [x] **H3** Scaffold a genuinely separate `admin/` Next.js app; migrate `/admin/*`,
      `components/admin/*`, `lib/auth/admin-service.ts`; dedicated `admin.africart.com`.
      (App scaffolded + customer app cleaned; DNS/deploy still pending — see §7.)
- [ ] **H4** Money→Decimal migration; Payment/Refund/Commission/Payout models;
      remove `paymentStatus: "PAID"` simulation.
- [ ] **M3** CSRF/Origin enforcement; `SameSite=strict` where feasible.
- [ ] **M4/M5/M6** Store approval separation; `requirePermission`; resolve dead
      `AdminApprovalRequest` (re-implement staff approval or delete model+endpoints).
- [ ] **M7/M8** Status enums + histories; ticket thread + disputes.
- [ ] **L2** Fix frontend dead controls (footer, newsletter, checkout, cart, product
      report/compare), category typos, `/store` vs `/stores`.
- [ ] **L3** Add missing indexes.
- [ ] **L5** Tighten `next.config.ts` image hostnames; migrate `<img>` → `next/image`.

---

## 6. Tests performed

| Check | Backend | Frontend | Admin (`admin/`) |
| --- | --- | --- | --- |
| `tsc --noEmit` | ✅ 0 errors | ✅ 0 errors | ✅ 0 errors |
| `next lint` | ✅ clean | ⚠️ pre-existing `<img>`/hook warnings only | ⚠️ same pre-existing warnings only |
| `next build` (production) | ✅ succeeds | ✅ succeeds (no `/admin/*` routes) | ✅ succeeds (18 routes) |
| Migration self-heal (`prepare-migrations.mjs`) | ✅ rollback + baseline verified locally | — | — |

Outstanding: there is **no automated test suite** (no test runner configured); the
E2E journeys listed in the brief are not yet covered. Integration tests are a backlog item.

---

## 7. Deployment requirements & known limitations

### Blocking / needs the owner
1. **Rotate the production Postgres password and the Cloudinary API key/secret.**
   They are committed in `render.yaml` and exist in git history. After rotating, set
   them as Render-managed env vars (`sync: false`) and remove them from `render.yaml`.
   Rotating invalidates the values currently in the file; the app reads env at runtime,
   so no code change is needed, but the Render service must be updated.
2. **Confirm the Render build command** matches `render.yaml`
   (`npm install && npm run db:prepare && npx prisma migrate deploy && npm run db:reconcile && npm run db:seed && … && npm run build`).
   `postinstall` also runs `prepare-migrations.mjs`, so a stale dashboard command self-heals.
3. **Domain/DNS for the separate admin app** (`admin.africart.com`) before deploying it.

### Honest limitations
- No real payment gateway is integrated; checkout is a simulation. Do not take live money.
- The admin UI is now a separate app (`admin/`); the vendor UI still lives inside
  `frontend/` and has not yet been separated.
- Rate limiting is per-instance (in-memory); a multi-instance Render plan needs a shared store.
- Live Cloudinary/email/payment verification was not performed here (no credentialed run).
