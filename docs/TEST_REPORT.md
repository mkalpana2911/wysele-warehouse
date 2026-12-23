# Acceptance & Load Test Report

## 1. Automated Acceptance Matrix (`npm test`)

Command: `npm test` (`vitest run`, `tests/acceptance.test.ts`, in-memory SQLite with migrations + deterministic seed).
Result: **12 passed (12)** in `16.92s`.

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

## 2. Local Load Test (`npm run loadtest`)

Command: `npm run loadtest` (`tsx server/scripts/loadtest.ts`, 50 concurrent clients, 1,000 mixed requests: 25% `GET /api/inventory`, 25% `GET /api/orders`, 50% `POST /api/orders`).

- **Total Requests**: `1,000`
- **Concurrency**: `50`
- **Total Wall Time**: `2,940.62 ms`
- **Successes**: `1,000`
- **Business Rejections**: `0`
- **Server Errors (5xx)**: `0`
- **Latency p50 / p95 / p99**: `129.38 ms` / **`256.11 ms`** / `299.63 ms` (Target: `p95 < 750 ms` — **PASS**)
- **Ledger Replay Consistent**: `true`
- **Negative Balance Violations**: `0`

## 3. Known Limitations
- **Single-node SQLite**: `node:sqlite` serializes writes within one Node process; multi-instance horizontal scaling would require migrating `server/db/database.ts` to PostgreSQL with `SELECT ... FOR UPDATE`.
- **Frontend Offline Fallback**: If the backend server (`npm run dev:server`) is not running, the React UI falls back to local mock state so static previews remain usable; full ACID concurrency and server-side RBAC require `npm run dev:server`.
