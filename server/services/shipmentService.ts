import crypto from 'node:crypto';
import { type Db, withTransaction } from '../db/database.ts';
import { appClock } from '../lib/clock.ts';
import { sseBroker } from '../lib/sse.ts';
import { type AuditActor, recordAudit } from './auditService.ts';
import { DomainError } from './inventoryService.ts';

export function listShipments(db: Db, actor?: AuditActor) {
  let rows: Array<Record<string, unknown>>;
  if (actor?.role === 'Warehouse Operator' && actor.assignedWarehouseId) {
    rows = db
      .prepare(
        `SELECT s.*, w.code AS warehouse_code, w.name AS warehouse_name
         FROM shipments s
         JOIN warehouses w ON w.id = s.warehouse_id
         WHERE s.warehouse_id = ?
         ORDER BY s.created_at DESC`
      )
      .all(actor.assignedWarehouseId) as Array<Record<string, unknown>>;
  } else if (actor?.role === 'Customer') {
    rows = db
      .prepare(
        `SELECT s.*, w.code AS warehouse_code, w.name AS warehouse_name
         FROM shipments s
         JOIN warehouses w ON w.id = s.warehouse_id
         JOIN orders o ON o.id = s.order_id
         WHERE o.customer_id = ?
         ORDER BY s.created_at DESC`
      )
      .all(actor.id) as Array<Record<string, unknown>>;
  } else {
    rows = db
      .prepare(
        `SELECT s.*, w.code AS warehouse_code, w.name AS warehouse_name
         FROM shipments s
         JOIN warehouses w ON w.id = s.warehouse_id
         ORDER BY s.created_at DESC`
      )
      .all() as Array<Record<string, unknown>>;
  }

  const itemStmt = db.prepare(
    `SELECT si.*, sk.sku_code, sk.name AS product_name
     FROM shipment_items si
     JOIN skus sk ON sk.id = si.sku_id
     WHERE si.shipment_id = ?`
  );

  return rows.map((r) => ({
    ...r,
    items: itemStmt.all(String(r.id)),
  }));
}

export function createAndDispatchShipment(
  db: Db,
  params: {
    orderId: string;
    warehouseId: string;
    items: Array<{ reservationId: string; quantity: number }>;
    carrier?: string;
    actor: AuditActor;
    dispatchNow?: boolean;
  }
) {
  if (
    params.actor.role === 'Warehouse Operator' &&
    params.actor.assignedWarehouseId !== params.warehouseId
  ) {
    recordAudit(db, {
      actor: params.actor,
      action: 'Unauthorized Shipment Operation',
      module: 'Shipments',
      entityId: params.orderId,
      warehouseId: params.warehouseId,
      result: 'Denied',
      reason: 'Warehouse Operator attempted shipment on unassigned warehouse.',
    });
    throw new DomainError(
      403,
      'Warehouse Operators may only ship from their assigned warehouse.'
    );
  }

  if (params.actor.role === 'Auditor' || params.actor.role === 'Customer') {
    throw new DomainError(403, 'Insufficient permissions to create shipments.');
  }

  if (!Array.isArray(params.items) || params.items.length === 0) {
    throw new DomainError(400, 'Shipment must contain at least one item.');
  }

  const now = appClock.nowIso();

  const shipmentResult = withTransaction(db, () => {
    const order = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(params.orderId) as { id: string; status: string } | undefined;
    if (!order) {
      throw new DomainError(404, 'Order not found.');
    }
    if (order.status === 'Cancelled' || order.status === 'Rejected') {
      throw new DomainError(
        409,
        `Cannot create shipment for order in status ${order.status}.`
      );
    }

    const shipmentId = `SHP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const trackingNumber = `TRK-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    const carrier = params.carrier?.trim() || 'BlueDart Express';
    const initialStatus = params.dispatchNow ? 'In Transit' : 'Ready to Ship';

    db.prepare(
      `INSERT INTO shipments (id, order_id, warehouse_id, status, tracking_number, carrier, created_at, dispatched_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      shipmentId,
      params.orderId,
      params.warehouseId,
      initialStatus,
      trackingNumber,
      carrier,
      now,
      params.dispatchNow ? now : null
    );

    for (const line of params.items) {
      if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
        throw new DomainError(400, 'Shipment quantity must be a positive integer.');
      }

      const resRow = db
        .prepare('SELECT * FROM reservations WHERE id = ?')
        .get(line.reservationId) as
        | {
            id: string;
            order_id: string;
            warehouse_id: string;
            sku_id: string;
            quantity: number;
            shipped_qty: number;
            status: string;
            expires_at: string;
          }
        | undefined;

      if (!resRow || resRow.order_id !== params.orderId) {
        throw new DomainError(404, `Reservation ${line.reservationId} not found for order.`);
      }
      if (resRow.warehouse_id !== params.warehouseId) {
        throw new DomainError(400, 'Reservation warehouse mismatch.');
      }

      // Enforce expiry check atomically inside transaction (INV-08)
      if (resRow.expires_at <= now && (resRow.status === 'Active' || resRow.status === 'Partially Fulfilled')) {
        const remainingToRelease = resRow.quantity - resRow.shipped_qty;
        if (remainingToRelease > 0) {
          db.prepare(
            'UPDATE stock_balances SET reserved = reserved - ?, updated_at = ? WHERE warehouse_id = ? AND sku_id = ?'
          ).run(remainingToRelease, now, resRow.warehouse_id, resRow.sku_id);
          db.prepare(
            `INSERT INTO stock_movements (id, warehouse_id, sku_id, movement_type, on_hand_delta, reserved_delta, reason, actor_id, actor_role, reference_type, reference_id, created_at)
             VALUES (?, ?, ?, 'STOCK_RELEASED', 0, ?, ?, 'SYSTEM', 'System', 'RESERVATION_EXPIRY', ?, ?)`
          ).run(
            `MOV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
            resRow.warehouse_id,
            resRow.sku_id,
            -remainingToRelease,
            `Reservation ${resRow.id} expired prior to shipment`,
            resRow.id,
            now
          );
        }
        db.prepare(
          `UPDATE reservations SET status = 'Expired', updated_at = ? WHERE id = ?`
        ).run(now, resRow.id);
        throw new DomainError(409, `Reservation ${resRow.id} has expired.`);
      }

      if (resRow.status !== 'Active' && resRow.status !== 'Partially Fulfilled') {
        throw new DomainError(
          409,
          `Reservation ${resRow.id} is in status ${resRow.status} and cannot be shipped.`
        );
      }

      const remaining = resRow.quantity - resRow.shipped_qty;
      if (line.quantity > remaining) {
        throw new DomainError(
          409,
          `Requested shipment quantity (${line.quantity}) exceeds remaining reserved quantity (${remaining}).`
        );
      }

      db.prepare(
        `INSERT INTO shipment_items (id, shipment_id, reservation_id, sku_id, quantity)
         VALUES (?, ?, ?, ?, ?)`
      ).run(
        `SHI-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        shipmentId,
        resRow.id,
        resRow.sku_id,
        line.quantity
      );

      if (params.dispatchNow) {
        const nextShipped = resRow.shipped_qty + line.quantity;
        const nextResStatus =
          nextShipped >= resRow.quantity ? 'Fulfilled' : 'Partially Fulfilled';

        db.prepare(
          'UPDATE reservations SET shipped_qty = ?, status = ?, updated_at = ? WHERE id = ?'
        ).run(nextShipped, nextResStatus, now, resRow.id);

        db.prepare(
          'UPDATE stock_balances SET on_hand = on_hand - ?, reserved = reserved - ?, updated_at = ? WHERE warehouse_id = ? AND sku_id = ?'
        ).run(line.quantity, line.quantity, now, resRow.warehouse_id, resRow.sku_id);

        db.prepare(
          'UPDATE order_items SET shipped_qty = shipped_qty + ? WHERE order_id = ? AND sku_id = ?'
        ).run(line.quantity, params.orderId, resRow.sku_id);

        db.prepare(
          `INSERT INTO stock_movements (id, warehouse_id, sku_id, movement_type, on_hand_delta, reserved_delta, reason, actor_id, actor_role, reference_type, reference_id, created_at)
           VALUES (?, ?, ?, 'STOCK_SHIPPED', ?, ?, ?, ?, ?, 'SHIPMENT', ?, ?)`
        ).run(
          `MOV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          resRow.warehouse_id,
          resRow.sku_id,
          -line.quantity,
          -line.quantity,
          `Dispatched shipment ${shipmentId} for order ${params.orderId}`,
          params.actor.id,
          params.actor.role,
          shipmentId,
          now
        );
      }
    }

    if (params.dispatchNow) {
      const openRes = db
        .prepare(
          `SELECT COUNT(*) AS cnt FROM reservations WHERE order_id = ? AND status IN ('Active', 'Partially Fulfilled')`
        )
        .get(params.orderId) as { cnt: number };

      const nextOrderStatus = openRes.cnt === 0 ? 'Shipped' : 'Partially Fulfilled';
      db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(
        nextOrderStatus,
        now,
        params.orderId
      );

      db.prepare(
        `INSERT INTO event_outbox (id, event_type, aggregate_type, aggregate_id, payload_json, status, attempts, created_at)
         VALUES (?, 'SHIPMENT_DISPATCHED', 'Shipment', ?, ?, 'Pending', 0, ?)`
      ).run(
        `OUT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        shipmentId,
        JSON.stringify({ shipmentId, orderId: params.orderId, warehouseId: params.warehouseId }),
        now
      );
    }

    recordAudit(db, {
      actor: params.actor,
      action: params.dispatchNow ? 'Shipment Dispatched' : 'Shipment Created',
      module: 'Shipments',
      entityId: shipmentId,
      warehouseId: params.warehouseId,
      result: 'Success',
      details: { orderId: params.orderId, items: params.items },
    });

    return {
      id: shipmentId,
      orderId: params.orderId,
      warehouseId: params.warehouseId,
      status: initialStatus,
      trackingNumber,
      carrier,
    };
  });

  sseBroker.broadcast('shipment.updated', shipmentResult);
  return shipmentResult;
}
