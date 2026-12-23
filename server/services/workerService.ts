import crypto from 'node:crypto';
import { type Db, withTransaction } from '../db/database.ts';
import { appClock } from '../lib/clock.ts';
import { sseBroker } from '../lib/sse.ts';
import { recordAudit } from './auditService.ts';

export interface FaultInjectionConfig {
  crashAfterDbCommitBeforePublish: boolean;
}

export const faultInjection: FaultInjectionConfig = {
  crashAfterDbCommitBeforePublish: false,
};

export function runWorkerTick(db: Db) {
  const now = appClock.nowIso();

  // 1. Expire overdue reservations atomically using injectable clock (INV-08)
  const expiredIds = withTransaction(db, () => {
    const overdue = db
      .prepare(
        `SELECT * FROM reservations
         WHERE status IN ('Active', 'Partially Fulfilled') AND expires_at <= ?`
      )
      .all(now) as Array<{
      id: string;
      order_id: string;
      warehouse_id: string;
      sku_id: string;
      quantity: number;
      shipped_qty: number;
    }>;

    const processed: string[] = [];

    for (const r of overdue) {
      const remaining = r.quantity - r.shipped_qty;
      if (remaining > 0) {
        db.prepare(
          'UPDATE stock_balances SET reserved = reserved - ?, updated_at = ? WHERE warehouse_id = ? AND sku_id = ?'
        ).run(remaining, now, r.warehouse_id, r.sku_id);

        db.prepare(
          `INSERT INTO stock_movements (id, warehouse_id, sku_id, movement_type, on_hand_delta, reserved_delta, reason, actor_id, actor_role, reference_type, reference_id, created_at)
           VALUES (?, ?, ?, 'STOCK_RELEASED', 0, ?, ?, 'WORKER', 'System', 'RESERVATION_EXPIRY', ?, ?)`
        ).run(
          `MOV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          r.warehouse_id,
          r.sku_id,
          -remaining,
          `Expired reservation ${r.id}`,
          r.id,
          now
        );
      }

      db.prepare(
        `UPDATE reservations SET status = 'Expired', updated_at = ? WHERE id = ?`
      ).run(now, r.id);

      db.prepare(
        `INSERT INTO event_outbox (id, event_type, aggregate_type, aggregate_id, payload_json, status, attempts, created_at)
         VALUES (?, 'RESERVATION_EXPIRED', 'Reservation', ?, ?, 'Pending', 0, ?)`
      ).run(
        `OUT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        r.id,
        JSON.stringify({ reservationId: r.id, orderId: r.order_id, released: remaining }),
        now
      );

      recordAudit(db, {
        actor: { id: 'WORKER', email: 'worker@stockflow.com', role: 'System' },
        action: 'Reservation Expired',
        module: 'Reservations',
        entityId: r.id,
        warehouseId: r.warehouse_id,
        result: 'Success',
        details: { releasedUnits: remaining },
      });

      processed.push(r.id);
    }

    return processed;
  });

  if (expiredIds.length > 0) {
    sseBroker.broadcast('reservations.expired', { expiredIds });
  }

  // 2. Publish pending outbox events (with fault-injection support for INV-07)
  if (faultInjection.crashAfterDbCommitBeforePublish) {
    return {
      expiredCount: expiredIds.length,
      publishedCount: 0,
      simulatedCrash: true,
    };
  }

  const publishedIds = withTransaction(db, () => {
    const pending = db
      .prepare(
        `SELECT * FROM event_outbox
         WHERE status = 'Pending'
         ORDER BY created_at ASC
         LIMIT 50`
      )
      .all() as Array<{ id: string; event_type: string; payload_json: string }>;

    const published: string[] = [];

    for (const evt of pending) {
      // Idempotent consumer guard via PRIMARY KEY on published_consumer_events (INV-07)
      const alreadyConsumed = db
        .prepare(
          'SELECT outbox_event_id FROM published_consumer_events WHERE outbox_event_id = ?'
        )
        .get(evt.id);

      if (!alreadyConsumed) {
        db.prepare(
          'INSERT INTO published_consumer_events (outbox_event_id, consumed_at) VALUES (?, ?)'
        ).run(evt.id, now);
      }

      db.prepare(
        `UPDATE event_outbox
         SET status = 'Published', attempts = attempts + 1, published_at = ?
         WHERE id = ?`
      ).run(now, evt.id);

      published.push(evt.id);
    }

    return published;
  });

  if (publishedIds.length > 0) {
    sseBroker.broadcast('outbox.published', { publishedIds });
  }

  return {
    expiredCount: expiredIds.length,
    publishedCount: publishedIds.length,
    simulatedCrash: false,
  };
}
