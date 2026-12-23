import crypto from 'node:crypto';
import type { Db } from '../db/database.ts';
import { appClock } from '../lib/clock.ts';
import { redactSensitive } from '../lib/security.ts';

export interface AuditActor {
  id: string;
  email: string;
  role: string;
  assignedWarehouseId?: string | null;
}

export function recordAudit(
  db: Db,
  params: {
    actor: AuditActor;
    action: string;
    module: string;
    entityId: string;
    warehouseId?: string | null;
    result: 'Success' | 'Denied' | 'Failed';
    reason?: string;
    details?: unknown;
  }
): string {
  const id = `AUD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const redacted = params.details ? redactSensitive(params.details) : null;

  db.prepare(
    `INSERT INTO audit_entries
      (id, actor_id, actor_email, actor_role, action, module, entity_id, warehouse_id, result, reason, details_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    params.actor.id,
    params.actor.email,
    params.actor.role,
    params.action,
    params.module,
    params.entityId,
    params.warehouseId ?? null,
    params.result,
    params.reason ?? null,
    redacted ? JSON.stringify(redacted) : null,
    appClock.nowIso()
  );

  return id;
}

export function listAuditEntries(
  db: Db,
  warehouseId?: string | null,
  limit = 100
): unknown[] {
  if (warehouseId) {
    return db
      .prepare(
        'SELECT * FROM audit_entries WHERE warehouse_id = ? OR warehouse_id IS NULL ORDER BY created_at DESC LIMIT ?'
      )
      .all(warehouseId, limit);
  }
  return db
    .prepare('SELECT * FROM audit_entries ORDER BY created_at DESC LIMIT ?')
    .all(limit);
}
