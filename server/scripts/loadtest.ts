import http from 'node:http';
import { createApiApp } from '../app.ts';
import { createDatabase, runMigrations } from '../db/database.ts';
import { resetAndSeedDatabase } from '../db/seed.ts';
import { replayStockMovements } from '../services/inventoryService.ts';

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(
    sorted.length - 1,
    Math.ceil((p / 100) * sorted.length) - 1
  );
  return sorted[idx];
}

async function main() {
  const db = createDatabase(':memory:');
  runMigrations(db);
  resetAndSeedDatabase(db);
  const app = createApiApp(db);

  const server = await new Promise<http.Server>((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const addr = server.address();
  if (!addr || typeof addr !== 'object') throw new Error('Failed to bind port');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: 'customer@stockflow.com',
      password: 'Customer@123',
    }),
  });
  const { token } = (await loginRes.json()) as { token: string };

  const TOTAL_REQUESTS = 1000;
  const CONCURRENCY = 50;
  const latencies: number[] = [];
  let nextIdx = 0;
  let serverErrors = 0;
  let businessRejections = 0;
  let successes = 0;

  const skus = ['prd-01', 'prd-02', 'prd-03', 'prd-04', 'prd-05', 'prd-06'];

  async function worker() {
    while (true) {
      const i = nextIdx++;
      if (i >= TOTAL_REQUESTS) break;

      const start = performance.now();
      let res: globalThis.Response;
      if (i % 4 === 0) {
        res = await fetch(`${baseUrl}/api/inventory`, {
          headers: { authorization: `Bearer ${token}` },
        });
      } else if (i % 4 === 1) {
        res = await fetch(`${baseUrl}/api/orders`, {
          headers: { authorization: `Bearer ${token}` },
        });
      } else {
        const skuId = skus[i % skus.length];
        res = await fetch(`${baseUrl}/api/orders`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${token}`,
            'idempotency-key': `load-${i}`,
          },
          body: JSON.stringify({ items: [{ skuId, quantity: 1 }] }),
        });
      }
      const elapsed = performance.now() - start;
      latencies.push(elapsed);

      if (res.status >= 500) {
        serverErrors += 1;
      } else if (res.status === 409 || res.status === 400) {
        businessRejections += 1;
      } else {
        successes += 1;
      }
    }
  }

  const wallStart = performance.now();
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  const totalWallMs = performance.now() - wallStart;

  latencies.sort((a, b) => a - b);
  const p50 = percentile(latencies, 50);
  const p95 = percentile(latencies, 95);
  const p99 = percentile(latencies, 99);
  const replay = replayStockMovements(db);

  const negativeBalances = db
    .prepare(
      'SELECT COUNT(*) AS cnt FROM stock_balances WHERE on_hand < 0 OR reserved < 0 OR reserved > on_hand'
    )
    .get() as { cnt: number };

  console.log(
    JSON.stringify(
      {
        totalRequests: TOTAL_REQUESTS,
        concurrency: CONCURRENCY,
        totalWallMs: Number(totalWallMs.toFixed(2)),
        successes,
        businessRejections,
        serverErrors,
        latencyMs: {
          p50: Number(p50.toFixed(2)),
          p95: Number(p95.toFixed(2)),
          p99: Number(p99.toFixed(2)),
        },
        p95Under750ms: p95 < 750,
        replayConsistent: replay.consistent,
        negativeBalanceViolations: negativeBalances.cnt,
      },
      null,
      2
    )
  );

  await new Promise<void>((resolve) => server.close(() => resolve()));
  db.close();

  if (serverErrors > 0 || !replay.consistent || negativeBalances.cnt > 0 || p95 >= 750) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
