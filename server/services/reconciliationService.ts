import crypto from 'node:crypto';
import { type Db, withTransaction } from '../db/database.ts';
import { appClock } from '../lib/clock.ts';
import { sseBroker } from '../lib/sse.ts';
import { type AuditActor, recordAudit } from './auditService.ts';
import { DomainError } from './inventoryService.ts';

export function listReconciliations(db: Db, warehouseId?: string | null) {
  const sql = `
    SELECT r.*, w.code AS warehouse_code, w.name AS warehouse_name, s.sku_code, s.name AS product_name
    FROM reconciliations r
    JOIN warehouses w ON w.id = r.warehouse_id
    JOIN skus s ON s.id = r.sku_id
    ${warehouseId ? 'WHERE r.warehouse_id = ?' : ''}
    ORDER BY r.created_at DESC
  `;
  return warehouseId ? db.prepare(sql).all(warehouseId) : db.prepare(sql).all();
}

export function submitReconciliation(
  db: Db,
  params: {
    warehouseId: string;
    skuId: string;
    physicalQty: number;
    reason: string;
    actor: AuditActor;
  }
) {
  if (!Number.isInteger(params.physicalQty) || params.physicalQty < 0) {
    throw new DomainError(400, 'Physical quantity must be a non-negative integer.');
  }
  if (!params.reason || !params.reason.trim()) {
    throw new DomainError(400, 'Reconciliation reason is required.');
  }

  if (
    params.actor.role === 'Warehouse Operator' &&
    params.actor.assignedWarehouseId !== params.warehouseId
  ) {
    recordAudit(db, {
      actor: params.actor,
      action: 'Unauthorized Reconciliation Submit',
      module: 'Reconciliation',
      entityId: `${params.warehouseId}:${params.skuId}`,
      warehouseId: params.warehouseId,
      result: 'Denied',
      reason: 'Operator attempted reconciliation for unassigned warehouse.',
    });
    throw new DomainError(
      403,
      'Warehouse Operators may only submit reconciliations for their assigned warehouse.'
    );
  }

  if (params.actor.role === 'Auditor' || params.actor.role === 'Customer') {
    throw new DomainError(403, 'Insufficient permissions to submit reconciliation.');
  }

  const now = appClock.nowIso();

  const rec = withTransaction(db, () => {
    const bal = db
      .prepare(
        'SELECT on_hand FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?'
      )
      .get(params.warehouseId, params.skuId) as { on_hand: number } | undefined;

    if (!bal) {
      throw new DomainError(404, 'Warehouse/SKU stock balance not found.');
    }

    const discrepancy = params.physicalQty - bal.on_hand;
    const id = `REC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    // Never mutate stock_balances on submission (INV-09)
    db.prepare(
      `INSERT INTO reconciliations
        (id, warehouse_id, sku_id, system_qty, physical_qty, discrepancy, status, reason, submitted_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'Submitted', ?, ?, ?)`
    ).run(
      id,
      params.warehouseId,
      params.skuId,
      bal.on_hand,
      params.physicalQty,
      discrepancy,
      params.reason.trim(),
      params.actor.email,
      now
    );

    recordAudit(db, {
      actor: params.actor,
      action: 'Reconciliation Submitted',
      module: 'Reconciliation',
      entityId: id,
      warehouseId: params.warehouseId,
      result: 'Success',
      reason: params.reason.trim(),
      details: {
        systemQty: bal.on_hand,
        physicalQty: params.physicalQty,
        discrepancy,
      },
    });

    return {
      id,
      warehouseId: params.warehouseId,
      skuId: params.skuId,
      systemQty: bal.on_hand,
      physicalQty: params.physicalQty,
      discrepancy,
      status: 'Submitted',
    };
  });

  sseBroker.broadcast('reconciliation.submitted', rec);
  return rec;
}

export function reviewReconciliation(
  db: Db,
  params: {
    id: string;
    decision: 'Approved' | 'Rejected';
    comment?: string;
    actor: AuditActor;
  }
) {
  if (
    params.actor.role !== 'Admin' &&
    params.actor.role !== 'Fulfilment Manager'
  ) {
    recordAudit(db, {
      actor: params.actor,
      action: 'Unauthorized Reconciliation Review',
      module: 'Reconciliation',
      entityId: params.id,
      result: 'Denied',
      reason: `Role ${params.actor.role} cannot approve/reject reconciliations.`,
    });
    throw new DomainError(
      403,
      'Only Fulfilment Managers or Admins may approve or reject reconciliations.'
    );
  }

  const now = appClock.nowIso();

  const updated = withTransaction(db, () => {
    const rec = db
      .prepare('SELECT * FROM reconciliations WHERE id = ?')
      .get(params.id) as
      | {
          id: string;
          warehouse_id: string;
          sku_id: string;
          system_qty: number;
          physical_qty: number;
          discrepancy: number;
          status: string;
          reason: string;
        }
      | undefined;

    if (!rec) {
      throw new DomainError(404, 'Reconciliation record not found.');
    }
    if (rec.status !== 'Submitted') {
      throw new DomainError(
        409,
        `Reconciliation ${rec.id} is already in status ${rec.status}.`
      );
    }

    if (params.decision === 'Rejected') {
      db.prepare(
        `UPDATE reconciliations
         SET status = 'Rejected', reviewed_by = ?, review_comment = ?, reviewed_at = ?
         WHERE id = ?`
      ).run(params.actor.email, params.comment ?? 'Rejected by reviewer', now, rec.id);

      recordAudit(db, {
        actor: params.actor,
        action: 'Reconciliation Rejected',
        module: 'Reconciliation',
        entityId: rec.id,
        warehouseId: rec.warehouse_id,
        result: 'Success',
        reason: params.comment ?? 'Rejected by reviewer',
      });

      return { id: rec.id, status: 'Rejected', discrepancy: rec.discrepancy };
    }

    const bal = db
      .prepare(
        'SELECT on_hand, reserved FROM stock_balances WHERE warehouse_id = ? AND sku_id = ?'
      )
      .get(rec.warehouse_id, rec.sku_id) as { on_hand: number; reserved: number };

    const nextOnHand = bal.on_hand + rec.discrepancy;
    if (nextOnHand < 0 || nextOnHand < bal.reserved) {
      throw new DomainError(
        409,
        `Approval would violate stock invariants (on_hand=${nextOnHand}, reserved=${bal.reserved}).`
      );
    }

    if (rec.discrepancy !== 0) {
      db.prepare(
        'UPDATE stock_balances SET on_hand = ?, updated_at = ? WHERE warehouse_id = ? AND sku_id = ?'
      ).run(nextOnHand, now, rec.warehouse_id, rec.sku_id);

      db.prepare(
        `INSERT INTO stock_movements (id, warehouse_id, sku_id, movement_type, on_hand_delta, reserved_delta, reason, actor_id, actor_role, reference_type, reference_id, created_at)
         VALUES (?, ?, ?, 'RECONCILIATION_ADJUSTMENT', ?, 0, ?, ?, ?, 'RECONCILIATION', ?, ?)`
      ).run(
        `MOV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        rec.warehouse_id,
        rec.sku_id,
        rec.discrepancy,
        params.comment ?? rec.reason,
        params.actor.id,
        params.actor.role,
        rec.id,
        now
      );
    }

    db.prepare(
      `UPDATE reconciliations
       SET status = 'Adjusted', reviewed_by = ?, review_comment = ?, reviewed_at = ?
       WHERE id = ?`
    ).run(params.actor.email, params.comment ?? 'Approved and adjusted', now, rec.id);

    recordAudit(db, {
      actor: params.actor,
      action: 'Reconciliation Approved & Adjusted',
      module: 'Reconciliation',
      entityId: rec.id,
      warehouseId: rec.warehouse_id,
      result: 'Success',
      reason: params.comment ?? rec.reason,
      details: {
        previousOnHand: bal.on_hand,
        newOnHand: nextOnHand,
        discrepancy: rec.discrepancy,
      },
    });

    return {
      id: rec.id,
      status: 'Adjusted',
      discrepancy: rec.discrepancy,
      newOnHand: nextOnHand,
    };
  });

  sseBroker.broadcast('reconciliation.reviewed', updated);
  return updated;
}
