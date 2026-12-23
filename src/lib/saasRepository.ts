import fs from 'node:fs';
import path from 'node:path';
import { prisma } from './prisma';
import type { ErpSupplier } from '../types/erpModules';
import type {
  InventoryTransactionRecord,
  OperatorAttendanceRecord,
  OperatorBinLocation,
  OperatorInboundDelivery,
  OperatorNotification,
  OperatorOutboundOrder,
  OperatorShiftSchedule,
  OperatorStockCount,
  OperatorStockTransfer,
} from '../types/operator';
import type { VehicleGatePass } from '../components/super-admin/gatePassData';
import type {
  CustomerAccount,
  SaasAnnouncement,
  SaasSupportTicket,
  TenantAccount,
  TenantAuditEvidenceRecord,
  TenantAuditFindingRecord,
  TenantAuditRecord,
  TenantAuditReportRecord,
  TenantAuditSessionRecord,
  TenantCategoryRecord,
  TenantCorrectiveActionRecord,
  TenantDiscrepancyRecord,
  TenantEmployee,
  TenantInventoryItem,
  TenantProductRecord,
  TenantRoleDefinition,
  TenantTask,
  TenantWarehouse,
} from '../types/saas';

export interface SaasDatabaseState {
  tenants: TenantAccount[];
  warehouses: TenantWarehouse[];
  roles: TenantRoleDefinition[];
  employees: TenantEmployee[];
  inventory: TenantInventoryItem[];
  tasks: TenantTask[];
  audits: TenantAuditRecord[];
  tickets: SaasSupportTicket[];
  announcements: SaasAnnouncement[];
  customers?: CustomerAccount[];
  suppliers?: ErpSupplier[];
  gatePasses?: VehicleGatePass[];
  operatorInboundDeliveries?: OperatorInboundDelivery[];
  operatorOutboundOrders?: OperatorOutboundOrder[];
  operatorBins?: OperatorBinLocation[];
  operatorStockCounts?: OperatorStockCount[];
  operatorTransfers?: OperatorStockTransfer[];
  operatorShifts?: OperatorShiftSchedule[];
  operatorAttendance?: OperatorAttendanceRecord[];
  inventoryTransactions?: InventoryTransactionRecord[];
  operatorNotifications?: OperatorNotification[];
  categories?: TenantCategoryRecord[];
  products?: TenantProductRecord[];
  auditSessions?: TenantAuditSessionRecord[];
  auditDiscrepancies?: TenantDiscrepancyRecord[];
  auditFindings?: TenantAuditFindingRecord[];
  auditEvidence?: TenantAuditEvidenceRecord[];
  auditCorrectiveActions?: TenantCorrectiveActionRecord[];
  auditReports?: TenantAuditReportRecord[];
  adminConfig?: {
    plans: unknown[];
    payments: unknown[];
    roles: unknown[];
    settings: unknown;
  };
  ownerErp?: Record<string, Record<string, unknown>>;
  inventoryExtra?: Record<string, Record<string, unknown>>;
  auditorExtra?: Record<string, Record<string, unknown>>;
  managerExtra?: Record<string, Record<string, unknown>>;
  customerOrders?: Array<{
    id: string;
    customerId: string;
    customerEmail: string;
    tenantId: string;
    warehouseId: string;
    items: Array<{ sku: string; productName: string; qty: number; unitPrice: number }>;
    totalAmount: number;
    subtotal?: number;
    taxAmount?: number;
    shippingCost?: number;
    invoiceNumber?: string;
    status: string;
    statusHistory?: Array<{ status: string; timestamp: string; note?: string }>;
    createdAt: string;
  }>;
  customerPortalState?: Record<
    string,
    {
      cart?: Array<{ productId: string; sku: string; tenantId: string; warehouseId: string; quantity: number }>;
      wishlistIds?: string[];
      addresses?: unknown[];
      returns?: unknown[];
      complaints?: unknown[];
      feedback?: unknown[];
      prefs?: unknown;
      profile?: { companyName?: string; phone?: string; city?: string };
      notifications?: unknown[];
    }
  >;
}

const FALLBACK_FILE = path.join(process.cwd(), '.wareflow-db.json');
const globalRepoState = globalThis as unknown as {
  __wareflowPgRetryAfterMs?: number;
};

function getSeedState(): SaasDatabaseState {
  return {
    tenants: [],
    warehouses: [],
    roles: [],
    employees: [],
    inventory: [],
    tasks: [],
    audits: [],
    tickets: [],
    announcements: [],
    customers: [],
    suppliers: [],
    gatePasses: [],
    operatorInboundDeliveries: [],
    operatorOutboundOrders: [],
    operatorBins: [],
    operatorStockCounts: [],
    operatorTransfers: [],
    operatorShifts: [],
    operatorAttendance: [],
    inventoryTransactions: [],
    operatorNotifications: [],
    categories: [],
    products: [],
    auditSessions: [],
    auditDiscrepancies: [],
    auditFindings: [],
    auditEvidence: [],
    auditCorrectiveActions: [],
    auditReports: [],
  };
}

/**
 * Always read the latest persisted state from disk so separate Next.js route
 * bundles (login, bootstrap, approvals) never observe stale in-memory data.
 */
function readFallback(): SaasDatabaseState {
  if (!fs.existsSync(FALLBACK_FILE)) {
    const seed = getSeedState();
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  return JSON.parse(
    fs.readFileSync(FALLBACK_FILE, 'utf8')
  ) as SaasDatabaseState;
}

function writeFallback(state: SaasDatabaseState): void {
  fs.writeFileSync(FALLBACK_FILE, JSON.stringify(state, null, 2), 'utf8');
}

async function tryPostgresState(): Promise<SaasDatabaseState | null> {
  if (Date.now() < (globalRepoState.__wareflowPgRetryAfterMs ?? 0)) {
    return null;
  }
  try {
    const count = await prisma.tenant.count();
    if (count === 0) {
      return null;
    }
    const [
      tenants,
      warehouses,
      roles,
      employees,
      inventory,
      tasks,
      audits,
      tickets,
      announcements,
    ] = await Promise.all([
      prisma.tenant.findMany(),
      prisma.tenantWarehouse.findMany(),
      prisma.tenantRole.findMany(),
      prisma.tenantEmployee.findMany(),
      prisma.tenantInventory.findMany(),
      prisma.tenantTask.findMany(),
      prisma.tenantAuditLog.findMany(),
      prisma.supportTicket.findMany(),
      prisma.systemAnnouncement.findMany(),
    ]);
    return {
      tenants: tenants as TenantAccount[],
      warehouses: warehouses as TenantWarehouse[],
      roles: roles as unknown as TenantRoleDefinition[],
      employees: employees as unknown as TenantEmployee[],
      inventory: inventory as TenantInventoryItem[],
      tasks: tasks as TenantTask[],
      audits: audits as TenantAuditRecord[],
      tickets: tickets as SaasSupportTicket[],
      announcements: announcements as SaasAnnouncement[],
    };
  } catch {
    globalRepoState.__wareflowPgRetryAfterMs = Date.now() + 60_000;
    return null;
  }
}

function hydrateMissingMetadata(raw: SaasDatabaseState): SaasDatabaseState {
  return {
    ...raw,
    customers: raw.customers ?? [],
    suppliers: raw.suppliers ?? [],
    gatePasses: raw.gatePasses ?? [],
    operatorInboundDeliveries: raw.operatorInboundDeliveries ?? [],
    operatorOutboundOrders: raw.operatorOutboundOrders ?? [],
    operatorBins: raw.operatorBins ?? [],
    operatorStockCounts: raw.operatorStockCounts ?? [],
    operatorTransfers: raw.operatorTransfers ?? [],
    operatorShifts: raw.operatorShifts ?? [],
    operatorAttendance: raw.operatorAttendance ?? [],
    inventoryTransactions: raw.inventoryTransactions ?? [],
    operatorNotifications: raw.operatorNotifications ?? [],
    categories: raw.categories ?? [],
    products: raw.products ?? [],
    auditSessions: raw.auditSessions ?? [],
    auditDiscrepancies: raw.auditDiscrepancies ?? [],
    auditFindings: raw.auditFindings ?? [],
    auditEvidence: raw.auditEvidence ?? [],
    auditCorrectiveActions: raw.auditCorrectiveActions ?? [],
    auditReports: raw.auditReports ?? [],
    adminConfig: raw.adminConfig,
    ownerErp: raw.ownerErp ?? {},
    inventoryExtra: raw.inventoryExtra ?? {},
    auditorExtra: raw.auditorExtra ?? {},
    managerExtra: raw.managerExtra ?? {},
    customerOrders: raw.customerOrders ?? [],
    customerPortalState: raw.customerPortalState ?? {},
  };
}

export async function loadSaasState(tenantId?: string | null): Promise<{
  source: 'postgresql' | 'local-store';
  data: SaasDatabaseState;
}> {
  const pgData = await tryPostgresState();
  const source = pgData ? 'postgresql' : 'local-store';
  const raw = hydrateMissingMetadata(pgData ?? readFallback());

  if (!tenantId) {
    return { source, data: raw };
  }

  return {
    source,
    data: {
      tenants: raw.tenants.filter((t) => t.id === tenantId),
      warehouses: raw.warehouses.filter((w) => w.tenantId === tenantId),
      roles: raw.roles.filter((r) => r.tenantId === tenantId),
      employees: raw.employees.filter((e) => e.tenantId === tenantId),
      inventory: raw.inventory.filter((i) => i.tenantId === tenantId),
      tasks: raw.tasks.filter((t) => t.tenantId === tenantId),
      audits: raw.audits.filter((a) => a.tenantId === tenantId),
      tickets: raw.tickets.filter((tk) => tk.tenantId === tenantId),
      announcements: raw.announcements,
      suppliers: (raw.suppliers ?? []).filter(
        (s) => !s.tenantId || s.tenantId === tenantId
      ),
      gatePasses: (raw.gatePasses ?? []).filter((g) => g.tenantId === tenantId),
      operatorInboundDeliveries: (raw.operatorInboundDeliveries ?? []).filter(
        (d) => d.tenantId === tenantId
      ),
      operatorOutboundOrders: (raw.operatorOutboundOrders ?? []).filter(
        (o) => o.tenantId === tenantId
      ),
      operatorBins: (raw.operatorBins ?? []).filter(
        (b) => b.tenantId === tenantId
      ),
      operatorStockCounts: (raw.operatorStockCounts ?? []).filter(
        (c) => c.tenantId === tenantId
      ),
      operatorTransfers: (raw.operatorTransfers ?? []).filter(
        (tr) => tr.tenantId === tenantId
      ),
      operatorShifts: (raw.operatorShifts ?? []).filter(
        (s) => s.tenantId === tenantId
      ),
      operatorAttendance: (raw.operatorAttendance ?? []).filter(
        (a) => a.tenantId === tenantId
      ),
      inventoryTransactions: (raw.inventoryTransactions ?? []).filter(
        (tx) => tx.tenantId === tenantId
      ),
      operatorNotifications: (raw.operatorNotifications ?? []).filter(
        (n) => n.tenantId === tenantId
      ),
      categories: (raw.categories ?? []).filter(
        (c) => c.tenantId === tenantId
      ),
      products: (raw.products ?? []).filter((p) => p.tenantId === tenantId),
      auditSessions: (raw.auditSessions ?? []).filter(
        (s) => s.tenantId === tenantId
      ),
      auditDiscrepancies: (raw.auditDiscrepancies ?? []).filter(
        (d) => d.tenantId === tenantId
      ),
      auditFindings: (raw.auditFindings ?? []).filter(
        (f) => f.tenantId === tenantId
      ),
      auditEvidence: (raw.auditEvidence ?? []).filter(
        (e) => e.tenantId === tenantId
      ),
      auditCorrectiveActions: (raw.auditCorrectiveActions ?? []).filter(
        (c) => c.tenantId === tenantId
      ),
      auditReports: (raw.auditReports ?? []).filter(
        (r) => r.tenantId === tenantId
      ),
    },
  };
}

export async function mutateSaasState(
  updater: (current: SaasDatabaseState) => SaasDatabaseState
): Promise<SaasDatabaseState> {
  const { data } = await loadSaasState();
  const next = updater(data);
  writeFallback(next);

  try {
    await prisma.$transaction([
      prisma.tenantAuditLog.deleteMany(),
      prisma.tenantTask.deleteMany(),
      prisma.tenantInventory.deleteMany(),
      prisma.tenantEmployee.deleteMany(),
      prisma.tenantRole.deleteMany(),
      prisma.tenantWarehouse.deleteMany(),
      prisma.supportTicket.deleteMany(),
      prisma.systemAnnouncement.deleteMany(),
      prisma.tenant.deleteMany(),
      prisma.tenant.createMany({ data: next.tenants }),
      prisma.tenantWarehouse.createMany({ data: next.warehouses }),
      prisma.tenantRole.createMany({
        data: next.roles.map((r) => ({ ...r, permissions: r.permissions as object })),
      }),
      prisma.tenantEmployee.createMany({
        data: next.employees.map((e) => ({
          ...e,
          assignedWarehouseIds: e.assignedWarehouseIds as object,
        })),
      }),
      prisma.tenantInventory.createMany({ data: next.inventory }),
      prisma.tenantTask.createMany({ data: next.tasks }),
      prisma.tenantAuditLog.createMany({ data: next.audits }),
      prisma.supportTicket.createMany({ data: next.tickets }),
      prisma.systemAnnouncement.createMany({ data: next.announcements }),
      ...(next.customers?.length
        ? [
            prisma.customerAccount.deleteMany(),
            prisma.customerAccount.createMany({ data: next.customers }),
          ]
        : []),
      ...(next.adminConfig
        ? [
            prisma.saasPlatformConfig.upsert({
              where: { id: 'default' },
              create: {
                id: 'default',
                plans: next.adminConfig.plans as object,
                payments: next.adminConfig.payments as object,
                roles: next.adminConfig.roles as object,
                settings: next.adminConfig.settings as object,
              },
              update: {
                plans: next.adminConfig.plans as object,
                payments: next.adminConfig.payments as object,
                roles: next.adminConfig.roles as object,
                settings: next.adminConfig.settings as object,
              },
            }),
          ]
        : []),
    ]);
  } catch (err) {
    console.error(
      '[WareFlow DB] PostgreSQL transaction failed (persisted to local-store fallback):',
      err instanceof Error ? err.message : String(err)
    );
  }

  return next;
}
