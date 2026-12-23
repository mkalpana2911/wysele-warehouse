import type { DemoAuthRole } from '../types/auth';
import type { NavId, NavItem } from '../types/dashboard';

export const ROLE_BASE_PATH: Record<DemoAuthRole, string> = {
  'SaaS Super Admin': '/saas-admin',
  'Warehouse Owner': '/owner',
  'Warehouse Manager': '/warehouse-manager',
  'Inventory Manager': '/inventory',
  Admin: '/admin',
  Customer: '/customer',
  'Warehouse Operator': '/warehouse',
  'Fulfilment Manager': '/fulfilment',
  Auditor: '/auditor',
};

export const ROLE_DASHBOARD_PATH: Record<DemoAuthRole, string> = {
  'SaaS Super Admin': '/saas-admin/dashboard',
  'Warehouse Owner': '/owner/dashboard',
  'Warehouse Manager': '/warehouse-manager/dashboard',
  'Inventory Manager': '/inventory/dashboard',
  Admin: '/admin/dashboard',
  Customer: '/customer/dashboard',
  'Warehouse Operator': '/warehouse/dashboard',
  'Fulfilment Manager': '/fulfilment/dashboard',
  Auditor: '/auditor/dashboard',
};

export const ROLE_NAV_ITEMS: Record<DemoAuthRole, NavItem[]> = {
  'SaaS Super Admin': [
    { id: 'overview', label: 'SaaS Dashboard', section: 'core' },
    { id: 'users', label: 'Warehouse Owners', section: 'core' },
    { id: 'settings', label: 'Platform Settings', section: 'system' },
  ],
  'Warehouse Owner': [
    { id: 'overview', label: 'Owner Dashboard', section: 'core' },
    { id: 'warehouses', label: 'Warehouse Operations', section: 'core' },
    { id: 'inventory', label: 'Inventory', section: 'core' },
    { id: 'users', label: 'Employees & Access', section: 'system' },
    { id: 'settings', label: 'Settings', section: 'system' },
  ],
  'Warehouse Manager': [
    { id: 'overview', label: 'Manager Dashboard', section: 'core' },
    { id: 'warehouses', label: 'Warehouse Operations', section: 'core' },
    { id: 'inventory', label: 'Inventory', section: 'core' },
    { id: 'orders', label: 'Orders & Fulfilment', section: 'operations' },
  ],
  'Inventory Manager': [
    { id: 'overview', label: 'Inventory Dashboard', section: 'core' },
    { id: 'inventory', label: 'Inventory', section: 'core' },
    { id: 'movements', label: 'Stock Movements', section: 'operations' },
  ],
  Admin: [
    { id: 'overview', label: 'Dashboard', section: 'core' },
    { id: 'users', label: 'User Management', section: 'core' },
    { id: 'warehouses', label: 'Warehouse Management', section: 'core' },
    { id: 'products', label: 'Product Management', section: 'core' },
    { id: 'inventory', label: 'Inventory', section: 'core' },
    { id: 'orders', label: 'Orders', section: 'operations', badge: '86' },
    { id: 'reservations', label: 'Reservations', section: 'operations' },
    { id: 'shipments', label: 'Shipments', section: 'operations', badge: '42' },
    { id: 'reconciliation', label: 'Reconciliation', section: 'operations' },
    { id: 'events', label: 'Event Monitoring', section: 'system' },
    { id: 'audit-logs', label: 'Audit Logs', section: 'system' },
    { id: 'settings', label: 'Settings', section: 'system' },
  ],
  Customer: [],
  'Warehouse Operator': [
    { id: 'overview', label: 'Warehouse Dashboard', section: 'core' },
    { id: 'warehouses', label: 'Assigned Warehouse', section: 'core' },
    { id: 'inventory', label: 'Inventory', section: 'core' },
    { id: 'movements', label: 'Stock Movements', section: 'operations' },
    { id: 'reservations', label: 'Picking & Packing', section: 'operations' },
    { id: 'shipments', label: 'Shipment Preparation', section: 'operations' },
  ],
  'Fulfilment Manager': [
    { id: 'overview', label: 'Fulfilment Dashboard', section: 'core' },
    { id: 'orders', label: 'Orders', section: 'operations', badge: '86' },
    { id: 'reservations', label: 'Reservations', section: 'operations' },
    { id: 'warehouses', label: 'Warehouse Allocation', section: 'operations' },
    { id: 'shipments', label: 'Shipments', section: 'operations', badge: '42' },
    { id: 'reconciliation', label: 'Reconciliation', section: 'operations' },
    { id: 'reports', label: 'Reports', section: 'system' },
  ],
  Auditor: [
    { id: 'overview', label: 'Auditor Dashboard', section: 'core' },
    { id: 'inventory', label: 'Inventory History', section: 'core' },
    { id: 'movements', label: 'Stock Movements', section: 'operations' },
    { id: 'reconciliation', label: 'Reconciliation Reports', section: 'operations' },
    { id: 'audit-logs', label: 'Audit Logs', section: 'system' },
    { id: 'events', label: 'Event History', section: 'system' },
  ],
};

export function getRoleDashboardPath(role: DemoAuthRole): string {
  return ROLE_DASHBOARD_PATH[role];
}

export function getPathForRoleNav(role: DemoAuthRole, navId: NavId): string {
  const base = ROLE_BASE_PATH[role];
  if (navId === 'overview') return `${base}/dashboard`;
  return `${base}/${navId}`;
}

export function isPublicPath(pathname: string): boolean {
  const clean = pathname.split('?')[0];
  return (
    clean === '/' ||
    clean === '/login' ||
    clean === '/register' ||
    clean === '/activate-invite' ||
    clean === '/about' ||
    clean === '/modules' ||
    clean === '/pricing' ||
    clean === '/compare'
  );
}

export function resolveRoleRoute(
  role: DemoAuthRole,
  pathname: string
): {
  authorized: boolean;
  navId: NavId;
  canonicalPath: string;
} {
  const base = ROLE_BASE_PATH[role];
  const allowedItems = ROLE_NAV_ITEMS[role];
  const dashboardPath = ROLE_DASHBOARD_PATH[role];

  if (isPublicPath(pathname)) {
    return {
      authorized: true,
      navId: 'overview',
      canonicalPath: dashboardPath,
    };
  }

  if (!pathname.startsWith(`${base}/`) && pathname !== base) {
    return {
      authorized: false,
      navId: 'overview',
      canonicalPath: dashboardPath,
    };
  }

  const subSegment = pathname.slice(base.length).replace(/^\/+/, '');
  if (!subSegment || subSegment === 'dashboard') {
    return {
      authorized: true,
      navId: 'overview',
      canonicalPath: dashboardPath,
    };
  }

  if (role === 'Customer') {
    const customerTopSegments = new Set([
      'products',
      'cart',
      'checkout',
      'orders',
      'shipments',
      'saved-items',
      'notifications',
      'support',
      'profile',
      'addresses',
      'settings',
    ]);
    const top = subSegment.split('/')[0];
    if (customerTopSegments.has(top)) {
      return {
        authorized: true,
        navId: 'overview',
        canonicalPath: pathname,
      };
    }
  }

  const matched = allowedItems.find((item) => item.id === subSegment);
  if (!matched) {
    return {
      authorized: false,
      navId: 'overview',
      canonicalPath: dashboardPath,
    };
  }

  return {
    authorized: true,
    navId: matched.id,
    canonicalPath: getPathForRoleNav(role, matched.id),
  };
}
