import type { SubscriptionPlan, TenantStatus } from './saas';

export type SuperAdminNavId =
  | 'dashboard'
  | 'owners'
  | 'warehouses'
  | 'employees'
  | 'roles'
  | 'subscriptions'
  | 'payments'
  | 'reports'
  | 'monitoring'
  | 'notifications'
  | 'support'
  | 'audit'
  | 'settings';

export interface SuperAdminPlanConfig {
  id: string;
  name: SubscriptionPlan | string;
  tagline: string;
  description?: string;
  monthlyPrice: number;
  yearlyPrice: number;
  setupFee?: number;
  discountPct?: number;
  billingCycle?: 'Monthly' | 'Yearly' | 'Both';
  warehouseLimit: number;
  employeeLimit: number;
  skuLimit?: number;
  storageLimitGb?: number;
  apiCallsPerMonth?: number;
  trialDays: number;
  supportTier?: 'Email (48h)' | 'Priority Chat (12h)' | 'Dedicated Manager (24/7)';
  slaUptime?: string;
  isPopular?: boolean;
  includesCustomRoles?: boolean;
  includesAuditExports?: boolean;
  includesApiAccess?: boolean;
  includesColdChainTracking?: boolean;
  includesMultiRegion?: boolean;
  includesWhiteLabel?: boolean;
  features: string[];
  status: 'Active' | 'Archived';
}

export interface SuperAdminPaymentRecord {
  id: string;
  invoiceNumber: string;
  tenantId: string;
  tenantName: string;
  planName: string;
  billingCycle: 'Monthly' | 'Yearly';
  amount: number;
  status: 'Successful' | 'Pending' | 'Failed' | 'Refunded';
  paymentMethod: string;
  date: string;
  refundReason?: string;
}

export type PermissionModuleKey =
  | 'dashboard'
  | 'owners'
  | 'warehouses'
  | 'inventory'
  | 'orders'
  | 'users'
  | 'billing'
  | 'reports'
  | 'audit'
  | 'settings';

export interface CrudPermission {
  read: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
}

export interface SuperAdminRoleMatrix {
  id: string;
  name: 'Super Admin' | 'Warehouse Owner' | 'Inventory Manager' | 'Warehouse Operator' | 'Auditor' | string;
  description: string;
  isSystemLocked: boolean;
  warehouseScope: 'All Platform' | 'Tenant Warehouses' | 'Assigned Warehouse Only';
  permissions: Record<PermissionModuleKey, CrudPermission>;
}

export interface SuperAdminAuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  category:
    | 'Admin Activity'
    | 'Login History'
    | 'Account Status'
    | 'Subscription Change'
    | 'Permission Change'
    | 'Security Event';
  action: string;
  target: string;
  ipAddress: string;
  outcome: 'Success' | 'Blocked';
}

export interface SuperAdminMonitorMetric {
  id: string;
  service: string;
  region: string;
  status: 'Operational' | 'Degraded';
  uptimePct: number;
  latencyMs: number;
  lastChecked: string;
}

export interface SuperAdminTicketNote {
  id: string;
  ticketId: string;
  author: string;
  isInternal: boolean;
  message: string;
  timestamp: string;
}

export interface SuperAdminSystemSettings {
  platformName: string;
  supportEmail: string;
  defaultCurrency: 'INR' | 'USD';
  timezone: string;
  autoApproveOwners: boolean;
  enforceMfaForAdmins: boolean;
  sessionTimeoutMins: number;
  maxLoginAttempts: number;
  defaultTrialDays: number;
  gracePeriodDays: number;
  notifyOnFailedPayment: boolean;
  notifyOnExpiryDays: number;
  maintenanceMode: boolean;
}

export interface OwnerConfirmAction {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
}

export interface OwnerFormInput {
  businessName: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  country: string;
  plan: SubscriptionPlan;
  status: TenantStatus;
  registrationNumber: string;
  businessAddress: string;
  warehouseName?: string;
  warehouseCode?: string;
  warehouseCity?: string;
  warehouseState?: string;
  capacityUnits?: string;
  contractYears?: number;
  contractMonths?: number;
  addressProofType?: string;
  addressProofFileName?: string;
  addressProofDataUrl?: string;
  agreementAccepted?: boolean;
  agreementVersion?: string;
  paymentStatus?: 'Paid' | 'Pending';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paidAt?: string;
  warehouseType?: string;
  alternatePhone?: string;
  panNumber?: string;
  onboardingNotes?: string;
}
