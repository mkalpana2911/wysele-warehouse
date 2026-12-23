import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApiApp } from '../server/app.ts';
import { createDatabase, type Db, runMigrations } from '../server/db/database.ts';
import { resetAndSeedDatabase } from '../server/db/seed.ts';
import { appClock } from '../server/lib/clock.ts';
import { signWarehousePayload } from '../server/lib/security.ts';
import { faultInjection, runWorkerTick } from '../server/services/workerService.ts';

let db: Db;
let server: http.Server;
let baseUrl: string;

async function apiFetch(
  path: string,
  options: RequestInit & { token?: string } = {}
) {
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (options.token) {
    headers.authorization = `Bearer ${options.token}`;
  }
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

async function loginAs(email: string, password: string): Promise<string> {
  const res = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  expect(res.status).toBe(200);
  return res.body.token as string;
}

describe('StockFlow Acceptance Test Matrix (INV-01 .. INV-12)', () => {
  beforeAll(async () => {
    db = createDatabase(':memory:');
    runMigrations(db);
    const app = createApiApp(db);
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    db.close();
  });

  beforeEach(() => {
    appClock.reset();
    faultInjection.crashAfterDbCommitBeforePublish = false;
    resetAndSeedDatabase(db);
  });

  it('INV-01: Stock 10; 20 parallel orders of 1 unit -> exactly 10 succeed; available 0, reserved 10', async () => {
    const token = await loginAs('customer@stockflow.com', 'Customer@123');
    // Fixture: set prd-01 on wh-01 to 10 on_hand, 0 reserved; 0 elsewhere
    db.prepare('UPDATE stock_balances SET on_hand = 0, reserved = 0 WHERE sku_id = ?').run('prd-01');
    db.prepare('UPDATE stock_balances SET on_hand = 10, reserved = 0 WHERE warehouse_id = ? AND sku_id = ?').run('wh-01', 'prd-01');

    const results = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        apiFetch('/api/orders', {
          method: 'POST',
          token,
          headers: { 'idempotency-key': `inv01-order-${i}` },
          body: JSON.stringify({ items: [{ skuId: 'prd-01', quantity: 1 }] }),
        })
      )
    );

    const succeeded = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 409);
    expect(succeeded).toHaveLength(10);
    expect(rejected).toHaveLength(10);

    const bal = db
      .prepare('SELECT on_hand, reserved FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
      .get('wh-01', 'prd-01') as { on_hand: number; reserved: number };
    expect(bal.on_hand).toBe(10);
    expect(bal.reserved).toBe(10);
    expect(bal.on_hand - bal.reserved).toBe(0);
  });

  it('INV-02: Order A=2, B=4; stock A=5, B=3 -> reject order; both stocks unchanged', async () => {
    const token = await loginAs('customer@stockflow.com', 'Customer@123');
    db.prepare('UPDATE stock_balances SET on_hand = 0, reserved = 0 WHERE sku_id IN (?, ?)').run('prd-01', 'prd-02');
    db.prepare('UPDATE stock_balances SET on_hand = 5, reserved = 0 WHERE warehouse_id = ? AND sku_id = ?').run('wh-01', 'prd-01');
    db.prepare('UPDATE stock_balances SET on_hand = 3, reserved = 0 WHERE warehouse_id = ? AND sku_id = ?').run('wh-01', 'prd-02');

    const res = await apiFetch('/api/orders', {
      method: 'POST',
      token,
      headers: { 'idempotency-key': 'inv02-order' },
      body: JSON.stringify({
        items: [
          { skuId: 'prd-01', quantity: 2 },
          { skuId: 'prd-02', quantity: 4 },
        ],
      }),
    });

    expect(res.status).toBe(409);

    const balA = db
      .prepare('SELECT on_hand, reserved FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
      .get('wh-01', 'prd-01') as { on_hand: number; reserved: number };
    const balB = db
      .prepare('SELECT on_hand, reserved FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
      .get('wh-01', 'prd-02') as { on_hand: number; reserved: number };

    expect(balA).toEqual({ on_hand: 5, reserved: 0 });
    expect(balB).toEqual({ on_hand: 3, reserved: 0 });
  });

  it('INV-03: Repeat same order key 10 times; then change quantity -> one reservation; changed payload returns 409', async () => {
    const token = await loginAs('customer@stockflow.com', 'Customer@123');
    const payload = JSON.stringify({ items: [{ skuId: 'prd-01', quantity: 2 }] });

    const responses = await Promise.all(
      Array.from({ length: 10 }, () =>
        apiFetch('/api/orders', {
          method: 'POST',
          token,
          headers: { 'idempotency-key': 'inv03-same-key' },
          body: payload,
        })
      )
    );

    const orderIds = new Set(responses.map((r) => r.body.order.id));
    expect(orderIds.size).toBe(1);

    const resCount = db
      .prepare('SELECT COUNT(*) AS cnt FROM reservations WHERE order_id = ?')
      .get(Array.from(orderIds)[0]) as { cnt: number };
    expect(resCount.cnt).toBe(1);

    const conflictRes = await apiFetch('/api/orders', {
      method: 'POST',
      token,
      headers: { 'idempotency-key': 'inv03-same-key' },
      body: JSON.stringify({ items: [{ skuId: 'prd-01', quantity: 5 }] }),
    });
    expect(conflictRes.status).toBe(409);
  });

  it('INV-04: W1=3, W2=5; order 4 units -> allocate all 4 to W2', async () => {
    const token = await loginAs('customer@stockflow.com', 'Customer@123');
    db.prepare('UPDATE stock_balances SET on_hand = 0, reserved = 0 WHERE sku_id = ?').run('prd-01');
    db.prepare('UPDATE stock_balances SET on_hand = 3, reserved = 0 WHERE warehouse_id = ? AND sku_id = ?').run('wh-01', 'prd-01');
    db.prepare('UPDATE stock_balances SET on_hand = 5, reserved = 0 WHERE warehouse_id = ? AND sku_id = ?').run('wh-02', 'prd-01');

    const res = await apiFetch('/api/orders', {
      method: 'POST',
      token,
      headers: { 'idempotency-key': 'inv04-order' },
      body: JSON.stringify({ items: [{ skuId: 'prd-01', quantity: 4 }] }),
    });

    expect(res.status).toBe(201);
    expect(res.body.reservations).toHaveLength(1);
    expect(res.body.reservations[0].warehouseId).toBe('wh-02');
    expect(res.body.reservations[0].quantity).toBe(4);
  });

  it('INV-05: Reserve 8 of 10; ship 3; cancel remainder -> on-hand 7, reserved 0, available 7', async () => {
    const customerToken = await loginAs('customer@stockflow.com', 'Customer@123');
    const managerToken = await loginAs('manager@stockflow.com', 'Manager@123');

    db.prepare('UPDATE stock_balances SET on_hand = 0, reserved = 0 WHERE sku_id = ?').run('prd-01');
    db.prepare('UPDATE stock_balances SET on_hand = 10, reserved = 0 WHERE warehouse_id = ? AND sku_id = ?').run('wh-01', 'prd-01');

    const orderRes = await apiFetch('/api/orders', {
      method: 'POST',
      token: customerToken,
      headers: { 'idempotency-key': 'inv05-order' },
      body: JSON.stringify({ items: [{ skuId: 'prd-01', quantity: 8 }] }),
    });
    expect(orderRes.status).toBe(201);

    const orderId = orderRes.body.order.id as string;
    const reservationId = orderRes.body.reservations[0].id as string;

    const shipRes = await apiFetch('/api/shipments', {
      method: 'POST',
      token: managerToken,
      body: JSON.stringify({
        orderId,
        warehouseId: 'wh-01',
        items: [{ reservationId, quantity: 3 }],
        dispatchNow: true,
      }),
    });
    expect(shipRes.status).toBe(201);

    const cancelRes = await apiFetch(`/api/orders/${orderId}/cancel`, {
      method: 'POST',
      token: customerToken,
    });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.releasedUnits).toBe(5);

    const bal = db
      .prepare('SELECT on_hand, reserved FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
      .get('wh-01', 'prd-01') as { on_hand: number; reserved: number };
    expect(bal.on_hand).toBe(7);
    expect(bal.reserved).toBe(0);
    expect(bal.on_hand - bal.reserved).toBe(7);
  });

  it('INV-06: Receive sequence 3 before 2, then duplicate 2 -> apply 2 then 3 once each; no premature change', async () => {
    // Sequence 1 first so seq 2 and 3 follow naturally
    const evt1 = JSON.stringify({
      eventId: 'EVT-INV06-1',
      warehouseId: 'wh-01',
      eventType: 'STOCK_RECEIVED',
      sequenceNumber: 1,
      skuId: 'prd-01',
      quantity: 5,
    });
    const r1 = await apiFetch('/api/warehouse-events', {
      method: 'POST',
      headers: { 'x-warehouse-signature': signWarehousePayload(evt1) },
      body: evt1,
    });
    expect(r1.status).toBe(202);
    expect(r1.body.status).toBe('Processed');

    const beforeBal = (
      db
        .prepare('SELECT on_hand FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
        .get('wh-01', 'prd-01') as { on_hand: number }
    ).on_hand;

    // Sequence 3 arrives before 2 -> buffered
    const evt3 = JSON.stringify({
      eventId: 'EVT-INV06-3',
      warehouseId: 'wh-01',
      eventType: 'STOCK_RECEIVED',
      sequenceNumber: 3,
      skuId: 'prd-01',
      quantity: 10,
    });
    const r3 = await apiFetch('/api/warehouse-events', {
      method: 'POST',
      headers: { 'x-warehouse-signature': signWarehousePayload(evt3) },
      body: evt3,
    });
    expect(r3.status).toBe(202);
    expect(r3.body.status).toBe('Waiting for Previous Event');

    const midBal = (
      db
        .prepare('SELECT on_hand FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
        .get('wh-01', 'prd-01') as { on_hand: number }
    ).on_hand;
    expect(midBal).toBe(beforeBal); // No premature change

    // Sequence 2 arrives -> applies 2 then 3
    const evt2 = JSON.stringify({
      eventId: 'EVT-INV06-2',
      warehouseId: 'wh-01',
      eventType: 'STOCK_RECEIVED',
      sequenceNumber: 2,
      skuId: 'prd-01',
      quantity: 4,
    });
    const r2 = await apiFetch('/api/warehouse-events', {
      method: 'POST',
      headers: { 'x-warehouse-signature': signWarehousePayload(evt2) },
      body: evt2,
    });
    expect(r2.status).toBe(202);
    expect(r2.body.appliedSequences).toEqual([2, 3]);

    // Duplicate sequence 2 -> deduplicated
    const r2Dup = await apiFetch('/api/warehouse-events', {
      method: 'POST',
      headers: { 'x-warehouse-signature': signWarehousePayload(evt2) },
      body: evt2,
    });
    expect(r2Dup.status).toBe(200);
    expect(r2Dup.body.status).toBe('Duplicate');

    const afterBal = (
      db
        .prepare('SELECT on_hand FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
        .get('wh-01', 'prd-01') as { on_hand: number }
    ).on_hand;
    expect(afterBal).toBe(beforeBal + 4 + 10);
  });

  it('INV-07: Crash after DB commit before event publish -> restart publishes pending event; consumer applies once', async () => {
    const token = await loginAs('customer@stockflow.com', 'Customer@123');
    faultInjection.crashAfterDbCommitBeforePublish = true;

    const orderRes = await apiFetch('/api/orders', {
      method: 'POST',
      token,
      headers: { 'idempotency-key': 'inv07-order' },
      body: JSON.stringify({ items: [{ skuId: 'prd-01', quantity: 2 }] }),
    });
    expect(orderRes.status).toBe(201);

    // Simulated worker crash tick leaves outbox pending
    const crashedTick = runWorkerTick(db);
    expect(crashedTick.simulatedCrash).toBe(true);
    expect(crashedTick.publishedCount).toBe(0);

    // Worker recovers
    faultInjection.crashAfterDbCommitBeforePublish = false;
    const recoveredTick = runWorkerTick(db);
    expect(recoveredTick.simulatedCrash).toBe(false);
    expect(recoveredTick.publishedCount).toBeGreaterThanOrEqual(1);

    // Second tick does not re-publish
    const secondTick = runWorkerTick(db);
    expect(secondTick.publishedCount).toBe(0);

    const consumedCount = (
      db.prepare('SELECT COUNT(*) AS cnt FROM published_consumer_events').get() as {
        cnt: number;
      }
    ).cnt;
    expect(consumedCount).toBe(1);
  });

  it('INV-08: Expire reservation while shipment attempts commit -> exactly one valid outcome; no negative balance', async () => {
    const customerToken = await loginAs('customer@stockflow.com', 'Customer@123');
    const managerToken = await loginAs('manager@stockflow.com', 'Manager@123');

    const orderRes = await apiFetch('/api/orders', {
      method: 'POST',
      token: customerToken,
      headers: { 'idempotency-key': 'inv08-order' },
      body: JSON.stringify({
        items: [{ skuId: 'prd-01', quantity: 5 }],
        ttlMs: 5000,
      }),
    });
    expect(orderRes.status).toBe(201);
    const orderId = orderRes.body.order.id as string;
    const reservationId = orderRes.body.reservations[0].id as string;
    const warehouseId = orderRes.body.reservations[0].warehouseId as string;

    // Advance injectable clock past expiry
    appClock.advanceMs(10_000);

    // Run worker expiry & shipment commit in parallel
    const [tickResult, shipResult] = await Promise.all([
      Promise.resolve().then(() => runWorkerTick(db)),
      apiFetch('/api/shipments', {
        method: 'POST',
        token: managerToken,
        body: JSON.stringify({
          orderId,
          warehouseId,
          items: [{ reservationId, quantity: 5 }],
          dispatchNow: true,
        }),
      }),
    ]);

    expect(tickResult.expiredCount).toBe(1);
    expect(shipResult.status).toBe(409);

    const bal = db
      .prepare('SELECT on_hand, reserved FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
      .get(warehouseId, 'prd-01') as { on_hand: number; reserved: number };
    expect(bal.on_hand).toBeGreaterThanOrEqual(0);
    expect(bal.reserved).toBeGreaterThanOrEqual(0);
    expect(bal.on_hand - bal.reserved).toBeGreaterThanOrEqual(0);
  });

  it('INV-09: Physical count 8; ledger count 10 -> discrepancy -2; no adjustment until approval', async () => {
    const operatorToken = await loginAs('operator.hyd@stockflow.com', 'Operator@123');
    const managerToken = await loginAs('manager@stockflow.com', 'Manager@123');

    db.prepare('UPDATE stock_balances SET on_hand = 10, reserved = 0 WHERE warehouse_id = ? AND sku_id = ?').run('wh-01', 'prd-01');

    const subRes = await apiFetch('/api/reconciliations', {
      method: 'POST',
      token: operatorToken,
      body: JSON.stringify({
        warehouseId: 'wh-01',
        skuId: 'prd-01',
        physicalQty: 8,
        reason: 'Cycle count variance',
      }),
    });
    expect(subRes.status).toBe(201);
    expect(subRes.body.discrepancy).toBe(-2);

    // No stock adjustment before approval
    const beforeBal = (
      db
        .prepare('SELECT on_hand FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
        .get('wh-01', 'prd-01') as { on_hand: number }
    ).on_hand;
    expect(beforeBal).toBe(10);

    const approveRes = await apiFetch(`/api/reconciliations/${subRes.body.id}/review`, {
      method: 'POST',
      token: managerToken,
      body: JSON.stringify({ decision: 'Approved', comment: 'Verified recount' }),
    });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.newOnHand).toBe(8);
  });

  it('INV-10: Operator W1 requests W2 stock adjustment -> 403; no mutation; audit denial', async () => {
    const w1Token = await loginAs('operator.hyd@stockflow.com', 'Operator@123');

    const beforeBal = (
      db
        .prepare('SELECT on_hand FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
        .get('wh-02', 'prd-01') as { on_hand: number }
    ).on_hand;

    const adjRes = await apiFetch('/api/inventory/adjust', {
      method: 'POST',
      token: w1Token,
      body: JSON.stringify({
        warehouseId: 'wh-02',
        skuId: 'prd-01',
        delta: -5,
        reason: 'Unauthorized cross-warehouse attempt',
      }),
    });

    expect(adjRes.status).toBe(403);

    const afterBal = (
      db
        .prepare('SELECT on_hand FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
        .get('wh-02', 'prd-01') as { on_hand: number }
    ).on_hand;
    expect(afterBal).toBe(beforeBal);

    const deniedAudit = db
      .prepare("SELECT * FROM audit_entries WHERE result = 'Denied' AND warehouse_id = ?")
      .all('wh-02');
    expect(deniedAudit.length).toBeGreaterThanOrEqual(1);
  });

  it('INV-11: Invalid signature on warehouse event -> reject (401); no stock change', async () => {
    const beforeBal = (
      db
        .prepare('SELECT on_hand FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
        .get('wh-01', 'prd-01') as { on_hand: number }
    ).on_hand;

    const body = JSON.stringify({
      eventId: 'EVT-BAD-SIG',
      warehouseId: 'wh-01',
      eventType: 'STOCK_RECEIVED',
      sequenceNumber: 1,
      skuId: 'prd-01',
      quantity: 50,
    });

    const res = await apiFetch('/api/warehouse-events', {
      method: 'POST',
      headers: { 'x-warehouse-signature': 'invalid-hmac-signature' },
      body,
    });

    expect(res.status).toBe(401);

    const afterBal = (
      db
        .prepare('SELECT on_hand FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?')
        .get('wh-01', 'prd-01') as { on_hand: number }
    ).on_hand;
    expect(afterBal).toBe(beforeBal);
  });

  it('INV-12: Replay all committed stock movements -> rebuilt balances equal stored balances', async () => {
    const adminToken = await loginAs('admin@stockflow.com', 'Admin@123');
    const customerToken = await loginAs('customer@stockflow.com', 'Customer@123');

    await apiFetch('/api/orders', {
      method: 'POST',
      token: customerToken,
      headers: { 'idempotency-key': 'inv12-order' },
      body: JSON.stringify({ items: [{ skuId: 'prd-01', quantity: 3 }] }),
    });

    const replayRes = await apiFetch('/api/inventory/replay', {
      method: 'GET',
      token: adminToken,
    });

    expect(replayRes.status).toBe(200);
    expect(replayRes.body.consistent).toBe(true);
    expect(replayRes.body.mismatches).toHaveLength(0);
  });
});
