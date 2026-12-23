import crypto from 'node:crypto';
import { type Db, withTransaction } from '../db/database.ts';
import { appClock } from '../lib/clock.ts';
import { sseBroker } from '../lib/sse.ts';
import { type AuditActor, recordAudit } from './auditService.ts';

export class DomainError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function listInventory(db: Db, warehouseId?: string | null) {
  const sql = `
    SELECT
      sb.warehouse_id,
      w.code AS warehouse_code,
      w.name AS warehouse_name,
      sb.sku_id,
      s.sku_code,
      s.name AS product_name,
      s.category,
      s.brand,
      s.unit_price,
      s.reorder_level,
      sb.on_hand,
      sb.reserved,
      (sb.on_hand - sb.reserved) AS available,
      sb.updated_at
    FROM stock_balances sb
    JOIN warehouses w ON w.id = sb.warehouse_id
    JOIN skus s ON s.id = sb.sku_id
    ${warehouseId ? 'WHERE sb.warehouse_id = ?' : ''}
    ORDER BY sb.warehouse_id ASC, s.sku_code ASC
  `;
  return warehouseId ? db.prepare(sql).all(warehouseId) : db.prepare(sql).all();
}

export function listMovements(
  db: Db,
  warehouseId?: string | null,
  limit = 100
) {
  const sql = `
    SELECT
      m.*,
      w.code AS warehouse_code,
      s.sku_code,
      s.name AS product_name
    FROM stock_movements m
    JOIN warehouses w ON w.id = m.warehouse_id
    JOIN skus s ON s.id = m.sku_id
    ${warehouseId ? 'WHERE m.warehouse_id = ?' : ''}
    ORDER BY m.created_at DESC, m.rowid DESC
    LIMIT ?
  `;
  return warehouseId
    ? db.prepare(sql).all(warehouseId, limit)
    : db.prepare(sql).all(limit);
}

export function adjustStock(
  db: Db,
  params: {
    warehouseId: string;
    skuId: string;
    delta: number;
    reason: string;
    actor: AuditActor;
  }
) {
  if (!params.reason || !params.reason.trim()) {
    throw new DomainError(400, 'Adjustment reason is required.');
  }
  if (!Number.isInteger(params.delta) || params.delta === 0) {
    throw new DomainError(400, 'Adjustment delta must be a non-zero integer.');
  }

  if (
    params.actor.role === 'Warehouse Operator' &&
    params.actor.assignedWarehouseId !== params.warehouseId
  ) {
    recordAudit(db, {
      actor: params.actor,
      action: 'Unauthorized Stock Adjustment',
      module: 'Inventory',
      entityId: `${params.warehouseId}:${params.skuId}`,
      warehouseId: params.warehouseId,
      result: 'Denied',
      reason: `Operator ${params.actor.assignedWarehouseId} attempted adjustment on ${params.warehouseId}`,
    });
    throw new DomainError(
      403,
      'Warehouse Operators may only adjust stock in their assigned warehouse.'
    );
  }

  if (params.actor.role === 'Auditor' || params.actor.role === 'Customer') {
    recordAudit(db, {
      actor: params.actor,
      action: 'Unauthorized Stock Adjustment',
      module: 'Inventory',
      entityId: `${params.warehouseId}:${params.skuId}`,
      warehouseId: params.warehouseId,
      result: 'Denied',
      reason: `Role ${params.actor.role} cannot adjust inventory.`,
    });
    throw new DomainError(403, 'Insufficient permissions to adjust inventory.');
  }

  const now = appClock.nowIso();

  const updated = withTransaction(db, () => {
    const row = db
      .prepare(
        'SELECT on_hand, reserved FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?'
      )
      .get(params.warehouseId, params.skuId) as
      | { on_hand: number; reserved: number }
      | undefined;

    if (!row) {
      throw new DomainError(404, 'Warehouse/SKU stock balance not found.');
    }

    const nextOnHand = row.on_hand + params.delta;
    if (nextOnHand < 0 || nextOnHand < row.reserved) {
      throw new DomainError(
        409,
        `Adjustment would violate stock invariants (on_hand=${nextOnHand}, reserved=${row.reserved}).`
      );
    }

    db.prepare(
      'UPDATE stock_balances SET on_hand = ?, updated_at = ? WHERE warehouse_id = ? AND sku_id = ?'
    ).run(nextOnHand, now, params.warehouseId, params.skuId);

    const movId = `MOV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    db.prepare(
      `INSERT INTO stock_movements
        (id, warehouse_id, sku_id, movement_type, on_hand_delta, reserved_delta, reason, actor_id, actor_role, reference_type, reference_id, created_at)
       VALUES (?, ?, ?, 'STOCK_ADJUSTED', ?, 0, ?, ?, ?, 'MANUAL_ADJUSTMENT', ?, ?)`
    ).run(
      movId,
      params.warehouseId,
      params.skuId,
      params.delta,
      params.reason.trim(),
      params.actor.id,
      params.actor.role,
      movId,
      now
    );

    const outboxId = `OUT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    db.prepare(
      `INSERT INTO event_outbox (id, event_type, aggregate_type, aggregate_id, payload_json, status, attempts, created_at)
       VALUES (?, 'INVENTORY_ADJUSTED', 'StockBalance', ?, ?, 'Pending', 0, ?)`
    ).run(
      outboxId,
      `${params.warehouseId}:${params.skuId}`,
      JSON.stringify({
        warehouseId: params.warehouseId,
        skuId: params.skuId,
        delta: params.delta,
        reason: params.reason.trim(),
      }),
      now
    );

    recordAudit(db, {
      actor: params.actor,
      action: 'Stock Adjusted',
      module: 'Inventory',
      entityId: `${params.warehouseId}:${params.skuId}`,
      warehouseId: params.warehouseId,
      result: 'Success',
      reason: params.reason.trim(),
      details: {
        previousOnHand: row.on_hand,
        newOnHand: nextOnHand,
        delta: params.delta,
      },
    });

    return {
      warehouseId: params.warehouseId,
      skuId: params.skuId,
      onHand: nextOnHand,
      reserved: row.reserved,
      available: nextOnHand - row.reserved,
    };
  });

  sseBroker.broadcast('inventory.updated', updated);
  return updated;
}

export function replayStockMovements(db: Db) {
  const replayed = db
    .prepare(
      `SELECT
        warehouse_id,
        sku_id,
        SUM(on_hand_delta) AS replayed_on_hand,
        SUM(reserved_delta) AS replayed_reserved
      FROM stock_movements
      GROUP BY warehouse_id, sku_id
      ORDER BY warehouse_id ASC, sku_id ASC`
    )
    .all() as Array<{
    warehouse_id: string;
    sku_id: string;
    replayed_on_hand: number;
    replayed_reserved: number;
  }>;

  const balances = db
    .prepare(
      'SELECT warehouse_id, sku_id, on_hand, reserved FROM stock_balances ORDER BY warehouse_id ASC, sku_id ASC'
    )
    .all() as Array<{
    warehouse_id: string;
    sku_id: string;
    on_hand: number;
    reserved: number;
  }>;

  const balanceMap = new Map(
    balances.map((b) => [`${b.warehouse_id}:${b.sku_id}`, b])
  );

  const mismatches: Array<{
    warehouseId: string;
    skuId: string;
    storedOnHand: number;
    replayedOnHand: number;
    storedReserved: number;
    replayedReserved: number;
  }> = [];

  for (const r of replayed) {
    const stored = balanceMap.get(`${r.warehouse_id}:${r.sku_id}`);
    if (
      !stored ||
      stored.on_hand !== r.replayed_on_hand ||
      stored.reserved !== r.replayed_reserved
    ) {
      mismatches.push({
        warehouseId: r.warehouse_id,
        skuId: r.sku_id,
        storedOnHand: stored?.on_hand ?? -1,
        replayedOnHand: r.replayed_on_hand,
        storedReserved: stored?.reserved ?? -1,
        replayedReserved: r.replayed_reserved,
      });
    }
  }

  return {
    consistent: mismatches.length === 0 && replayed.length === balances.length,
    checkedPairs: replayed.length,
    mismatches,
  };
}
