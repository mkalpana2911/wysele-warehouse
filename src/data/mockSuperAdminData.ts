import type {
  PermissionModuleKey,
  SuperAdminAuditLog,
  SuperAdminMonitorMetric,
  SuperAdminPaymentRecord,
  SuperAdminPlanConfig,
  SuperAdminRoleMatrix,
  SuperAdminSystemSettings,
  SuperAdminTicketNote,
} from '../types/superAdmin';

export const INITIAL_SA_PLANS: SuperAdminPlanConfig[] = [
  {
    id: 'plan-starter',
    name: 'Starter',
    tagline: 'Essential multi-bin WMS for growing hubs',
    monthlyPrice: 4999,
    yearlyPrice: 49990,
    warehouseLimit: 2,
    employeeLimit: 10,
    trialDays: 14,
    features: ['Multi-warehouse inventory', 'GRN & Outward dispatch', 'CSV exports', 'Email support'],
    status: 'Active',
  },
  {
    id: 'plan-growth',
    name: 'Growth',
    tagline: 'Multi-hub scale with batch & FEFO controls',
    monthlyPrice: 9999,
    yearlyPrice: 99990,
    warehouseLimit: 5,
    employeeLimit: 35,
    trialDays: 14,
    features: ['Inter-warehouse transfers', 'Batch & FEFO tracking', 'Role-based approvals', 'Priority support'],
    status: 'Active',
  },
  {
    id: 'plan-enterprise',
    name: 'Enterprise',
    tagline: 'Full multi-tenant suite with audit & SLA',
    monthlyPrice: 19999,
    yearlyPrice: 199990,
    warehouseLimit: 50,
    employeeLimit: 500,
    trialDays: 30,
    features: ['Dedicated SLA', 'Auditor verification portal', 'Custom role matrix', 'API & Webhook access'],
    status: 'Active',
  },
];

export const INITIAL_SA_PAYMENTS: SuperAdminPaymentRecord[] = [];

const ALL_MODULES: PermissionModuleKey[] = [
  'dashboard',
  'owners',
  'warehouses',
  'inventory',
  'orders',
  'users',
  'billing',
  'reports',
  'audit',
  'settings',
];

function makePerms(
  overrides: Partial<Record<PermissionModuleKey, { read: boolean; create: boolean; update: boolean; delete: boolean }>>
) {
  return ALL_MODULES.reduce(
    (acc, key) => {
      acc[key] = overrides[key] ?? { read: false, create: false, update: false, delete: false };
      return acc;
    },
    {} as Record<PermissionModuleKey, { read: boolean; create: boolean; update: boolean; delete: boolean }>
  );
}

export const INITIAL_SA_ROLES: SuperAdminRoleMatrix[] = [
  {
    id: 'role-super-admin',
    name: 'Super Admin',
    description: 'Platform-wide governance, tenant approvals, billing, security, and audit.',
    isSystemLocked: true,
    warehouseScope: 'All Platform',
    permissions: makePerms(
      Object.fromEntries(ALL_MODULES.map((m) => [m, { read: true, create: true, update: true, delete: m !== 'audit' }]))
    ),
  },
  {
    id: 'role-owner',
    name: 'Warehouse Owner',
    description: 'Full tenant-scoped control over warehouses, staff, inventory, and orders.',
    isSystemLocked: false,
    warehouseScope: 'Tenant Warehouses',
    permissions: makePerms({
      dashboard: { read: true, create: false, update: false, delete: false },
      warehouses: { read: true, create: true, update: true, delete: true },
      inventory: { read: true, create: true, update: true, delete: true },
      orders: { read: true, create: true, update: true, delete: false },
      users: { read: true, create: true, update: true, delete: true },
      reports: { read: true, create: true, update: false, delete: false },
      settings: { read: true, create: false, update: true, delete: false },
    }),
  },
  {
    id: 'role-inv-mgr',
    name: 'Inventory Manager',
    description: 'Manages SKUs, stock inward/outward, transfers, and reconciliation approvals.',
    isSystemLocked: false,
    warehouseScope: 'Tenant Warehouses',
    permissions: makePerms({
      dashboard: { read: true, create: false, update: false, delete: false },
      warehouses: { read: true, create: false, update: false, delete: false },
      inventory: { read: true, create: true, update: true, delete: false },
      reports: { read: true, create: true, update: false, delete: false },
    }),
  },
  {
    id: 'role-operator',
    name: 'Warehouse Operator',
    description: 'Executes GRN receiving, picking, packing, and physical stock counts.',
    isSystemLocked: false,
    warehouseScope: 'Assigned Warehouse Only',
    permissions: makePerms({
      dashboard: { read: true, create: false, update: false, delete: false },
      inventory: { read: true, create: true, update: false, delete: false },
      orders: { read: true, create: false, update: true, delete: false },
    }),
  },
  {
    id: 'role-auditor',
    name: 'Auditor',
    description: 'Read-only inspection, physical verification counts, and compliance reports.',
    isSystemLocked: false,
    warehouseScope: 'Tenant Warehouses',
    permissions: makePerms({
      dashboard: { read: true, create: false, update: false, delete: false },
      warehouses: { read: true, create: false, update: false, delete: false },
      inventory: { read: true, create: false, update: false, delete: false },
      reports: { read: true, create: true, update: false, delete: false },
      audit: { read: true, create: false, update: false, delete: false },
    }),
  },
];

export const INITIAL_SA_MONITOR_METRICS: SuperAdminMonitorMetric[] = [];

export const INITIAL_SA_AUDIT_LOGS: SuperAdminAuditLog[] = [];

export const INITIAL_SA_TICKET_NOTES: SuperAdminTicketNote[] = [];

export const INITIAL_SA_SETTINGS: SuperAdminSystemSettings = {
  platformName: 'WareFlow Enterprise SaaS',
  supportEmail: 'platform-support@wareflow.io',
  defaultCurrency: 'INR',
  timezone: 'Asia/Kolkata (IST)',
  autoApproveOwners: false,
  enforceMfaForAdmins: true,
  sessionTimeoutMins: 60,
  maxLoginAttempts: 5,
  defaultTrialDays: 14,
  gracePeriodDays: 7,
  notifyOnFailedPayment: true,
  notifyOnExpiryDays: 5,
  maintenanceMode: false,
};
