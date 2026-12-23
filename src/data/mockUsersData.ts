import type {
  ModulePermissionRow,
  SecurityPolicySettings,
  SystemUser,
} from '../types/users';

export const INITIAL_SECURITY_SETTINGS: SecurityPolicySettings = {
  invitationExpiryHours: 72,
  sessionTimeoutMinutes: 60,
  inactivityLockDays: 30,
  passwordPolicyDescription:
    'Minimum 8 characters with uppercase, lowercase, number, and special character.',
  loginAttemptPolicyDescription:
    'Lock account after 5 consecutive failed sign-in attempts for 15 minutes.',
};

export const INITIAL_SYSTEM_USERS: SystemUser[] = [
  {
    id: 'USR-001',
    employeeId: 'EMP-1001',
    fullName: 'Admin User',
    email: 'admin@stockflow.com',
    phone: '+91 98490 00001',
    role: 'Admin',
    assignedWarehouseIds: ['wh-01', 'wh-02', 'wh-03'],
    allWarehousesAccess: true,
    assignmentDate: '10 Jan 2026',
    assignedBy: 'System Bootstrap',
    status: 'Active',
    lastPasswordChange: '01 Dec 2026',
    lastLogin: '18 Dec 2026, 10:15',
    lastLoginIso: '2026-12-18',
    createdDate: '10 Jan 2026',
    createdDateIso: '2026-01-10',
    isCurrentSessionUser: true,
    activityCounts: {
      ordersCreated: 24,
      inventoryAdjustments: 12,
      reservationsManaged: 19,
      shipmentsHandled: 15,
    },
  },
  {
    id: 'USR-002',
    employeeId: 'EMP-1002',
    fullName: 'Priya Sharma',
    email: 'manager@stockflow.com',
    phone: '+91 98401 44556',
    role: 'Fulfilment Manager',
    assignedWarehouseIds: ['wh-01', 'wh-02', 'wh-03'],
    allWarehousesAccess: true,
    assignmentDate: '14 Jan 2026',
    assignedBy: 'Admin User',
    status: 'Active',
    lastPasswordChange: '15 Nov 2026',
    lastLogin: '18 Dec 2026, 09:30',
    lastLoginIso: '2026-12-18',
    createdDate: '14 Jan 2026',
    createdDateIso: '2026-01-14',
    activityCounts: {
      ordersCreated: 18,
      inventoryAdjustments: 9,
      reservationsManaged: 34,
      shipmentsHandled: 42,
    },
  },
  {
    id: 'USR-003',
    employeeId: 'EMP-1003',
    fullName: 'Rajesh Kumar',
    email: 'operator.hyd@stockflow.com',
    phone: '+91 98490 11223',
    role: 'Warehouse Operator',
    assignedWarehouseIds: ['wh-01'],
    allWarehousesAccess: false,
    assignmentDate: '22 Jan 2026',
    assignedBy: 'Admin User',
    status: 'Active',
    lastPasswordChange: '20 Nov 2026',
    lastLogin: '18 Dec 2026, 08:45',
    lastLoginIso: '2026-12-18',
    createdDate: '22 Jan 2026',
    createdDateIso: '2026-01-22',
    activityCounts: {
      ordersCreated: 4,
      inventoryAdjustments: 16,
      reservationsManaged: 11,
      shipmentsHandled: 58,
    },
  },
  {
    id: 'USR-004',
    employeeId: 'EMP-1004',
    fullName: 'Chennai Operator',
    email: 'operator.che@stockflow.com',
    phone: '+91 98405 99120',
    role: 'Warehouse Operator',
    assignedWarehouseIds: ['wh-02'],
    allWarehousesAccess: false,
    assignmentDate: '01 Feb 2026',
    assignedBy: 'Admin User',
    status: 'Active',
    lastPasswordChange: '10 Nov 2026',
    lastLogin: '17 Dec 2026, 19:05',
    lastLoginIso: '2026-12-17',
    createdDate: '01 Feb 2026',
    createdDateIso: '2026-02-01',
    activityCounts: {
      ordersCreated: 3,
      inventoryAdjustments: 10,
      reservationsManaged: 9,
      shipmentsHandled: 44,
    },
  },
  {
    id: 'USR-005',
    employeeId: 'EMP-1005',
    fullName: 'Arjun Rao',
    email: 'operator.blr@stockflow.com',
    phone: '+91 99002 77889',
    role: 'Warehouse Operator',
    assignedWarehouseIds: ['wh-03'],
    allWarehousesAccess: false,
    assignmentDate: '02 Feb 2026',
    assignedBy: 'Admin User',
    status: 'Active',
    lastPasswordChange: '05 Dec 2026',
    lastLogin: '17 Dec 2026, 18:10',
    lastLoginIso: '2026-12-17',
    createdDate: '02 Feb 2026',
    createdDateIso: '2026-02-02',
    activityCounts: {
      ordersCreated: 2,
      inventoryAdjustments: 11,
      reservationsManaged: 8,
      shipmentsHandled: 39,
    },
  },
  {
    id: 'USR-006',
    employeeId: 'EMP-1006',
    fullName: 'Vikram Desai',
    email: 'auditor@stockflow.com',
    phone: '+91 98204 55312',
    role: 'Auditor',
    assignedWarehouseIds: ['wh-01', 'wh-02', 'wh-03'],
    allWarehousesAccess: true,
    assignmentDate: '01 Mar 2026',
    assignedBy: 'Admin User',
    status: 'Active',
    lastPasswordChange: '01 Dec 2026',
    lastLogin: '16 Dec 2026, 14:20',
    lastLoginIso: '2026-12-16',
    createdDate: '01 Mar 2026',
    createdDateIso: '2026-03-01',
    activityCounts: {
      ordersCreated: 0,
      inventoryAdjustments: 0,
      reservationsManaged: 0,
      shipmentsHandled: 0,
    },
  },
  {
    id: 'USR-007',
    employeeId: 'EMP-1007',
    fullName: 'Sneha Reddy',
    email: 'sneha.reddy@stockflow.in',
    phone: '+91 98492 33411',
    role: 'Warehouse Operator',
    assignedWarehouseIds: ['wh-02'],
    allWarehousesAccess: false,
    assignmentDate: '16 Dec 2026',
    assignedBy: 'Admin User',
    status: 'Pending Invitation',
    invitationSentAt: '16 Dec 2026, 11:00',
    lastPasswordChange: 'Pending',
    lastLogin: 'Never',
    lastLoginIso: '',
    createdDate: '16 Dec 2026',
    createdDateIso: '2026-12-16',
    activityCounts: {
      ordersCreated: 0,
      inventoryAdjustments: 0,
      reservationsManaged: 0,
      shipmentsHandled: 0,
    },
  },
  {
    id: 'USR-008',
    employeeId: 'EMP-1008',
    fullName: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@stockflow.in',
    phone: '+91 99007 88210',
    role: 'Warehouse Operator',
    assignedWarehouseIds: ['wh-01'],
    allWarehousesAccess: false,
    assignmentDate: '15 Apr 2026',
    assignedBy: 'Admin User',
    status: 'Inactive',
    lastPasswordChange: '15 Apr 2026',
    lastLogin: '02 Nov 2026, 11:15',
    lastLoginIso: '2026-11-02',
    createdDate: '15 Apr 2026',
    createdDateIso: '2026-04-15',
    activityCounts: {
      ordersCreated: 1,
      inventoryAdjustments: 4,
      reservationsManaged: 3,
      shipmentsHandled: 14,
    },
  },
  {
    id: 'USR-009',
    employeeId: 'CUST-EXT-01',
    fullName: 'Apex Retail Customer',
    email: 'customer@stockflow.com',
    phone: '+91 98201 55410',
    role: 'Customer',
    assignedWarehouseIds: [],
    allWarehousesAccess: false,
    assignmentDate: 'N/A',
    assignedBy: 'Self-Service Portal',
    status: 'Active',
    lastPasswordChange: '02 Dec 2026',
    lastLogin: '18 Dec 2026, 09:00',
    lastLoginIso: '2026-12-18',
    createdDate: '20 May 2026',
    createdDateIso: '2026-05-20',
    activityCounts: {
      ordersCreated: 8,
      inventoryAdjustments: 0,
      reservationsManaged: 0,
      shipmentsHandled: 0,
    },
  },
  {
    id: 'USR-010',
    employeeId: 'EMP-1009',
    fullName: 'Manish Verma',
    email: 'manish.verma@stockflow.in',
    phone: '+91 99102 44120',
    role: 'Fulfilment Manager',
    assignedWarehouseIds: ['wh-01', 'wh-02'],
    allWarehousesAccess: false,
    assignmentDate: '10 Jun 2026',
    assignedBy: 'Admin User',
    status: 'Suspended',
    suspensionReason: 'Temporary security review for off-hours export.',
    lastPasswordChange: '12 Oct 2026',
    lastLogin: '10 Dec 2026, 22:14',
    lastLoginIso: '2026-12-10',
    createdDate: '10 Jun 2026',
    createdDateIso: '2026-06-10',
    activityCounts: {
      ordersCreated: 12,
      inventoryAdjustments: 3,
      reservationsManaged: 15,
      shipmentsHandled: 21,
    },
  },
];

export const ROLE_DESCRIPTIONS: Record<
  SystemUser['role'],
  { summary: string; restrictions: string }
> = {
  Admin: {
    summary:
      'Full system access across all users, roles, warehouses, and security settings.',
    restrictions: 'Cannot deactivate self if no other active Admin exists.',
  },
  'Fulfilment Manager': {
    summary:
      'Manage orders, reservations, shipments, and approve reconciliation adjustments.',
    restrictions: 'Cannot manage Admin accounts or system-wide settings.',
  },
  'Warehouse Operator': {
    summary:
      'Access assigned warehouse data, record movements, and submit cycle counts.',
    restrictions:
      'Scoped to assigned warehouse(s); cannot approve own adjustments or manage users.',
  },
  Auditor: {
    summary:
      'Read-only access to operational data, user directory, and immutable audit logs.',
    restrictions: 'Cannot create, edit, delete, approve, or adjust records.',
  },
  Customer: {
    summary:
      'Browse products, view stock availability, place orders, and track shipments.',
    restrictions:
      'Cannot access internal inventory, warehouse, reconciliation, or admin modules.',
  },
};

export const ROLE_PERMISSION_MATRIX: ModulePermissionRow[] = [
  {
    module: 'Dashboard',
    permissionsByRole: {
      Admin: ['View', 'Export'],
      'Fulfilment Manager': ['View', 'Export'],
      'Warehouse Operator': ['View'],
      Auditor: ['View', 'Export'],
      Customer: ['View'],
    },
  },
  {
    module: 'Inventory',
    permissionsByRole: {
      Admin: ['View', 'Create', 'Edit', 'Approve', 'Delete', 'Export'],
      'Fulfilment Manager': ['View', 'Edit', 'Approve', 'Export'],
      'Warehouse Operator': ['View', 'Edit'],
      Auditor: ['View', 'Export'],
      Customer: [],
    },
  },
  {
    module: 'Products',
    permissionsByRole: {
      Admin: ['View', 'Create', 'Edit', 'Delete', 'Export'],
      'Fulfilment Manager': ['View', 'Create', 'Edit', 'Export'],
      'Warehouse Operator': ['View'],
      Auditor: ['View', 'Export'],
      Customer: ['View'],
    },
  },
  {
    module: 'Warehouses',
    permissionsByRole: {
      Admin: ['View', 'Create', 'Edit', 'Approve', 'Delete', 'Export', 'Manage Access'],
      'Fulfilment Manager': ['View', 'Create', 'Edit', 'Approve'],
      'Warehouse Operator': ['View'],
      Auditor: ['View'],
      Customer: [],
    },
  },
  {
    module: 'Orders',
    permissionsByRole: {
      Admin: ['View', 'Create', 'Edit', 'Approve', 'Delete', 'Export'],
      'Fulfilment Manager': ['View', 'Create', 'Edit', 'Approve', 'Export'],
      'Warehouse Operator': ['View'],
      Auditor: ['View', 'Export'],
      Customer: ['View', 'Create'],
    },
  },
  {
    module: 'Reservations',
    permissionsByRole: {
      Admin: ['View', 'Create', 'Edit', 'Approve', 'Delete'],
      'Fulfilment Manager': ['View', 'Edit', 'Approve'],
      'Warehouse Operator': ['View'],
      Auditor: ['View'],
      Customer: [],
    },
  },
  {
    module: 'Shipments',
    permissionsByRole: {
      Admin: ['View', 'Create', 'Edit', 'Approve', 'Export'],
      'Fulfilment Manager': ['View', 'Create', 'Edit', 'Approve', 'Export'],
      'Warehouse Operator': ['View', 'Create', 'Edit'],
      Auditor: ['View', 'Export'],
      Customer: ['View'],
    },
  },
  {
    module: 'Reconciliation',
    permissionsByRole: {
      Admin: ['View', 'Create', 'Edit', 'Approve', 'Export'],
      'Fulfilment Manager': ['View', 'Approve', 'Export'],
      'Warehouse Operator': ['View', 'Create'],
      Auditor: ['View', 'Export'],
      Customer: [],
    },
  },
  {
    module: 'Event Monitoring',
    permissionsByRole: {
      Admin: ['View', 'Create', 'Edit', 'Export'],
      'Fulfilment Manager': ['View', 'Export'],
      'Warehouse Operator': ['View'],
      Auditor: ['View'],
      Customer: [],
    },
  },
  {
    module: 'Audit Logs',
    permissionsByRole: {
      Admin: ['View', 'Export'],
      'Fulfilment Manager': ['View', 'Export'],
      'Warehouse Operator': ['View'],
      Auditor: ['View', 'Export'],
      Customer: [],
    },
  },
  {
    module: 'User Management',
    permissionsByRole: {
      Admin: ['View', 'Create', 'Edit', 'Approve', 'Delete', 'Export', 'Manage Access'],
      'Fulfilment Manager': [],
      'Warehouse Operator': [],
      Auditor: [],
      Customer: [],
    },
  },
  {
    module: 'Settings',
    permissionsByRole: {
      Admin: ['View', 'Edit', 'Manage Access'],
      'Fulfilment Manager': [],
      'Warehouse Operator': [],
      Auditor: [],
      Customer: [],
    },
  },
];

const USERS_STORAGE_KEY = 'stockflow_shared_users_v1';

export function loadStoredUsers(): SystemUser[] {
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return INITIAL_SYSTEM_USERS;
    const parsed = JSON.parse(raw) as SystemUser[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_SYSTEM_USERS;
    }
    return parsed;
  } catch {
    return INITIAL_SYSTEM_USERS;
  }
}

export function saveStoredUsers(users: SystemUser[]): void {
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}
