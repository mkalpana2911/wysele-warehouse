# Architecture & Design Tradeoffs

## Conceptual Architecture

WareFlow uses a dual-backend architecture behind a **Next.js 16 + React 19 + TypeScript** frontend:
- **Frontend & SaaS Backend (`port 3000`)**: Next.js 16 App Router UI and Next.js Route Handlers (`/api/saas/*`, `/api/payments/razorpay/*`) backed by **Prisma ORM 6.19.3 + PostgreSQL** (`prisma/schema.prisma`) as primary SaaS persistence, with **`.wareflow-db.json`** (`src/lib/saasRepository.ts`) as secondary local JSON file fallback.
- **Operational API & SSE Service (`port 8080`, proxied via `next.config.ts`)**: Express 5 (`server/app.ts`) backed by **Node.js built-in SQLite (`node:sqlite` WAL)** (`server/db/database.ts`, `./data/stockflow.db`) for operational reservation/dispatch/reconciliation workflows, Server-Sent Events (`/api/events/stream`), and Vitest acceptance testing.

```mermaid
flowchart LR
  UI["Next.js 16 + React 19 + TypeScript UI"] -->|SaaS REST + wf_session Cookie| NEXTAPI["Next.js Route Handlers (Port 3000)"]
  UI -->|Proxied Operational REST via next.config.ts| EXP["Express 5 API + RBAC (Port 8080)"]
  UI <-->|Live Updates| SSE["Express 5 SSE Broker (/api/events/stream)"]
  NEXTAPI -->|Primary SaaS Persistence| PG["Prisma ORM + PostgreSQL (schema.prisma)"]
  NEXTAPI -.->|Secondary Local Persistence Fallback| JSONDB[".wareflow-db.json (saasRepository.ts)"]
  EXP -->|BEGIN IMMEDIATE ACID| SQLITE["Node.js SQLite (node:sqlite WAL)"]
  WH["Simulated Warehouse Webhook"] -->|HMAC-SHA256| INBOX["Event Inbox & Sequence Buffer"]
  INBOX -->|In-Order Tx| SQLITE
  SQLITE -->|Pending Outbox| WORKER["Background Worker + Injectable Clock"]
  WORKER -->|Idempotent Consumer| SQLITE
  WORKER -->|Broadcast| SSE
```

## Core Relational Entities (Express Operational & Test Database — `node:sqlite`)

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

*(Note: Primary SaaS multi-tenant entities — `Tenant`, `TenantWarehouse`, `TenantRole`, `TenantEmployee`, `TenantInventory`, `TenantTask`, `TenantAuditLog`, `SupportTicket`, `SystemAnnouncement`, `CustomerAccount`, `ErpSupplier`, `TenantWorkspaceDocument`, and `SaasPlatformConfig` — are defined separately in `prisma/schema.prisma` for PostgreSQL, with `.wareflow-db.json` secondary fallback in `src/lib/saasRepository.ts`.)*

## Key Engineering Tradeoffs

1. **Primary SaaS Persistence (`Prisma + PostgreSQL` with JSON Fallback) vs. Separate Operational Engine (`Express 5 + node:sqlite`)**
   - **SaaS Layer**: Uses Next.js Route Handlers (`port 3000`) + Prisma ORM `6.19.3` + PostgreSQL for multi-tenant governance, RBAC, invitations, ERP/audit workflows, and Razorpay billing, falling back to `.wareflow-db.json` via `saasRepository.ts` when PostgreSQL is offline or unseeded.
   - **Operational/Test Service**: Uses a separate single-node Express 5 + `node:sqlite` (`WAL + BEGIN IMMEDIATE`) store for zero-dependency ACID concurrency testing (`CHECK (on_hand >= 0)`, `CHECK (reserved >= 0)`, `CHECK (reserved <= on_hand)`), deterministic clock/fault injection (`INV-01`..`INV-12`), and SSE event streaming.
2. **Database-Enforced Idempotency (`UNIQUE(customer_id, idempotency_key)`)**
   - Stores SHA-256 `request_hash` alongside the order. Identical retries return the original order (`200`), while payload mismatches return `409 Conflict` (`INV-03`).
3. **Outbox + Idempotent Consumer (`event_outbox` + `published_consumer_events`)**
   - Outbox rows are inserted in the same transaction as stock changes. If the worker crashes after DB commit before publishing (`INV-07`), the pending row is picked up on restart and deduplicated by `published_consumer_events` primary key.
4. **Sequence Gap Buffering (`event_inbox` + `warehouse_sequences`)**
   - Out-of-order signed warehouse events (`seq > last + 1`) are stored as `Waiting for Previous Event` without mutating stock, then drained atomically in sequence when the missing event arrives (`INV-06`).

## Bug Fix Reproduction: Eliminating N+1 Queries in `GET /api/orders` (Operational Service)

- **Observed Failure**: During the historical 50-client / 1,000-request load test (`npx tsx server/scripts/loadtest.ts`), `p95` latency measured **1,567.36 ms** (failing the `< 750 ms` target).
- **Root Cause**: `listOrders()` queried all orders without a `LIMIT` and executed two prepared queries (`order_items` and `reservations`) per order in a loop (`2N + 1` queries). As the table grew toward 500 orders, each `GET /api/orders` request issued ~1,000 SQLite queries.
- **Fix**: Replaced the loop with batched `WHERE order_id IN (...)` queries, added `LIMIT 50`, and added composite indexes (`idx_orders_customer_created`, `idx_order_items_order`, `idx_reservations_order`).
- **Verified Result**: Re-running `npx tsx server/scripts/loadtest.ts` dropped `p95` from **1,567.36 ms** to **256.11 ms** (`totalWallMs` dropped from `16,187.64 ms` to `2,940.62 ms`).
