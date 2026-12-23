# WareFlow REST & SSE API Contract

WareFlow exposes two coordinated backend API layers consumed by the **Next.js 16 + React 19 + TypeScript** frontend (`port 3000`):
1. **SaaS Platform APIs (`Next.js 16 Route Handlers`, `port 3000`)** — Handles authentication, tenant onboarding, RBAC, employees, workspace operations, ERP modules, operator/auditor workflows, SMTP notifications, and Razorpay payments. Persists to **Prisma ORM + PostgreSQL** (`prisma/schema.prisma`) with **`.wareflow-db.json`** (`src/lib/saasRepository.ts`) as secondary local persistence fallback.
2. **Operational & SSE Service (`Express 5`, `port 8080`, proxied via `next.config.ts`)** — Handles real-time inventory reservations, shipments, warehouse webhook events, reconciliations, outbox delivery, and Server-Sent Events using **Node.js SQLite (`node:sqlite` WAL)** as a separate operational/test database.

---

## Part 1: SaaS & Payment Route Handlers (`Next.js 16`, `port 3000`)

Protected `/api/saas/*` endpoints authenticate via the `wf_session` `httpOnly` JWT cookie (or `Authorization: Bearer <token>`).

- **Auth & Profile (`src/app/api/saas/auth/*`)**:
  - `POST /api/saas/auth/login` — Email/password login (`scrypt`), enforces tenant approval/signature/status checks, sets `wf_session`.
  - `POST /api/saas/auth/logout` — Clears session cookie.
  - `GET / PATCH /api/saas/auth/profile` — Reads or updates authenticated profile.
  - `POST /api/saas/auth/change-password` — Validates current password and stores new `scrypt` hash.
  - `POST /api/saas/auth/register-customer` — Disabled (`403`; public customer self-registration removed).
- **Tenants & Governance (`src/app/api/saas/tenants/*`)**:
  - `GET / POST /api/saas/tenants` — Authenticated tenant listing or company onboarding registration + confirmation/admin emails.
  - `PATCH /api/saas/tenants/[tenantId]` — Super Admin actions (`approve`, `status`, `plan`, `markPaid`, `sendAgreement`, `signAgreement`, `requestMissingDetails`, `resendOwnerActivation`, `editProfile`).
- **Bootstrap, Workspace, Operator, Auditor & ERP (`src/app/api/saas/*`)**:
  - `GET /api/saas/bootstrap`, `GET / POST /api/saas/workspace`, `GET / POST /api/saas/operator`, `GET / PUT /api/saas/owner-erp`
  - `POST / PATCH /api/saas/employees`, `GET / POST /api/saas/employees/activate`
  - `POST /api/saas/warehouses`, `POST / PATCH /api/saas/roles`, `POST / PATCH /api/saas/inventory`, `POST / PATCH /api/saas/tasks`, `GET / POST / PATCH /api/saas/suppliers`, `POST / PUT /api/saas/support`, `GET / POST / PATCH /api/saas/gate-passes`, `GET / PUT /api/saas/admin/config`
  - `GET / POST /api/saas/auditor/evidence`, `GET / DELETE /api/saas/auditor/evidence/[id]`
- **Razorpay Payments (`src/app/api/payments/razorpay/*`)**:
  - `POST /api/payments/razorpay/order`, `POST /api/payments/razorpay/verify`, `GET / POST /api/payments/razorpay/webhook`

---

## Part 2: Operational & SSE API (`Express 5`, `port 8080`, proxied via `/api/*`)

All protected endpoints below require `Authorization: Bearer <token>` obtained from `POST /api/auth/login` (`server/app.ts`).

### Authentication
- `POST /api/auth/login` — Body: `{ email, password }`. Returns `{ token, user }`. Rejects invalid credentials (`401`) or inactive/suspended accounts (`403`).
- `GET /api/auth/me` — Returns authenticated actor claims (`userId`, `email`, `role`, `assignedWarehouseId`).

### Live Telemetry
- `GET /api/health` — Returns `{ status, clock, sseClients, faultInjection }`.
- `GET /api/events/stream` — Server-Sent Events stream (`connected`, `order.reserved`, `order.cancelled`, `shipment.updated`, `inventory.updated`, `warehouse.event`, `outbox.published`, `reservations.expired`).

### Inventory & Ledger
- `GET /api/inventory?warehouseId=...` — Returns `on_hand`, `reserved`, `available = on_hand - reserved`. Scoped to assigned warehouse for `Warehouse Operator`.
- `POST /api/inventory/adjust` — Body: `{ warehouseId, skuId, delta, reason }`. Requires reason; enforces operator warehouse scope (`403` + audit denial on cross-warehouse attempt).
- `GET /api/inventory/movements` — Returns immutable `stock_movements` ledger.
- `GET /api/inventory/replay` — (`Admin`, `Auditor`, `Fulfilment Manager`) Replays `SUM(on_hand_delta)` / `SUM(reserved_delta)` and verifies equality with `stock_balances`.

### Orders & Reservations
- `GET /api/orders` — Returns orders with `items` and `reservations` (scoped to customer for `Customer`).
- `POST /api/orders` — Header: `Idempotency-Key`. Body: `{ items: [{ skuId, quantity }], ttlMs? }`.
  - Allocates via minimum shipment count + lowest `warehouse_id` tie-breaker.
  - `201 Created` on new reservation; `200 OK` (`idempotentReplay: true`) on identical retry; `409 Conflict` on insufficient stock or idempotency payload mismatch.
- `POST /api/orders/:id/cancel` — Releases unshipped reserved units without altering `on_hand`.
- `GET /api/reservations` — Lists active/expired reservations scoped by actor role.

### Shipments
- `GET /api/shipments` — Lists shipments scoped by role.
- `POST /api/shipments` — Body: `{ orderId, warehouseId, items: [{ reservationId, quantity }], carrier?, dispatchNow? }`. Checks reservation expiry atomically against injectable clock (`409` if expired).

### Warehouse Integration Events
- `GET /api/warehouse-events` — Lists `event_inbox` and `warehouse_sequences`.
- `POST /api/warehouse-events` — Header: `X-Warehouse-Signature` (HMAC-SHA256 hex digest of raw JSON body). Body: `{ eventId, warehouseId, eventType, sequenceNumber, skuId, quantity }`.
  - `401` on invalid signature; `200` on duplicate `eventId`; `202` (`Processed` or `Waiting for Previous Event`).

### Reconciliation
- `GET /api/reconciliations` — Lists physical count discrepancies.
- `POST /api/reconciliations` — Body: `{ warehouseId, skuId, physicalQty, reason }`. Records discrepancy without mutating stock.
- `POST /api/reconciliations/:id/review` — (`Admin`, `Fulfilment Manager`) Body: `{ decision: 'Approved' | 'Rejected', comment? }`.

### Audit & Admin Controls
- `GET /api/audit-entries` — Structured audit log (sensitive fields redacted).
- `GET /api/outbox` — (`Admin`, `Fulfilment Manager`, `Auditor`) Lists transactional event outbox rows.
- `POST /api/admin/clock/advance` — (`Admin`) Body: `{ ms }`.
- `POST /api/admin/clock/reset` — (`Admin`) Resets injectable clock.
- `POST /api/admin/fault-injection` — (`Admin`) Body: `{ crashAfterDbCommitBeforePublish }`.
- `POST /api/admin/worker/tick` — (`Admin`) Triggers reservation expiry + outbox publish.
- `POST /api/admin/reset` — (`Admin`) Resets and re-seeds database fixtures.
