# REST & SSE API Contract

All protected endpoints require `Authorization: Bearer <token>` obtained from `POST /api/auth/login`.

## Authentication
- `POST /api/auth/login` — Body: `{ email, password }`. Returns `{ token, user }`. Rejects invalid credentials (`401`) or inactive/suspended accounts (`403`).
- `GET /api/auth/me` — Returns authenticated actor claims (`userId`, `email`, `role`, `assignedWarehouseId`).

## Live Telemetry
- `GET /api/health` — Returns `{ status, clock, sseClients, faultInjection }`.
- `GET /api/events/stream` — Server-Sent Events stream (`connected`, `order.reserved`, `order.cancelled`, `shipment.updated`, `inventory.updated`, `warehouse.event`, `outbox.published`, `reservations.expired`).

## Inventory & Ledger
- `GET /api/inventory?warehouseId=...` — Returns `on_hand`, `reserved`, `available = on_hand - reserved`. Scoped to assigned warehouse for `Warehouse Operator`.
- `POST /api/inventory/adjust` — Body: `{ warehouseId, skuId, delta, reason }`. Requires reason; enforces operator warehouse scope (`403` + audit denial on cross-warehouse attempt).
- `GET /api/inventory/movements` — Returns immutable `stock_movements` ledger.
- `GET /api/inventory/replay` — (`Admin`, `Auditor`, `Fulfilment Manager`) Replays `SUM(on_hand_delta)` / `SUM(reserved_delta)` and verifies equality with `stock_balances`.

## Orders & Reservations
- `GET /api/orders` — Returns orders with `items` and `reservations` (scoped to customer for `Customer`).
- `POST /api/orders` — Header: `Idempotency-Key`. Body: `{ items: [{ skuId, quantity }], ttlMs? }`.
  - Allocates via minimum shipment count + lowest `warehouse_id` tie-breaker.
  - `201 Created` on new reservation; `200 OK` (`idempotentReplay: true`) on identical retry; `409 Conflict` on insufficient stock or idempotency payload mismatch.
- `POST /api/orders/:id/cancel` — Releases unshipped reserved units without altering `on_hand`.

## Shipments
- `GET /api/shipments` — Lists shipments scoped by role.
- `POST /api/shipments` — Body: `{ orderId, warehouseId, items: [{ reservationId, quantity }], carrier?, dispatchNow? }`. Checks reservation expiry atomically against injectable clock (`409` if expired).

## Warehouse Integration Events
- `GET /api/warehouse-events` — Lists `event_inbox` and `warehouse_sequences`.
- `POST /api/warehouse-events` — Header: `X-Warehouse-Signature` (HMAC-SHA256 hex digest of raw JSON body). Body: `{ eventId, warehouseId, eventType, sequenceNumber, skuId, quantity }`.
  - `401` on invalid signature; `200` on duplicate `eventId`; `202` (`Processed` or `Waiting for Previous Event`).

## Reconciliation
- `GET /api/reconciliations` — Lists physical count discrepancies.
- `POST /api/reconciliations` — Body: `{ warehouseId, skuId, physicalQty, reason }`. Records discrepancy without mutating stock.
- `POST /api/reconciliations/:id/review` — (`Admin`, `Fulfilment Manager`) Body: `{ decision: 'Approved' | 'Rejected', comment? }`.

## Audit & Admin Controls
- `GET /api/audit-entries` — Structured audit log (sensitive fields redacted).
- `POST /api/admin/clock/advance` — (`Admin`) Body: `{ ms }`.
- `POST /api/admin/clock/reset` — (`Admin`) Resets injectable clock.
- `POST /api/admin/fault-injection` — (`Admin`) Body: `{ crashAfterDbCommitBeforePublish }`.
- `POST /api/admin/worker/tick` — (`Admin`) Triggers reservation expiry + outbox publish.
- `POST /api/admin/reset` — (`Admin`) Resets and re-seeds database fixtures.
