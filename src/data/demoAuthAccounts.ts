import type { DemoAccountDefinition, DemoSessionUser } from '../types/auth';
import type { SystemUser } from '../types/users';

const DEMO_SESSION_KEY = 'stockflow_demo_session';

export const DEMO_ACCOUNTS: DemoAccountDefinition[] = [
  {
    id: 'SAAS-001',
    name: 'Aarav Mehta',
    email: 'superadmin@wareflow.io',
    password: 'Super@123',
    role: 'SaaS Super Admin',
    assignedWarehouseId: null,
    assignedWarehouseCode: null,
    allWarehouses: true,
    tenantId: null,
    tenantName: 'WareFlow Platform',
    description: 'Platform-level SaaS Super Administrator.',
  },
];

const WAREHOUSE_CODES: Record<string, string> = {
  'wh-01': 'WH-HYD-001',
  'wh-02': 'WH-CHE-002',
  'wh-03': 'WH-BLR-003',
};

export type DemoAuthResult =
  | { ok: true; user: DemoSessionUser }
  | { ok: false; reason: string; blockedUser?: SystemUser };

export function authenticateDemoAccount(
  email: string,
  password: string,
  directoryUsers?: SystemUser[]
): DemoAuthResult {
  const normalizedEmail = email.trim().toLowerCase();
  const demoMatch = DEMO_ACCOUNTS.find(
    (acc) =>
      acc.email.toLowerCase() === normalizedEmail && acc.password === password
  );

  if (!demoMatch) {
    return {
      ok: false,
      reason:
        'Invalid email or password. Sign in with the Super Admin account.',
    };
  }

  // Check live user directory status & assignments if provided
  const liveRecord = directoryUsers?.find(
    (u) => u.email.toLowerCase() === normalizedEmail
  );

  if (liveRecord) {
    if (liveRecord.role === 'Customer') {
      return {
        ok: false,
        blockedUser: liveRecord,
        reason:
          'Customer Portal has been disabled. Please sign in as Software Admin, Warehouse Owner, or a Warehouse Employee.',
      };
    }
    if (liveRecord.status === 'Suspended') {
      return {
        ok: false,
        blockedUser: liveRecord,
        reason: `Account is Suspended${
          liveRecord.suspensionReason ? `: ${liveRecord.suspensionReason}` : '.'
        } Contact an Administrator.`,
      };
    }
    if (liveRecord.status === 'Inactive') {
      return {
        ok: false,
        blockedUser: liveRecord,
        reason:
          'Account is Inactive. An Administrator must activate this account before sign-in.',
      };
    }
    if (liveRecord.status === 'Pending Invitation') {
      return {
        ok: false,
        blockedUser: liveRecord,
        reason:
          'Account has a Pending Invitation. Complete invitation activation before signing in.',
      };
    }

    const firstWhId = liveRecord.assignedWarehouseIds[0] ?? null;
    return {
      ok: true,
      user: {
        id: liveRecord.id,
        name: liveRecord.fullName,
        email: liveRecord.email,
        role: liveRecord.role,
        assignedWarehouseId: liveRecord.allWarehousesAccess ? null : firstWhId,
        assignedWarehouseCode: liveRecord.allWarehousesAccess
          ? null
          : firstWhId
            ? WAREHOUSE_CODES[firstWhId] ?? firstWhId
            : null,
        allWarehouses: liveRecord.allWarehousesAccess,
      },
    };
  }

  return {
    ok: true,
    user: {
      id: demoMatch.id,
      name: demoMatch.name,
      email: demoMatch.email,
      role: demoMatch.role,
      assignedWarehouseId: demoMatch.assignedWarehouseId,
      assignedWarehouseCode: demoMatch.assignedWarehouseCode,
      allWarehouses: demoMatch.allWarehouses,
      tenantId: demoMatch.tenantId ?? null,
      tenantName: demoMatch.tenantName ?? null,
      roleId: demoMatch.roleId ?? null,
    },
  };
}

export function loadDemoSession(): DemoSessionUser | null {
  try {
    const raw =
      window.localStorage.getItem(DEMO_SESSION_KEY) ??
      window.sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoSessionUser;
    if (!parsed || !parsed.email || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDemoSession(
  user: DemoSessionUser,
  rememberMe = true
): void {
  try {
    window.localStorage.removeItem(DEMO_SESSION_KEY);
    window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    const serialized = JSON.stringify(user);
    if (rememberMe) {
      window.localStorage.setItem(DEMO_SESSION_KEY, serialized);
    } else {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, serialized);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearDemoSession(): void {
  try {
    window.localStorage.removeItem(DEMO_SESSION_KEY);
    window.sessionStorage.removeItem(DEMO_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
