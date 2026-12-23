# Acceptance & Load Test Report

## 1. Automated Acceptance Matrix (`npm test`)

Command: `npm test` (`vitest run`, `tests/acceptance.test.ts`, running the separate **Express 5 + in-memory Node.js SQLite (`node:sqlite`)** operational service with migrations + deterministic seed).
Latest Verified Result: **12 passed (12)** in `tests/acceptance.test.ts` (`Duration: 15.32s`).

| ID | Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| `INV-01` | Stock 10; 20 parallel orders of 1 unit | Exactly 10 succeed; available 0, reserved 10 | PASS |
| `INV-02` | Order A=2, B=4; stock A=5, B=3 | Order rejected (409); both stocks unchanged | PASS |
| `INV-03` | Repeat same order key 10 times; then change qty | 1 reservation; changed payload returns 409 | PASS |
| `INV-04` | W1=3, W2=5; order 4 units | All 4 allocated to W2 (`wh-02`) | PASS |
| `INV-05` | Reserve 8 of 10; ship 3; cancel remainder | On-hand 7, reserved 0, available 7 | PASS |
| `INV-06` | Receive seq 3 before 2, then duplicate 2 | Applied 2 then 3 once each; no premature change | PASS |
| `INV-07` | Crash after DB commit before event publish | Restart publishes pending event; consumer applies once | PASS |
| `INV-08` | Expire reservation while shipment attempts commit | Exactly one valid outcome; no negative balance | PASS |
| `INV-09` | Physical count 8; ledger count 10 | Discrepancy -2; no adjustment until approval | PASS |
| `INV-10` | Operator W1 requests W2 stock adjustment | 403 Forbidden; no mutation; audit denial logged | PASS |
| `INV-11` | Invalid signature on warehouse event | 401 Rejected; no stock change | PASS |
| `INV-12` | Replay all committed stock movements | Rebuilt balances equal stored balances | PASS |

Additional Quality Checks Verified:
- `npm run lint` (`oxlint src server`): exited `0` (`0` errors, `28` warnings across `360` files).
- `npx tsc --noEmit`: exited `0` (`0` errors).

## 2. Historical Load Test Benchmark (`server/scripts/loadtest.ts`)

Command: `npx tsx server/scripts/loadtest.ts` (50 concurrent clients, 1,000 mixed requests against the Express 5 operational service: 25% `GET /api/inventory`, 25% `GET /api/orders`, 50% `POST /api/orders`; not defined as a `package.json` npm script).

- **Total Requests**: `1,000`
- **Concurrency**: `50`
- **Total Wall Time**: `2,940.62 ms`
- **Successes**: `1,000`
- **Business Rejections**: `0`
- **Server Errors (5xx)**: `0`
- **Latency p50 / p95 / p99**: `129.38 ms` / **`256.11 ms`** / `299.63 ms` (Target: `p95 < 750 ms` — **PASS**)
- **Ledger Replay Consistent**: `true`
- **Negative Balance Violations**: `0`

## 3. Architecture Scope & Known Limitations
- **Dual Persistence Scope**: Primary SaaS modules (Next.js 16 + React 19 + TypeScript frontend and Next.js Route Handlers) persist to **Prisma ORM + PostgreSQL** (`prisma/schema.prisma`) with **`.wareflow-db.json`** (`src/lib/saasRepository.ts`) as secondary local JSON fallback. The **Express 5 + Node.js SQLite (`node:sqlite` WAL)** engine tested above is a separate operational/SSE & acceptance-test database.
- **Single-node Operational SQLite**: For the Express operational service (`server/db/database.ts`), `node:sqlite` serializes writes within one Node process; multi-instance scaling of the operational service would require migrating `server/db/database.ts` to PostgreSQL with `SELECT ... FOR UPDATE`.
- **Service Availability Fallback**: When the Express operational backend (`npm run dev:server`) is not running, the Next.js React client renders fallback operational state while Next.js SaaS Route Handlers (`/api/saas/*`) continue serving SaaS workflows via PostgreSQL / `.wareflow-db.json`.
