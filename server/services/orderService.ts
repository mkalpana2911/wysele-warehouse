import crypto from 'node:crypto';
import { type Db, withTransaction } from '../db/database.ts';
import { appClock } from '../lib/clock.ts';
import { sha256Hex } from '../lib/security.ts';
import { sseBroker } from '../lib/sse.ts';
import { type AuditActor, recordAudit } from './auditService.ts';
import { DomainError } from './inventoryService.ts';

export interface OrderLineInput {
  skuId: string;
  quantity: number;
}

const RESERVATION_TTL_MS = 30 * 60 * 1000;

export function listOrders(db: Db, actor?: AuditActor, limit = 50) {
  const orders = (
    actor?.role === 'Customer'
      ? db
          .prepare(
            'SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT ?'
          )
          .all(actor.id, limit)
      : db
          .prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT ?')
          .all(limit)
  ) as Array<Record<string, unknown>>;

  if (orders.length === 0) return [];

  const orderIds = orders.map((o) => String(o.id));
  const placeholders = orderIds.map(() => '?').join(',');

  const allItems = db
    .prepare(
      `SELECT oi.*, s.sku_code, s.name AS product_name
       FROM order_items oi
       JOIN skus s ON s.id = oi.sku_id
       WHERE oi.order_id IN (${placeholders})`
    )
    .all(...orderIds) as Array<Record<string, unknown>>;

  const allRes = db
    .prepare(
      `SELECT r.*, w.code AS warehouse_code, w.name AS warehouse_name, s.sku_code
       FROM reservations r
       JOIN warehouses w ON w.id = r.warehouse_id
       JOIN skus s ON s.id = r.sku_id
       WHERE r.order_id IN (${placeholders})`
    )
    .all(...orderIds) as Array<Record<string, unknown>>;

  const itemsByOrder = new Map<string, Array<Record<string, unknown>>>();
  for (const item of allItems) {
    const oid = String(item.order_id);
    const arr = itemsByOrder.get(oid) ?? [];
    arr.push(item);
    itemsByOrder.set(oid, arr);
  }

  const resByOrder = new Map<string, Array<Record<string, unknown>>>();
  for (const r of allRes) {
    const oid = String(r.order_id);
    const arr = resByOrder.get(oid) ?? [];
    arr.push(r);
    resByOrder.set(oid, arr);
  }

  return orders.map((o) => {
    const oid = String(o.id);
    return {
      ...o,
      items: itemsByOrder.get(oid) ?? [],
      reservations: resByOrder.get(oid) ?? [],
    };
  });
}

export function createOrderWithReservation(
  db: Db,
  params: {
    customerId: string;
    idempotencyKey: string;
    items: OrderLineInput[];
    actor: AuditActor;
    ttlMs?: number;
  }
) {
  if (!params.idempotencyKey || !params.idempotencyKey.trim()) {
    throw new DomainError(400, 'Idempotency-Key header or field is required.');
  }
  if (!Array.isArray(params.items) || params.items.length === 0) {
    throw new DomainError(400, 'Order must contain at least one item.');
  }

  // Normalize and merge duplicate SKU lines deterministically for hash & allocation
  const mergedMap = new Map<string, number>();
  for (const line of params.items) {
    if (!line.skuId || !Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new DomainError(
        400,
        'Each order line requires a valid skuId and positive integer quantity.'
      );
    }
    mergedMap.set(line.skuId, (mergedMap.get(line.skuId) ?? 0) + line.quantity);
  }
  const normalizedItems = Array.from(mergedMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([skuId, quantity]) => ({ skuId, quantity }));

  const requestHash = sha256Hex(JSON.stringify(normalizedItems));
  const idempotencyKey = params.idempotencyKey.trim();

  const existing = db
    .prepare(
      'SELECT * FROM orders WHERE customer_id = ? AND idempotency_key = ?'
    )
    .get(params.customerId, idempotencyKey) as
    | { id: string; request_hash: string; status: string; total_amount: number }
    | undefined;

  if (existing) {
    if (existing.request_hash !== requestHash) {
      recordAudit(db, {
        actor: params.actor,
        action: 'Idempotency Conflict',
        module: 'Orders',
        entityId: existing.id,
        result: 'Failed',
        reason: 'Idempotency key reused with a different payload.',
      });
      throw new DomainError(
        409,
        'Idempotency key already used with a different order payload.'
      );
    }

    const items = db
      .prepare('SELECT * FROM order_items WHERE order_id = ?')
      .all(existing.id);
    const reservations = db
      .prepare('SELECT * FROM reservations WHERE order_id = ?')
      .all(existing.id);

    return {
      order: existing,
      items,
      reservations,
      idempotentReplay: true,
    };
  }

  const nowDate = appClock.now();
  const now = nowDate.toISOString();
  const expiresAt = new Date(
    nowDate.getTime() + (params.ttlMs ?? RESERVATION_TTL_MS)
  ).toISOString();

  const result = withTransaction(db, () => {
    // Re-check inside transaction in case of parallel idempotent requests
    const lockedExisting = db
      .prepare(
        'SELECT * FROM orders WHERE customer_id = ? AND idempotency_key = ?'
      )
      .get(params.customerId, idempotencyKey) as
      | { id: string; request_hash: string; status: string; total_amount: number }
      | undefined;

    if (lockedExisting) {
      if (lockedExisting.request_hash !== requestHash) {
        throw new DomainError(
          409,
          'Idempotency key already used with a different order payload.'
        );
      }
      return {
        order: lockedExisting,
        items: db
          .prepare('SELECT * FROM order_items WHERE order_id = ?')
          .all(lockedExisting.id),
        reservations: db
          .prepare('SELECT * FROM reservations WHERE order_id = ?')
          .all(lockedExisting.id),
        idempotentReplay: true,
      };
    }

    const orderId = `ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    let totalAmount = 0;

    const plannedAllocations: Array<{
      skuId: string;
      warehouseId: string;
      quantity: number;
      unitPrice: number;
    }> = [];

    const skuStmt = db.prepare('SELECT id, unit_price, status FROM skus WHERE id = ?');
    const stockStmt = db.prepare(
      `SELECT sb.warehouse_id, (sb.on_hand - sb.reserved) AS available
       FROM stock_balances sb
       JOIN warehouses w ON w.id = sb.warehouse_id
       WHERE sb.sku_id = ? AND w.status = 'Active' AND (sb.on_hand - sb.reserved) > 0
       ORDER BY sb.warehouse_id ASC`
    );

    for (const line of normalizedItems) {
      const sku = skuStmt.get(line.skuId) as
        | { id: string; unit_price: number; status: string }
        | undefined;
      if (!sku || sku.status !== 'Active') {
        throw new DomainError(404, `SKU ${line.skuId} not found or inactive.`);
      }

      const candidates = stockStmt.all(line.skuId) as Array<{
        warehouse_id: string;
        available: number;
      }>;

      const totalAvailable = candidates.reduce((s, c) => s + c.available, 0);
      if (totalAvailable < line.quantity) {
        throw new DomainError(
          409,
          `Insufficient available stock for SKU ${line.skuId}: requested ${line.quantity}, available ${totalAvailable}.`
        );
      }

      // 1. Minimum shipment count: prefer a single warehouse that can fulfil the entire line (lowest warehouse_id tie-breaker)
      const singleWh = candidates.find((c) => c.available >= line.quantity);
      if (singleWh) {
        plannedAllocations.push({
          skuId: line.skuId,
          warehouseId: singleWh.warehouse_id,
          quantity: line.quantity,
          unitPrice: sku.unit_price,
        });
      } else {
        // 2. Deterministic multi-warehouse split when no single warehouse has enough
        let remaining = line.quantity;
        for (const c of candidates) {
          if (remaining <= 0) break;
          const take = Math.min(c.available, remaining);
          plannedAllocations.push({
            skuId: line.skuId,
            warehouseId: c.warehouse_id,
            quantity: take,
            unitPrice: sku.unit_price,
          });
          remaining -= take;
        }
      }

      totalAmount += sku.unit_price * line.quantity;
    }

    db.prepare(
      `INSERT INTO orders (id, customer_id, idempotency_key, request_hash, status, total_amount, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'Reserved', ?, ?, ?)`
    ).run(orderId, params.customerId, idempotencyKey, requestHash, totalAmount, now, now);

    const insertOrderItem = db.prepare(
      `INSERT INTO order_items (id, order_id, sku_id, requested_qty, reserved_qty, shipped_qty, unit_price)
       VALUES (?, ?, ?, ?, ?, 0, ?)`
    );
    for (const line of normalizedItems) {
      const sku = skuStmt.get(line.skuId) as { unit_price: number };
      insertOrderItem.run(
        `OIT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        orderId,
        line.skuId,
        line.quantity,
        line.quantity,
        sku.unit_price
      );
    }

    const updateBalance = db.prepare(
      'UPDATE stock_balances SET reserved = reserved + ?, updated_at = ? WHERE warehouse_id = ? AND sku_id = ?'
    );
    const insertRes = db.prepare(
      `INSERT INTO reservations (id, order_id, customer_id, warehouse_id, sku_id, quantity, shipped_qty, status, expires_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, 'Active', ?, ?, ?)`
    );
    const insertMov = db.prepare(
      `INSERT INTO stock_movements (id, warehouse_id, sku_id, movement_type, on_hand_delta, reserved_delta, reason, actor_id, actor_role, reference_type, reference_id, created_at)
       VALUES (?, ?, ?, 'STOCK_RESERVED', 0, ?, ?, ?, ?, 'ORDER', ?, ?)`
    );

    const createdReservations: unknown[] = [];

    for (const alloc of plannedAllocations) {
      updateBalance.run(alloc.quantity, now, alloc.warehouseId, alloc.skuId);

      const resId = `RES-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      insertRes.run(
        resId,
        orderId,
        params.customerId,
        alloc.warehouseId,
        alloc.skuId,
        alloc.quantity,
        expiresAt,
        now,
        now
      );
      createdReservations.push({
        id: resId,
        orderId,
        warehouseId: alloc.warehouseId,
        skuId: alloc.skuId,
        quantity: alloc.quantity,
        status: 'Active',
        expiresAt,
      });

      insertMov.run(
        `MOV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        alloc.warehouseId,
        alloc.skuId,
        alloc.quantity,
        `Reserved for order ${orderId}`,
        params.actor.id,
        params.actor.role,
        orderId,
        now
      );
    }

    db.prepare(
      `INSERT INTO event_outbox (id, event_type, aggregate_type, aggregate_id, payload_json, status, attempts, created_at)
       VALUES (?, 'ORDER_RESERVED', 'Order', ?, ?, 'Pending', 0, ?)`
    ).run(
      `OUT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      orderId,
      JSON.stringify({ orderId, customerId: params.customerId, allocations: plannedAllocations }),
      now
    );

    recordAudit(db, {
      actor: params.actor,
      action: 'Order Reserved',
      module: 'Orders',
      entityId: orderId,
      result: 'Success',
      details: { totalAmount, allocations: plannedAllocations },
    });

    return {
      order: {
        id: orderId,
        customer_id: params.customerId,
        idempotency_key: idempotencyKey,
        status: 'Reserved',
        total_amount: totalAmount,
      },
      items: db
        .prepare('SELECT * FROM order_items WHERE order_id = ?')
        .all(orderId),
      reservations: createdReservations,
      idempotentReplay: false,
    };
  });

  if (!result.idempotentReplay) {
    sseBroker.broadcast('order.reserved', result);
  }
  return result;
}

export function cancelOrderRemainder(
  db: Db,
  orderId: string,
  actor: AuditActor
) {
  const now = appClock.nowIso();

  const summary = withTransaction(db, () => {
    const order = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(orderId) as { id: string; customer_id: string; status: string } | undefined;

    if (!order) {
      throw new DomainError(404, 'Order not found.');
    }
    if (actor.role === 'Customer' && order.customer_id !== actor.id) {
      throw new DomainError(403, 'Customers can only cancel their own orders.');
    }
    if (order.status === 'Delivered' || order.status === 'Cancelled') {
      throw new DomainError(
        409,
        `Order in status ${order.status} cannot be cancelled.`
      );
    }

    const activeRes = db
      .prepare(
        `SELECT * FROM reservations WHERE order_id = ? AND status IN ('Active', 'Partially Fulfilled')`
      )
      .all(orderId) as Array<{
      id: string;
      warehouse_id: string;
      sku_id: string;
      quantity: number;
      shipped_qty: number;
    }>;

    let releasedTotal = 0;
    let totalShipped = 0;

    for (const r of activeRes) {
      const unshipped = r.quantity - r.shipped_qty;
      totalShipped += r.shipped_qty;
      if (unshipped > 0) {
        db.prepare(
          'UPDATE stock_balances SET reserved = reserved - ?, updated_at = ? WHERE warehouse_id = ? AND sku_id = ?'
        ).run(unshipped, now, r.warehouse_id, r.sku_id);

        db.prepare(
          `INSERT INTO stock_movements (id, warehouse_id, sku_id, movement_type, on_hand_delta, reserved_delta, reason, actor_id, actor_role, reference_type, reference_id, created_at)
           VALUES (?, ?, ?, 'STOCK_RELEASED', 0, ?, ?, ?, ?, 'ORDER_CANCEL', ?, ?)`
        ).run(
          `MOV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          r.warehouse_id,
          r.sku_id,
          -unshipped,
          `Cancelled unshipped remainder of order ${orderId}`,
          actor.id,
          actor.role,
          orderId,
          now
        );

        releasedTotal += unshipped;
      }

      db.prepare(
        `UPDATE reservations SET status = ?, updated_at = ? WHERE id = ?`
      ).run(r.shipped_qty > 0 ? 'Fulfilled' : 'Released', now, r.id);
    }

    const nextOrderStatus = totalShipped > 0 ? 'Shipped' : 'Cancelled';
    db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(
      nextOrderStatus,
      now,
      orderId
    );

    recordAudit(db, {
      actor,
      action: 'Order Cancelled',
      module: 'Orders',
      entityId: orderId,
      result: 'Success',
      details: { releasedUnits: releasedTotal, nextOrderStatus },
    });

    return { orderId, releasedUnits: releasedTotal, status: nextOrderStatus };
  });

  sseBroker.broadcast('order.cancelled', summary);
  return summary;
}
