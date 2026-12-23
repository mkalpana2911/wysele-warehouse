# Architecture & Design Tradeoffs

## Conceptual Architecture

```mermaid
flowchart LR
  UI["React + Vite Web UI"] -->|REST + Bearer Token| API["Express API + RBAC"]
  UI <-->|Live Updates| SSE["SSE Broker (/api/events/stream)"]
  API -->|BEGIN IMMEDIATE ACID| DB["SQLite (node:sqlite WAL)"]
  WH["Simulated Warehouse Webhook"] -->|HMAC-SHA256| INBOX["Event Inbox & Sequence Buffer"]
  INBOX -->|In-Order Tx| DB
  DB -->|Pending Outbox| WORKER["Background Worker + Injectable Clock"]
  WORKER -->|Idempotent Consumer| DB
  WORKER -->|Broadcast| SSE
```

## Core Relational Entities

```mermaid
erDiagram
  WAREHOUSES ||--o{ STOCK_BALANCES : holds
  SKUS ||--o{ STOCK_BALANCES : tracked_in
  WAREHOUSES ||--o{ STOCK_MOVEMENTS : records
  SKUS ||--o{ STOCK_MOVEMENTS : records
  ORDERS ||--o{ ORDER_ITEMS : contains
  ORDERS ||--o{ RESERVATIONS : locks
  RESERVATIONS ||--o{ SHIPMENT_ITEMS : fulfilled_by
  SHIPMENTS ||--o{ SHIPMENT_ITEMS : contains
  WAREHOUSES ||--o{ EVENT_INBOX : receives
  WAREHOUSES ||--o{ RECONCILIATIONS : audited_by
```

## Key Engineering Tradeoffs

1. **Modular Monolith with SQLite (`node:sqlite`, WAL + `BEGIN IMMEDIATE`)**
   - **Tradeoff**: Single-node SQLite serializes write transactions via `BEGIN IMMEDIATE` instead of distributed two-phase commit across microservices.
   - **Benefit**: Zero external database dependencies, strict ACID guarantees (`CHECK (on_hand >= 0)`, `CHECK (reserved >= 0)`, `CHECK (reserved <= on_hand)`), deterministic concurrency behavior (`INV-01`, `INV-08`), and sub-300ms p95 latency under 50 concurrent clients.
2. **Database-Enforced Idempotency (`UNIQUE(customer_id, idempotency_key)`)**
   - Stores SHA-256 `request_hash` alongside the order. Identical retries return the original order (`200`), while payload mismatches return `409 Conflict` (`INV-03`).
3. **Outbox + Idempotent Consumer (`event_outbox` + `published_consumer_events`)**
   - Outbox rows are inserted in the same transaction as stock changes. If the worker crashes after DB commit before publishing (`INV-07`), the pending row is picked up on restart and deduplicated by `published_consumer_events` primary key.
4. **Sequence Gap Buffering (`event_inbox` + `warehouse_sequences`)**
   - Out-of-order signed warehouse events (`seq > last + 1`) are stored as `Waiting for Previous Event` without mutating stock, then drained atomically in sequence when the missing event arrives (`INV-06`).

## Bug Fix Reproduction: Eliminating N+1 Queries in `GET /api/orders`

- **Observed Failure**: During the first 50-client / 1,000-request load test, `p95` latency measured **1,567.36 ms** (failing the `< 750 ms` target).
- **Root Cause**: `listOrders()` queried all orders without a `LIMIT` and executed two prepared queries (`order_items` and `reservations`) per order in a loop (`2N + 1` queries). As the table grew toward 500 orders, each `GET /api/orders` request issued ~1,000 SQLite queries.
- **Fix**: Replaced the loop with batched `WHERE order_id IN (...)` queries, added `LIMIT 50`, and added composite indexes (`idx_orders_customer_created`, `idx_order_items_order`, `idx_reservations_order`).
- **Verified Result**: Re-running `npm run loadtest` dropped `p95` from **1,567.36 ms** to **256.11 ms** (`totalWallMs` dropped from `16,187.64 ms` to `2,940.62 ms`).
