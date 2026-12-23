import type { DemoSessionUser } from '../../types/auth';
import type {
  ModulePermissionActions,
  SaasAnnouncement,
  SaasModuleKey,
  SubscriptionPlan,
  TenantAccount,
  TenantAuditRecord,
  TenantEmployee,
  TenantInventoryItem,
  TenantRoleDefinition,
  TenantTask,
  TenantWarehouse,
} from '../../types/saas';

export interface WarehouseOwnerPortalProps {
  currentUser: DemoSessionUser;
  tenant: TenantAccount;
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  roles: TenantRoleDefinition[];
  inventory: TenantInventoryItem[];
  tasks: TenantTask[];
  audits: TenantAuditRecord[];
  announcements: SaasAnnouncement[];
  onAddWarehouse: (wh: Omit<TenantWarehouse, 'id' | 'tenantId'>) => void;
  onAddEmployee: (
    emp: Omit<TenantEmployee, 'id' | 'tenantId' | 'createdAt' | 'lastLogin'>
  ) => Promise<{
    emailSent?: boolean;
    emailError?: string;
    missingConfig?: string[];
    employee?: TenantEmployee;
    invite?: {
      ok?: boolean;
      deliveredVia?: string;
      error?: string;
      missingConfig?: string[];
      expiresAt: string;
    };
  } | void>;
  onToggleEmployeeStatus: (empId: string) => Promise<unknown> | void;
  onUpdateEmployeeAccess?: (
    empId: string,
    patch: {
      status?: TenantEmployee['status'];
      roleId?: string;
      assignedWarehouseIds?: string[];
      allWarehouses?: boolean;
    }
  ) => Promise<unknown>;
  onResendEmployeeInvite?: (
    empId: string
  ) => Promise<{
    emailSent?: boolean;
    emailError?: string;
    missingConfig?: string[];
    invite?: {
      ok?: boolean;
      deliveredVia?: string;
      error?: string;
      missingConfig?: string[];
      expiresAt: string;
    };
  } | void>;
  onCreateCustomRole: (
    role: Omit<TenantRoleDefinition, 'id' | 'tenantId' | 'isSystem'>
  ) => Promise<unknown> | void;
  onUpdateRolePermission: (
    roleId: string,
    moduleKey: SaasModuleKey,
    action: keyof ModulePermissionActions,
    value: boolean
  ) => void;
  onAdjustInventory: (itemId: string, delta: number, reason: string) => void;
  onAddInventoryItem: (item: Omit<TenantInventoryItem, 'id' | 'tenantId'>) => void;
  onUpdateTaskStatus: (taskId: string, status: TenantTask['status']) => void;
  onCreateTask: (task: Omit<TenantTask, 'id' | 'tenantId'>) => void;
  onLogout: () => void;
}
import type {
  ErpBillingInvoice,
  ErpPurchaseOrder,
  ErpSalesOrder,
  ErpShipment,
} from '../../types/erpModules';
import type {
  AuditObservation,
  AuditSession,
  CorrectiveActionRecord,
} from '../../types/auditor';
import type { OwnerBusinessProfile, OwnerExpenseEntry } from '../../types/ownerPortal';

export function buildInitialOwnerProfile(
  tenant: TenantAccount
): OwnerBusinessProfile {
  return {
    businessName: tenant.businessName,
    category: 'Multi-Hub Distribution & Fulfilment',
    registrationNumber:
      tenant.registrationNumber ?? 'CIN-U63090TG2022PTC161001',
    gstNumber: '36AABCA1234M1Z5',
    email: tenant.ownerEmail,
    phone: tenant.ownerPhone,
    address:
      tenant.businessAddress ?? 'Hi-Tech Logistics Park, Hyderabad, Telangana',
    country: tenant.country,
    currency: 'INR',
    timezone: 'Asia/Kolkata (IST)',
    logoInitials: tenant.businessName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
    documents: [
      {
        id: 'DOC-1',
        name: 'Certificate of Incorporation.pdf',
        type: 'Legal',
        uploadedAt: '2026-01-12',
      },
      {
        id: 'DOC-2',
        name: 'GST Registration Certificate.pdf',
        type: 'Tax',
        uploadedAt: '2026-01-15',
      },
      {
        id: 'DOC-3',
        name: 'Warehouse Safety Compliance.pdf',
        type: 'Compliance',
        uploadedAt: '2026-11-04',
      },
    ],
  };
}

/**
 * Maximum number of warehouse facilities allowed under each subscription tier.
 * `null` indicates unlimited warehouses (Enterprise plan).
 */
export const PLAN_WAREHOUSE_LIMITS: Record<SubscriptionPlan, number | null> = {
  Starter: 2,
  Growth: 5,
  Enterprise: null,
};

export interface ScopedOwnerDataInput {
  selectedWarehouseId: string;
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  employees: TenantEmployee[];
  purchaseOrders: ErpPurchaseOrder[];
  salesOrders: ErpSalesOrder[];
  shipments: ErpShipment[];
  expenses: OwnerExpenseEntry[];
  audits: TenantAuditRecord[];
  tasks: TenantTask[];
  invoices: ErpBillingInvoice[];
  sessions: AuditSession[];
  observations: AuditObservation[];
  correctiveActions: CorrectiveActionRecord[];
}

export interface ScopedOwnerDataResult {
  activeWarehouse: TenantWarehouse | null;
  scopeLabel: string;
  isScoped: boolean;
  revenueShareRatio: number;
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  employees: TenantEmployee[];
  purchaseOrders: ErpPurchaseOrder[];
  salesOrders: ErpSalesOrder[];
  shipments: ErpShipment[];
  expenses: OwnerExpenseEntry[];
  audits: TenantAuditRecord[];
  tasks: TenantTask[];
  invoices: ErpBillingInvoice[];
  sessions: AuditSession[];
  observations: AuditObservation[];
  correctiveActions: CorrectiveActionRecord[];
}

function matchesWarehouseName(candidate: string | undefined, wh: TenantWarehouse): boolean {
  if (!candidate) return false;
  const hay = candidate.toLowerCase();
  const whName = wh.name.toLowerCase();
  const whCity = wh.city.toLowerCase();
  const shortName = whName.replace(' warehouse', '').trim();
  return (
    hay === whName ||
    hay.includes(whName) ||
    (shortName.length > 2 && hay.includes(shortName)) ||
    (whCity.length > 2 && hay.includes(whCity))
  );
}

/**
 * Strictly partitions all operational, financial, workforce, audit, and activity
 * data to the currently selected warehouse page. When `selectedWarehouseId === 'ALL'`,
 * returns the unified organization view.
 */
export function getScopedOwnerData(input: ScopedOwnerDataInput): ScopedOwnerDataResult {
  const {
    selectedWarehouseId,
    warehouses,
    inventory,
    employees,
    purchaseOrders,
    salesOrders,
    shipments,
    expenses,
    audits,
    tasks,
    invoices,
    sessions,
    observations,
    correctiveActions,
  } = input;

  if (selectedWarehouseId === 'ALL') {
    return {
      activeWarehouse: null,
      scopeLabel: 'Main Account',
      isScoped: false,
      revenueShareRatio: 1,
      warehouses,
      inventory,
      employees,
      purchaseOrders,
      salesOrders,
      shipments,
      expenses,
      audits,
      tasks,
      invoices,
      sessions,
      observations,
      correctiveActions,
    };
  }

  const activeWarehouse = warehouses.find((w) => w.id === selectedWarehouseId) ?? null;
  if (!activeWarehouse) {
    return {
      activeWarehouse: null,
      scopeLabel: 'Selected Warehouse',
      isScoped: true,
      revenueShareRatio: 0,
      warehouses: [],
      inventory: [],
      employees: [],
      purchaseOrders: [],
      salesOrders: [],
      shipments: [],
      expenses: [],
      audits: [],
      tasks: [],
      invoices: [],
      sessions: [],
      observations: [],
      correctiveActions: [],
    };
  }

  const scopedWarehouses = [activeWarehouse];
  const scopedInventory = inventory.filter((i) => i.warehouseId === activeWarehouse.id);
  const scopedEmployees = employees.filter(
    (e) => e.assignedWarehouseIds.includes(activeWarehouse.id)
  );
  const scopedPurchaseOrders = purchaseOrders.filter(
    (p) => p.warehouseId === activeWarehouse.id || matchesWarehouseName(p.warehouseName, activeWarehouse)
  );
  const scopedSalesOrders = salesOrders.filter(
    (o) => o.warehouseId === activeWarehouse.id || matchesWarehouseName(o.warehouseName, activeWarehouse)
  );
  const scopedShipments = shipments.filter(
    (s) => s.warehouseId === activeWarehouse.id || matchesWarehouseName(s.warehouseName, activeWarehouse)
  );
  const scopedExpenses = expenses.filter((e) => matchesWarehouseName(e.warehouseName, activeWarehouse));
  const scopedTasks = tasks.filter((t) => t.warehouseId === activeWarehouse.id);

  const validRefNumbers = new Set([
    ...scopedSalesOrders.map((o) => o.orderNumber),
    ...scopedPurchaseOrders.map((p) => p.poNumber),
  ]);
  const scopedInvoices = invoices.filter((inv) => validRefNumbers.has(inv.refNumber));

  const scopedAudits = audits.filter((a) => {
    const text = `${a.details} ${a.action}`.toLowerCase();
    const whCode = activeWarehouse.code.toLowerCase();
    return (
      matchesWarehouseName(text, activeWarehouse) ||
      (whCode.length > 2 && text.includes(whCode))
    );
  });

  const scopedSessions = sessions.filter(
    (s) => s.warehouseId === activeWarehouse.id || matchesWarehouseName(s.warehouseName, activeWarehouse)
  );
  const scopedObservations = observations.filter((o) =>
    matchesWarehouseName(o.warehouseName, activeWarehouse)
  );
  const scopedCorrectiveActions = correctiveActions.filter((c) =>
    matchesWarehouseName(c.warehouseName, activeWarehouse)
  );

  // Share ratio used strictly for scaling historical multi-month trend lines to this facility
  const totalCapacity = warehouses.reduce((sum, w) => sum + Math.max(0, w.capacityUnits), 0);
  const revenueShareRatio =
    totalCapacity > 0
      ? activeWarehouse.capacityUnits / totalCapacity
      : 1 / Math.max(1, warehouses.length);

  return {
    activeWarehouse,
    scopeLabel: activeWarehouse.name,
    isScoped: true,
    revenueShareRatio,
    warehouses: scopedWarehouses,
    inventory: scopedInventory,
    employees: scopedEmployees,
    purchaseOrders: scopedPurchaseOrders,
    salesOrders: scopedSalesOrders,
    shipments: scopedShipments,
    expenses: scopedExpenses,
    audits: scopedAudits,
    tasks: scopedTasks,
    invoices: scopedInvoices,
    sessions: scopedSessions,
    observations: scopedObservations,
    correctiveActions: scopedCorrectiveActions,
  };
}
