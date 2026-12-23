import crypto from 'node:crypto';
import { type Db, withTransaction } from '../db/database.ts';
import { appClock } from '../lib/clock.ts';
import { verifyWarehouseSignature } from '../lib/security.ts';
import { sseBroker } from '../lib/sse.ts';
import { type AuditActor, recordAudit } from './auditService.ts';
import { DomainError } from './inventoryService.ts';

export interface WarehouseEventInput {
  eventId: string;
  warehouseId: string;
  eventType:
    | 'STOCK_RECEIVED'
    | 'STOCK_ADJUSTED'
    | 'STOCK_DAMAGED'
    | 'STOCK_RETURNED';
  sequenceNumber: number;
  skuId: string;
  quantity: number;
}

const SYSTEM_ACTOR: AuditActor = {
  id: 'WH-INTEGRATION',
  email: 'webhook@stockflow.com',
  role: 'System',
};

function applySingleEventToStock(
  db: Db,
  evt: {
    event_id: string;
    warehouse_id: string;
    event_type: string;
    sequence_number: number;
    sku_id: string;
    quantity: number;
  },
  now: string
) {
  const delta =
    evt.event_type === 'STOCK_DAMAGED'
      ? -Math.abs(evt.quantity)
      : evt.event_type === 'STOCK_RECEIVED' || evt.event_type === 'STOCK_RETURNED'
        ? Math.abs(evt.quantity)
        : evt.quantity;

  const bal = db
    .prepare(
      'SELECT on_hand, reserved FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?'
    )
    .get(evt.warehouse_id, evt.sku_id) as
    | { on_hand: number; reserved: number }
    | undefined;

  if (!bal) {
    throw new DomainError(404, 'Stock balance pair not found for event.');
  }

  const nextOnHand = bal.on_hand + delta;
  if (nextOnHand < 0 || nextOnHand < bal.reserved) {
    throw new DomainError(
      409,
      `Warehouse event ${evt.event_id} would cause negative available/on-hand stock.`
    );
  }

  db.prepare(
    'UPDATE stock_balances SET on_hand = ?, updated_at = ? WHERE warehouse_id = ? AND sku_id = ?'
  ).run(nextOnHand, now, evt.warehouse_id, evt.sku_id);

  db.prepare(
    `INSERT INTO stock_movements (id, warehouse_id, sku_id, movement_type, on_hand_delta, reserved_delta, reason, actor_id, actor_role, reference_type, reference_id, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?, 'WH-INTEGRATION', 'System', 'WAREHOUSE_EVENT', ?, ?)`
  ).run(
    `MOV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    evt.warehouse_id,
    evt.sku_id,
    evt.event_type,
    delta,
    `Warehouse event ${evt.event_id} (seq ${evt.sequence_number})`,
    evt.event_id,
    now
  );

  db.prepare(
    'UPDATE warehouse_sequences SET last_processed_seq = ? WHERE warehouse_id = ?'
  ).run(evt.sequence_number, evt.warehouse_id);
}

export function listWarehouseEvents(db: Db, warehouseId?: string | null) {
  const sql = `
    SELECT ei.*, w.code AS warehouse_code, s.sku_code
    FROM event_inbox ei
    JOIN warehouses w ON w.id = ei.warehouse_id
    JOIN skus s ON s.id = ei.sku_id
    ${warehouseId ? 'WHERE ei.warehouse_id = ?' : ''}
    ORDER BY ei.received_at DESC, ei.sequence_number DESC
    LIMIT 100
  `;
  const events = warehouseId ? db.prepare(sql).all(warehouseId) : db.prepare(sql).all();
  const sequences = db
    .prepare(
      `SELECT ws.*, w.code AS warehouse_code
       FROM warehouse_sequences ws
       JOIN warehouses w ON w.id = ws.warehouse_id
       ORDER BY ws.warehouse_id ASC`
    )
    .all();

  return { events, sequences };
}

export function ingestWarehouseEvent(
  db: Db,
  rawBody: string,
  signature: string | undefined,
  payload: WarehouseEventInput
) {
  if (!verifyWarehouseSignature(rawBody, signature)) {
    recordAudit(db, {
      actor: SYSTEM_ACTOR,
      action: 'Invalid Event Signature',
      module: 'Event Monitoring',
      entityId: payload?.eventId || 'UNKNOWN',
      warehouseId: payload?.warehouseId ?? null,
      result: 'Denied',
      reason: 'HMAC-SHA256 signature verification failed.',
    });
    throw new DomainError(401, 'Invalid warehouse event signature.');
  }

  if (
    !payload.eventId ||
    !payload.warehouseId ||
    !payload.skuId ||
    !Number.isInteger(payload.sequenceNumber) ||
    payload.sequenceNumber <= 0
  ) {
    throw new DomainError(400, 'Invalid warehouse event payload.');
  }

  const now = appClock.nowIso();

  const outcome = withTransaction(db, () => {
    const existing = db
      .prepare('SELECT id, status FROM event_inbox WHERE event_id = ?')
      .get(payload.eventId) as { id: string; status: string } | undefined;

    if (existing) {
      recordAudit(db, {
        actor: SYSTEM_ACTOR,
        action: 'Duplicate Event Ignored',
        module: 'Event Monitoring',
        entityId: payload.eventId,
        warehouseId: payload.warehouseId,
        result: 'Success',
        reason: `Duplicate event_id ${payload.eventId} deduplicated.`,
      });
      return {
        eventId: payload.eventId,
        status: 'Duplicate',
        appliedSequences: [] as number[],
      };
    }

    const seqRow = db
      .prepare(
        'SELECT last_processed_seq FROM warehouse_sequences WHERE warehouse_id = ?'
      )
      .get(payload.warehouseId) as { last_processed_seq: number } | undefined;

    if (!seqRow) {
      throw new DomainError(404, `Warehouse ${payload.warehouseId} not found.`);
    }

    const inboxId = `INB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    if (payload.sequenceNumber <= seqRow.last_processed_seq) {
      db.prepare(
        `INSERT INTO event_inbox (id, event_id, warehouse_id, event_type, sequence_number, sku_id, quantity, payload_json, status, reason, received_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Duplicate', ?, ?)`
      ).run(
        inboxId,
        payload.eventId,
        payload.warehouseId,
        payload.eventType,
        payload.sequenceNumber,
        payload.skuId,
        payload.quantity,
        rawBody,
        `Sequence ${payload.sequenceNumber} already processed (last=${seqRow.last_processed_seq})`,
        now
      );
      return {
        eventId: payload.eventId,
        status: 'Duplicate',
        appliedSequences: [] as number[],
      };
    }

    if (payload.sequenceNumber > seqRow.last_processed_seq + 1) {
      db.prepare(
        `INSERT INTO event_inbox (id, event_id, warehouse_id, event_type, sequence_number, sku_id, quantity, payload_json, status, reason, received_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Waiting for Previous Event', ?, ?)`
      ).run(
        inboxId,
        payload.eventId,
        payload.warehouseId,
        payload.eventType,
        payload.sequenceNumber,
        payload.skuId,
        payload.quantity,
        rawBody,
        `Expected sequence ${seqRow.last_processed_seq + 1}, received ${payload.sequenceNumber}`,
        now
      );

      recordAudit(db, {
        actor: SYSTEM_ACTOR,
        action: 'Out-of-Sequence Event Buffered',
        module: 'Event Monitoring',
        entityId: payload.eventId,
        warehouseId: payload.warehouseId,
        result: 'Success',
        reason: `Buffered seq ${payload.sequenceNumber}; waiting for seq ${seqRow.last_processed_seq + 1}`,
      });

      return {
        eventId: payload.eventId,
        status: 'Waiting for Previous Event',
        appliedSequences: [] as number[],
      };
    }

    // Sequence matches expected (last_processed_seq + 1): apply it and drain contiguous buffered events
    db.prepare(
      `INSERT INTO event_inbox (id, event_id, warehouse_id, event_type, sequence_number, sku_id, quantity, payload_json, status, received_at, processed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Processed', ?, ?)`
    ).run(
      inboxId,
      payload.eventId,
      payload.warehouseId,
      payload.eventType,
      payload.sequenceNumber,
      payload.skuId,
      payload.quantity,
      rawBody,
      now,
      now
    );

    applySingleEventToStock(
      db,
      {
        event_id: payload.eventId,
        warehouse_id: payload.warehouseId,
        event_type: payload.eventType,
        sequence_number: payload.sequenceNumber,
        sku_id: payload.skuId,
        quantity: payload.quantity,
      },
      now
    );

    const appliedSequences = [payload.sequenceNumber];
    let nextSeq = payload.sequenceNumber + 1;

    while (true) {
      const buffered = db
        .prepare(
          `SELECT * FROM event_inbox
           WHERE warehouse_id = ? AND sequence_number = ? AND status = 'Waiting for Previous Event'`
        )
        .get(payload.warehouseId, nextSeq) as
        | {
            id: string;
            event_id: string;
            warehouse_id: string;
            event_type: string;
            sequence_number: number;
            sku_id: string;
            quantity: number;
          }
        | undefined;

      if (!buffered) break;

      applySingleEventToStock(db, buffered, now);
      db.prepare(
        `UPDATE event_inbox SET status = 'Processed', reason = NULL, processed_at = ? WHERE id = ?`
      ).run(now, buffered.id);
      appliedSequences.push(buffered.sequence_number);
      nextSeq += 1;
    }

    recordAudit(db, {
      actor: SYSTEM_ACTOR,
      action: 'Warehouse Event Processed',
      module: 'Event Monitoring',
      entityId: payload.eventId,
      warehouseId: payload.warehouseId,
      result: 'Success',
      details: { appliedSequences },
    });

    return {
      eventId: payload.eventId,
      status: 'Processed',
      appliedSequences,
    };
  });

  sseBroker.broadcast('warehouse.event', outcome);
  return outcome;
}
