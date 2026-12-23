# StockFlow — Distributed Inventory & Order Fulfilment System

An end-to-end distributed inventory, reservation, order allocation, shipment, reconciliation, and warehouse event-processing platform built with **React + TypeScript + Tailwind CSS + Node.js + Express + SQLite (`node:sqlite`) + SSE**.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Initialize & Seed the Database
```bash
npm run db:reset
```
This runs migrations in `server/db/migrations/001_init.sql` and seeds 3 warehouses (`WH-HYD-001`, `WH-CHE-002`, `WH-BLR-003`), 8 SKUs, initial `stock_balances` + matching `stock_movements` (`INITIAL_BALANCE`), and 7 user accounts with `scrypt`-hashed passwords.

### 3. Start Backend API & SSE Server
```bash
npm run dev:server
```
Runs Express API, SSE stream (`/api/events/stream`), and the background reservation-expiry / outbox-publisher worker on `http://localhost:4000`.

### 4. Start Frontend Development Server
```bash
npm run dev
```
Runs Vite on `http://localhost:5173` (proxying `/api/*` to `http://localhost:4000`).

### 5. Run Acceptance & Load Tests
```bash
npm test       # Runs INV-01 .. INV-12 acceptance matrix (Vitest)
npm run loadtest   # Runs 50 concurrent clients, 1,000 mixed requests
npm run build      # Production Vite build
npm run lint       # oxlint static analysis
```

## Environment Variables
- `PORT` (default `4000`) — API & SSE server port.
- `DB_PATH` (default `./data/stockflow.db`) — SQLite database file path (or `:memory:` in tests).
- `AUTH_SECRET` — HMAC-SHA256 signing key for session tokens (dev fallback used only when unset).
- `WAREHOUSE_WEBHOOK_SECRET` — HMAC-SHA256 secret for verifying `X-Warehouse-Signature` on `POST /api/warehouse-events`.

## Demo Accounts
| Role | Email | Password | Scope |
| :--- | :--- | :--- | :--- |
| Admin | `admin@stockflow.com` | `Admin@123` | Full system access |
| Fulfilment Manager | `manager@stockflow.com` | `Manager@123` | Orders, reservations, shipments, approvals |
| Warehouse Operator (HYD) | `operator.hyd@stockflow.com` | `Operator@123` | Scoped to `wh-01` (`WH-HYD-001`) |
| Warehouse Operator (CHE) | `operator.che@stockflow.com` | `Operator@123` | Scoped to `wh-02` (`WH-CHE-002`) |
| Warehouse Operator (BLR) | `operator.blr@stockflow.com` | `Operator@123` | Scoped to `wh-03` (`WH-BLR-003`) |
| Auditor | `auditor@stockflow.com` | `Auditor@123` | Read-only operational & audit access |
| Customer | `customer@stockflow.com` | `Customer@123` | Catalogue, own orders, shipment tracking |

## Documentation
- [Architecture & Entity Diagrams](docs/ARCHITECTURE.md)
- [REST & SSE API Contract](docs/API_CONTRACT.md)
- [Acceptance & Load Test Report](docs/TEST_REPORT.md)
