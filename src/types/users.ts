export type SystemRole =
  | 'Admin'
  | 'Fulfilment Manager'
  | 'Warehouse Operator'
  | 'Auditor'
  | 'Customer';

export type AccountStatus =
  | 'Active'
  | 'Inactive'
  | 'Pending Invitation'
  | 'Suspended';

export type PermissionAction =
  | 'View'
  | 'Create'
  | 'Edit'
  | 'Delete'
  | 'Approve'
  | 'Export'
  | 'Manage Access';

export interface SystemUser {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  department?: string;
  address?: string;
  avatarUrl?: string;
  role: SystemRole;
  assignedWarehouseIds: string[];
  allWarehousesAccess: boolean;
  assignmentDate: string;
  assignedBy: string;
  status: AccountStatus;
  suspensionReason?: string;
  invitationSentAt?: string;
  lastPasswordChange: string;
  lastLogin: string;
  lastLoginIso: string;
  createdDate: string;
  createdDateIso: string;
  isCurrentSessionUser?: boolean;
  activityCounts: {
    ordersCreated: number;
    inventoryAdjustments: number;
    reservationsManaged: number;
    shipmentsHandled: number;
  };
}

export interface ModulePermissionRow {
  module: string;
  permissionsByRole: Record<SystemRole, PermissionAction[]>;
}

export interface SecurityPolicySettings {
  invitationExpiryHours: number;
  sessionTimeoutMinutes: number;
  inactivityLockDays: number;
  passwordPolicyDescription: string;
  loginAttemptPolicyDescription: string;
}
