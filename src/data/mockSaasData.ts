import type {
  ModulePermissionActions,
  SaasAnnouncement,
  SaasModuleKey,
  SaasSupportTicket,
  SubscriptionPlan,
  TenantAccount,
  TenantAuditRecord,
  TenantEmployee,
  TenantInventoryItem,
  TenantRoleDefinition,
  TenantTask,
  TenantWarehouse,
} from '../types/saas';

export const SAAS_MODULES: Array<{ key: SaasModuleKey; label: string }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'warehouses', label: 'Warehouse Operations' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'movements', label: 'Stock Movements' },
  { key: 'orders', label: 'Orders & Fulfilment' },
  { key: 'receiving', label: 'Receiving' },
  { key: 'picking', label: 'Picking & Packing' },
  { key: 'shipments', label: 'Shipments' },
  { key: 'employees', label: 'Employees & Access' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'reports', label: 'Reports & Analytics' },
  { key: 'audit', label: 'Audit Logs' },
  { key: 'settings', label: 'Settings' },
];

export const PLAN_PRICING: Record<
  SubscriptionPlan,
  { monthlyPrice: number; maxWarehouses: string; maxEmployees: string; badge: string }
> = {
  Starter: {
    monthlyPrice: 4999,
    maxWarehouses: 'Up to 2 Warehouses',
    maxEmployees: 'Up to 10 Employees',
    badge: 'Essential WMS',
  },
  Growth: {
    monthlyPrice: 9999,
    maxWarehouses: 'Up to 5 Warehouses',
    maxEmployees: 'Up to 35 Employees',
    badge: 'Multi-Hub Scale',
  },
  Enterprise: {
    monthlyPrice: 19999,
    maxWarehouses: 'Unlimited Warehouses',
    maxEmployees: 'Unlimited Employees & Custom Roles',
    badge: 'Full Multi-Tenant Suite',
  },
};

function makePerms(
  overrides: Partial<Record<SaasModuleKey, Partial<ModulePermissionActions>>>,
  defaults: ModulePermissionActions = {
    view: false,
    create: false,
    edit: false,
    approve: false,
    export: false,
  }
): Record<SaasModuleKey, ModulePermissionActions> {
  const result = {} as Record<SaasModuleKey, ModulePermissionActions>;
  for (const mod of SAAS_MODULES) {
    result[mod.key] = { ...defaults, ...(overrides[mod.key] ?? {}) };
  }
  return result;
}

export function createDefaultRolesForTenant(
  tenantId: string
): TenantRoleDefinition[] {
  return [
    {
      id: `${tenantId}-ROLE-OWNER`,
      tenantId,
      name: 'Warehouse Owner',
      description:
        'Full business-level control across all tenant warehouses, employees, inventory, and settings.',
      isSystem: true,
      permissions: makePerms(
        {},
        { view: true, create: true, edit: true, approve: true, export: true }
      ),
    },
    {
      id: `${tenantId}-ROLE-MANAGER`,
      tenantId,
      name: 'Warehouse Manager',
      description:
        'Manages daily warehouse operations, assigns tasks, approves operational requests, and reviews reports.',
      isSystem: true,
      permissions: makePerms({
        overview: { view: true, export: true },
        warehouses: { view: true, edit: true },
        inventory: { view: true, edit: true, export: true },
        movements: { view: true, create: true, approve: true },
        orders: { view: true, create: true, edit: true, approve: true },
        receiving: { view: true, create: true, approve: true },
        picking: { view: true, create: true, edit: true },
        shipments: { view: true, create: true, edit: true },
        employees: { view: true },
        tasks: { view: true, create: true, edit: true, approve: true },
        reports: { view: true, export: true },
        audit: { view: true },
      }),
    },
    {
      id: `${tenantId}-ROLE-INVENTORY`,
      tenantId,
      name: 'Inventory Manager',
      description:
        'Responsible for SKU accuracy, stock counts, storage locations, low-stock monitoring, and movements.',
      isSystem: true,
      permissions: makePerms({
        overview: { view: true },
        warehouses: { view: true },
        inventory: { view: true, create: true, edit: true, export: true },
        movements: { view: true, create: true, edit: true, export: true },
        receiving: { view: true, create: true, edit: true },
        tasks: { view: true, create: true },
        reports: { view: true, export: true },
      }),
    },
    {
      id: `${tenantId}-ROLE-OPERATOR`,
      tenantId,
      name: 'Warehouse Operator',
      description:
        'Task-based access for receiving, picking, packing, barcode scanning, and shipment handover in assigned warehouse.',
      isSystem: true,
      permissions: makePerms({
        overview: { view: true },
        inventory: { view: true },
        receiving: { view: true, edit: true },
        picking: { view: true, edit: true },
        shipments: { view: true, edit: true },
        tasks: { view: true, edit: true },
      }),
    },
    {
      id: `${tenantId}-ROLE-AUDITOR`,
      tenantId,
      name: 'Auditor',
      description:
        'Strictly read-only compliance access to inventory history, adjustments, audit logs, and authorized reports.',
      isSystem: true,
      permissions: makePerms({
        overview: { view: true },
        warehouses: { view: true },
        inventory: { view: true, export: true },
        movements: { view: true, export: true },
        orders: { view: true },
        shipments: { view: true },
        reports: { view: true, export: true },
        audit: { view: true, export: true },
      }),
    },
  ];
}

export const INITIAL_TENANTS: TenantAccount[] = [];
export const INITIAL_TENANT_WAREHOUSES: TenantWarehouse[] = [];
export const INITIAL_TENANT_ROLES: TenantRoleDefinition[] = [];
export const INITIAL_TENANT_EMPLOYEES: TenantEmployee[] = [];
export const INITIAL_TENANT_INVENTORY: TenantInventoryItem[] = [];
export const INITIAL_TENANT_TASKS: TenantTask[] = [];
export const INITIAL_TENANT_AUDITS: TenantAuditRecord[] = [];
export const INITIAL_SAAS_TICKETS: SaasSupportTicket[] = [];
export const INITIAL_SAAS_ANNOUNCEMENTS: SaasAnnouncement[] = [];
