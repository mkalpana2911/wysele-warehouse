# WareFlow – Real & Demo Data Integration Report

## 1. Architecture & Persistence Distinction

- **Production / Primary SaaS Persistence**: Configured in `prisma/schema.prisma` using **Prisma ORM 6.19.3 + PostgreSQL** (`DATABASE_URL`), serving the **Next.js 16 + React 19 + TypeScript** frontend and **Next.js Route Handlers** (`/api/saas/*`).
- **Secondary Local Persistence Fallback (Used During Historical Execution Below)**: Managed by `src/lib/saasRepository.ts` via `.wareflow-db.json` whenever PostgreSQL is unreachable or unseeded in local environments.
- **Separate Operational & Test Database**: Handled independently by the **Express 5** operational/SSE service (`port 8080`, `server/app.ts`) using **Node.js built-in SQLite (`node:sqlite` WAL)** in `./data/stockflow.db` (or `:memory:` during `npm test`).

## 2. Historical Execution Results — Existing Accounts & Tenants Reused (No New Login Accounts Created)
- **Tenants Reused (`5`)**: `TEN-001` (ABC Technologies), `TEN-002` (AB private limited), `TEN-003` (arkamai technologies), `TEN-004` (Apex private limited), `TEN-005` (kaveri logistics).
- **Warehouses Reused (`5`)**: `WH-001-894`, `WH-002-168`, `WH-003-478`, `WH-004-259`, `WH-005-722`.
- **Employee Accounts Reused (`17`)**: Including active `TEN-002` Owner (`EMP-8169`), Warehouse Manager (`EMP-8574`), Inventory Manager (`EMP-6045`), Warehouse Operator (`EMP-9958`), and Auditor (`EMP-3988`).
- **New Login Accounts Created**: `0` (strictly reused existing accounts).

## 3. Historical Idempotent Seeding Summary (`src/lib/realDataSeeder.ts` & `server/scripts/populateRealData.ts`)
- **Products Added**: `100` (`20` electronics SKUs × `5` existing tenants, including `ELEC-DELL-5540`, `ELEC-HP-840G10`, `ELEC-SAM-27UHD`, `ELEC-LOG-MXKEYS`, `ELEC-CIS-SW24`, `ELEC-HP-LJ4003`).
- **Categories Added**: `25` (`5` categories × `5` tenants).
- **Storage Bins Added**: `75` (`15` rack/bin locations × `5` tenants).
- **Suppliers Added**: `25` (`5` suppliers × `5` tenants).
- **Tasks Added**: `25` (`5` interconnected Receiving, Putaway, Picking, Packing, and Cycle Count tasks × `5` tenants, assigned to existing employees).
- **Central Stock Ledger & Dell Scenario**: Seeded `PO-2026-901` (`+100` Dell Latitude 5540) and `SO-2026-5101` (`-10` dispatched), verifying remaining physical stock `onHand = 90`.
- **Audit Sessions & Findings**: Seeded `ASES-*-01` and `FND-*-01` per tenant referencing actual Dell PO/SO ledger transactions.

## 4. Historical Execution Environment vs. Production PostgreSQL Sync
- During the historical `populateRealData.ts` run, seeding executed cleanly and idempotently without modifying or deleting existing user accounts or credentials.
- PostgreSQL at `localhost:5432` was **unreachable in that historical local execution environment**, so the run persisted records to the secondary **local JSON fallback (`.wareflow-db.json`)** rather than PostgreSQL.
- For production or PostgreSQL-backed deployments, ensure `DATABASE_URL` points to a running PostgreSQL instance and run `npm run db:generate` and `npm run db:push` before running seeding/SaaS mutations. *(Note: core Prisma models sync to PostgreSQL via `saasRepository.ts`, while extended workspace collections remain stored in `.wareflow-db.json` fallback mode until migrated to dedicated Prisma tables.)*
