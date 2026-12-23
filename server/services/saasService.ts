import type { Express, Request, Response } from 'express';
import type { Db } from '../db/database.ts';

export interface SaasStatePayload {
  tenants: Array<Record<string, unknown>>;
  warehouses: Array<Record<string, unknown>>;
  roles: Array<Record<string, unknown>>;
  employees: Array<Record<string, unknown>>;
  inventory: Array<Record<string, unknown>>;
  tasks: Array<Record<string, unknown>>;
  audits: Array<Record<string, unknown>>;
  tickets: Array<Record<string, unknown>>;
  announcements: Array<Record<string, unknown>>;
}

function ensureSaasTable(db: Db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS saas_store (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function readSaasState(db: Db): SaasStatePayload | null {
  ensureSaasTable(db);
  const row = db
    .prepare('SELECT value FROM saas_store WHERE key = ?')
    .get('wareflow_state') as { value: string } | undefined;
  if (!row) return null;
  try {
    return JSON.parse(row.value) as SaasStatePayload;
  } catch {
    return null;
  }
}

function writeSaasState(db: Db, payload: SaasStatePayload) {
  ensureSaasTable(db);
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO saas_store (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run('wareflow_state', JSON.stringify(payload), now);
}

export function registerSaasRoutes(app: Express, db: Db) {
  ensureSaasTable(db);

  app.get('/api/saas/state', (_req: Request, res: Response) => {
    const state = readSaasState(db);
    res.json({ initialized: Boolean(state), state });
  });

  app.put('/api/saas/state', (req: Request, res: Response) => {
    const body = req.body as Partial<SaasStatePayload> | undefined;
    if (!body || !Array.isArray(body.tenants) || !Array.isArray(body.warehouses)) {
      res.status(400).json({ error: 'Invalid WareFlow SaaS state payload.' });
      return;
    }
    const payload: SaasStatePayload = {
      tenants: body.tenants,
      warehouses: body.warehouses,
      roles: Array.isArray(body.roles) ? body.roles : [],
      employees: Array.isArray(body.employees) ? body.employees : [],
      inventory: Array.isArray(body.inventory) ? body.inventory : [],
      tasks: Array.isArray(body.tasks) ? body.tasks : [],
      audits: Array.isArray(body.audits) ? body.audits : [],
      tickets: Array.isArray(body.tickets) ? body.tickets : [],
      announcements: Array.isArray(body.announcements) ? body.announcements : [],
    };
    writeSaasState(db, payload);
    res.json({ ok: true });
  });

  // Strict tenant-isolated endpoint for a single warehouse owner
  app.get('/api/saas/tenants/:tenantId', (req: Request, res: Response) => {
    const state = readSaasState(db);
    if (!state) {
      res.status(404).json({ error: 'SaaS store not initialized yet.' });
      return;
    }
    const { tenantId } = req.params;
    const tenant = state.tenants.find((t) => t.id === tenantId);
    if (!tenant) {
      res.status(404).json({ error: 'Tenant not found.' });
      return;
    }
    res.json({
      tenant,
      warehouses: state.warehouses.filter((w) => w.tenantId === tenantId),
      roles: state.roles.filter((r) => r.tenantId === tenantId),
      employees: state.employees.filter((e) => e.tenantId === tenantId),
      inventory: state.inventory.filter((i) => i.tenantId === tenantId),
      tasks: state.tasks.filter((t) => t.tenantId === tenantId),
      audits: state.audits.filter((a) => a.tenantId === tenantId),
    });
  });
}
