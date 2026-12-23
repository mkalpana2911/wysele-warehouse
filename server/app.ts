import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { Db } from './db/database.ts';
import { resetAndSeedDatabase } from './db/seed.ts';
import { appClock } from './lib/clock.ts';
import {
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './lib/security.ts';
import { sseBroker } from './lib/sse.ts';
import { type AuditActor, listAuditEntries, recordAudit } from './services/auditService.ts';
import {
  DomainError,
  adjustStock,
  listInventory,
  listMovements,
  replayStockMovements,
} from './services/inventoryService.ts';
import {
  cancelOrderRemainder,
  createOrderWithReservation,
  listOrders,
} from './services/orderService.ts';
import {
  listReconciliations,
  reviewReconciliation,
  submitReconciliation,
} from './services/reconciliationService.ts';
import {
  createAndDispatchShipment,
  listShipments,
} from './services/shipmentService.ts';
import {
  ingestWarehouseEvent,
  listWarehouseEvents,
} from './services/warehouseEventService.ts';
import { faultInjection, runWorkerTick } from './services/workerService.ts';

interface AuthenticatedRequest extends Request {
  actor?: AuditActor;
  rawBody?: string;
}

export function createApiApp(db: Db) {
  const app = express();
  app.use(cors());
  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        (req as AuthenticatedRequest).rawBody = buf.toString('utf8');
      },
    })
  );

  const requireAuth = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    const authHeader = req.header('authorization');
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : undefined;
    if (!token) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const payload = verifySessionToken(token);
    if (!payload) {
      res.status(401).json({ error: 'Invalid or expired session token.' });
      return;
    }

    req.actor = {
      id: payload.userId,
      email: payload.email,
      role: payload.role,
      assignedWarehouseId: payload.assignedWarehouseId,
    };
    next();
  };

  const requireRoles = (...roles: string[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      if (!req.actor) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      if (!roles.includes(req.actor.role)) {
        recordAudit(db, {
          actor: req.actor,
          action: 'Unauthorized Route Access',
          module: 'Security',
          entityId: req.path,
          result: 'Denied',
          reason: `Role ${req.actor.role} denied access to ${req.method} ${req.path}`,
        });
        res.status(403).json({ error: 'Forbidden for your role.' });
        return;
      }
      next();
    };
  };

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      clock: appClock.nowIso(),
      sseClients: sseBroker.clientCount(),
      faultInjection,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = db
      .prepare('SELECT * FROM users WHERE lower(email) = ?')
      .get(normalizedEmail) as
      | {
          id: string;
          name: string;
          email: string;
          password_hash: string;
          role: string;
          assigned_warehouse_id: string | null;
          all_warehouses: number;
          status: string;
        }
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      recordAudit(db, {
        actor: { id: 'ANON', email: normalizedEmail, role: 'Anonymous' },
        action: 'Failed Login',
        module: 'Authentication',
        entityId: normalizedEmail,
        result: 'Failed',
        reason: 'Invalid credentials',
      });
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (user.status !== 'Active') {
      recordAudit(db, {
        actor: { id: user.id, email: user.email, role: user.role },
        action: 'Blocked Login',
        module: 'Authentication',
        entityId: user.id,
        result: 'Denied',
        reason: `Account status is ${user.status}`,
      });
      res.status(403).json({ error: `Account is ${user.status}.` });
      return;
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      assignedWarehouseId: user.assigned_warehouse_id,
    });

    db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(
      appClock.nowIso(),
      user.id
    );

    recordAudit(db, {
      actor: {
        id: user.id,
        email: user.email,
        role: user.role,
        assignedWarehouseId: user.assigned_warehouse_id,
      },
      action: 'Login',
      module: 'Authentication',
      entityId: user.id,
      warehouseId: user.assigned_warehouse_id,
      result: 'Success',
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        assignedWarehouseId: user.assigned_warehouse_id,
        allWarehouses: user.all_warehouses === 1,
      },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.actor });
  });

  app.get('/api/events/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(
      `event: connected\ndata: ${JSON.stringify({ timestamp: appClock.nowIso() })}\n\n`
    );
    sseBroker.addClient(res);

    const keepAlive = setInterval(() => {
      try {
        res.write(': heartbeat\n\n');
      } catch {
        clearInterval(keepAlive);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(keepAlive);
    });
  });

  app.get('/api/warehouses', requireAuth, (req: AuthenticatedRequest, res) => {
    const actor = req.actor!;
    if (actor.role === 'Customer') {
      res.status(403).json({ error: 'Customers cannot access internal warehouses.' });
      return;
    }
    const rows =
      actor.role === 'Warehouse Operator' && actor.assignedWarehouseId
        ? db
            .prepare('SELECT * FROM warehouses WHERE id = ?')
            .all(actor.assignedWarehouseId)
        : db.prepare('SELECT * FROM warehouses ORDER BY id ASC').all();
    res.json({ warehouses: rows });
  });

  app.get('/api/skus', requireAuth, (_req, res) => {
    const rows = db.prepare('SELECT * FROM skus ORDER BY sku_code ASC').all();
    res.json({ skus: rows });
  });

  app.get('/api/inventory', requireAuth, (req: AuthenticatedRequest, res) => {
    const actor = req.actor!;
    const requestedWh =
      typeof req.query.warehouseId === 'string' ? req.query.warehouseId : null;
    const scopedWh =
      actor.role === 'Warehouse Operator' ? actor.assignedWarehouseId : requestedWh;
    res.json({ inventory: listInventory(db, scopedWh) });
  });

  app.get('/api/inventory/movements', requireAuth, (req: AuthenticatedRequest, res) => {
    const actor = req.actor!;
    if (actor.role === 'Customer') {
      res.status(403).json({ error: 'Customers cannot access internal stock ledger.' });
      return;
    }
    const scopedWh =
      actor.role === 'Warehouse Operator' ? actor.assignedWarehouseId : null;
    res.json({ movements: listMovements(db, scopedWh) });
  });

  app.post('/api/inventory/adjust', requireAuth, (req: AuthenticatedRequest, res) => {
    const { warehouseId, skuId, delta, reason } = req.body as {
      warehouseId: string;
      skuId: string;
      delta: number;
      reason: string;
    };
    const updated = adjustStock(db, {
      warehouseId,
      skuId,
      delta,
      reason,
      actor: req.actor!,
    });
    res.json(updated);
  });

  app.get(
    '/api/inventory/replay',
    requireAuth,
    requireRoles('Admin', 'Auditor', 'Fulfilment Manager'),
    (_req, res) => {
      res.json(replayStockMovements(db));
    }
  );

  app.get('/api/orders', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ orders: listOrders(db, req.actor!) });
  });

  app.post('/api/orders', requireAuth, (req: AuthenticatedRequest, res) => {
    const idempotencyKey =
      req.header('idempotency-key') || (req.body?.idempotencyKey as string) || '';
    const customerId =
      req.actor!.role === 'Customer'
        ? req.actor!.id
        : (req.body?.customerId as string) || req.actor!.id;
    const ttlMs =
      typeof req.body?.ttlMs === 'number' ? req.body.ttlMs : undefined;

    const result = createOrderWithReservation(db, {
      customerId,
      idempotencyKey,
      items: req.body?.items ?? [],
      actor: req.actor!,
      ttlMs,
    });

    res.status(result.idempotentReplay ? 200 : 201).json(result);
  });

  app.post(
    '/api/orders/:id/cancel',
    requireAuth,
    (req: AuthenticatedRequest, res) => {
      const orderId = String(req.params.id);
      const result = cancelOrderRemainder(db, orderId, req.actor!);
      res.json(result);
    }
  );

  app.get('/api/reservations', requireAuth, (req: AuthenticatedRequest, res) => {
    const actor = req.actor!;
    let rows: unknown[];
    if (actor.role === 'Warehouse Operator' && actor.assignedWarehouseId) {
      rows = db
        .prepare(
          `SELECT r.*, w.code AS warehouse_code, s.sku_code, s.name AS product_name
           FROM reservations r
           JOIN warehouses w ON w.id = r.warehouse_id
           JOIN skus s ON s.id = r.sku_id
           WHERE r.warehouse_id = ?
           ORDER BY r.created_at DESC`
        )
        .all(actor.assignedWarehouseId);
    } else if (actor.role === 'Customer') {
      rows = db
        .prepare(
          `SELECT r.*, w.code AS warehouse_code, s.sku_code, s.name AS product_name
           FROM reservations r
           JOIN warehouses w ON w.id = r.warehouse_id
           JOIN skus s ON s.id = r.sku_id
           WHERE r.customer_id = ?
           ORDER BY r.created_at DESC`
        )
        .all(actor.id);
    } else {
      rows = db
        .prepare(
          `SELECT r.*, w.code AS warehouse_code, s.sku_code, s.name AS product_name
           FROM reservations r
           JOIN warehouses w ON w.id = r.warehouse_id
           JOIN skus s ON s.id = r.sku_id
           ORDER BY r.created_at DESC`
        )
        .all();
    }
    res.json({ reservations: rows });
  });

  app.get('/api/shipments', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ shipments: listShipments(db, req.actor!) });
  });

  app.post('/api/shipments', requireAuth, (req: AuthenticatedRequest, res) => {
    const { orderId, warehouseId, items, carrier, dispatchNow } = req.body as {
      orderId: string;
      warehouseId: string;
      items: Array<{ reservationId: string; quantity: number }>;
      carrier?: string;
      dispatchNow?: boolean;
    };
    const shipment = createAndDispatchShipment(db, {
      orderId,
      warehouseId,
      items,
      carrier,
      dispatchNow: dispatchNow ?? true,
      actor: req.actor!,
    });
    res.status(201).json({ shipment });
  });

  app.get(
    '/api/warehouse-events',
    requireAuth,
    requireRoles('Admin', 'Fulfilment Manager', 'Warehouse Operator', 'Auditor'),
    (req: AuthenticatedRequest, res) => {
      const scopedWh =
        req.actor!.role === 'Warehouse Operator'
          ? req.actor!.assignedWarehouseId
          : null;
      res.json(listWarehouseEvents(db, scopedWh));
    }
  );

  app.post('/api/warehouse-events', (req: AuthenticatedRequest, res) => {
    const signature = req.header('x-warehouse-signature');
    const rawBody = req.rawBody ?? JSON.stringify(req.body ?? {});
    const result = ingestWarehouseEvent(db, rawBody, signature, req.body);
    res.status(result.status === 'Duplicate' ? 200 : 202).json(result);
  });

  app.get(
    '/api/reconciliations',
    requireAuth,
    requireRoles('Admin', 'Fulfilment Manager', 'Warehouse Operator', 'Auditor'),
    (req: AuthenticatedRequest, res) => {
      const scopedWh =
        req.actor!.role === 'Warehouse Operator'
          ? req.actor!.assignedWarehouseId
          : null;
      res.json({ reconciliations: listReconciliations(db, scopedWh) });
    }
  );

  app.post('/api/reconciliations', requireAuth, (req: AuthenticatedRequest, res) => {
    const { warehouseId, skuId, physicalQty, reason } = req.body as {
      warehouseId: string;
      skuId: string;
      physicalQty: number;
      reason: string;
    };
    const rec = submitReconciliation(db, {
      warehouseId,
      skuId,
      physicalQty,
      reason,
      actor: req.actor!,
    });
    res.status(201).json(rec);
  });

  app.post(
    '/api/reconciliations/:id/review',
    requireAuth,
    (req: AuthenticatedRequest, res) => {
      const recId = String(req.params.id);
      const { decision, comment } = req.body as {
        decision: 'Approved' | 'Rejected';
        comment?: string;
      };
      const result = reviewReconciliation(db, {
        id: recId,
        decision,
        comment,
        actor: req.actor!,
      });
      res.json(result);
    }
  );

  app.get(
    '/api/audit-entries',
    requireAuth,
    requireRoles('Admin', 'Auditor', 'Fulfilment Manager', 'Warehouse Operator'),
    (req: AuthenticatedRequest, res) => {
      const scopedWh =
        req.actor!.role === 'Warehouse Operator'
          ? req.actor!.assignedWarehouseId
          : null;
      res.json({ auditEntries: listAuditEntries(db, scopedWh) });
    }
  );

  app.get(
    '/api/outbox',
    requireAuth,
    requireRoles('Admin', 'Fulfilment Manager', 'Auditor'),
    (_req, res) => {
      const rows = db
        .prepare('SELECT * FROM event_outbox ORDER BY created_at DESC LIMIT 100')
        .all();
      res.json({ outbox: rows });
    }
  );

  // Admin engineering / testing controls
  app.post(
    '/api/admin/clock/advance',
    requireAuth,
    requireRoles('Admin'),
    (req, res) => {
      const ms = Number(req.body?.ms ?? 0);
      appClock.advanceMs(ms);
      res.json({ clock: appClock.nowIso(), offsetMs: appClock.getOffsetMs() });
    }
  );

  app.post(
    '/api/admin/clock/reset',
    requireAuth,
    requireRoles('Admin'),
    (_req, res) => {
      appClock.reset();
      res.json({ clock: appClock.nowIso(), offsetMs: appClock.getOffsetMs() });
    }
  );

  app.post(
    '/api/admin/fault-injection',
    requireAuth,
    requireRoles('Admin'),
    (req, res) => {
      faultInjection.crashAfterDbCommitBeforePublish = Boolean(
        req.body?.crashAfterDbCommitBeforePublish
      );
      res.json({ faultInjection });
    }
  );

  app.post(
    '/api/admin/worker/tick',
    requireAuth,
    requireRoles('Admin'),
    (_req, res) => {
      const result = runWorkerTick(db);
      res.json(result);
    }
  );

  app.post(
    '/api/admin/reset',
    requireAuth,
    requireRoles('Admin'),
    (_req, res) => {
      appClock.reset();
      faultInjection.crashAfterDbCommitBeforePublish = false;
      resetAndSeedDatabase(db);
      sseBroker.broadcast('system.reset', { timestamp: appClock.nowIso() });
      res.json({ ok: true, clock: appClock.nowIso() });
    }
  );

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof DomainError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    const message =
      err instanceof Error ? err.message : 'Unexpected server error.';
    res.status(500).json({ error: message });
  });

  return app;
}
