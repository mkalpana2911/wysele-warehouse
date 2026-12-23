import { NextResponse } from 'next/server';
import { DEMO_ACCOUNTS } from '../../../../../data/demoAuthAccounts';
import {
  setSessionCookie,
  signAgreementToken,
  signJwt,
} from '../../../../../lib/jwtAuth';
import { verifyPassword } from '../../../../../lib/passwordHash';
import { loadSaasState, mutateSaasState } from '../../../../../lib/saasRepository';
import { enforceRateLimit } from '../../../../../lib/securityGuard';
import type { DemoAuthRole } from '../../../../../types/auth';

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'auth-login', 15, 60_000);
  if (limited) return limited;

  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const email = body.email?.trim().toLowerCase() ?? '';
  const password = body.password ?? '';
  if (!email || !password) {
    return NextResponse.json(
      { error: 'Email and password are required.' },
      { status: 400 }
    );
  }

  // 1) Configured Super Admin account
  const adminMatch = DEMO_ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === email && acc.password === password
  );
  if (adminMatch) {
    const token = signJwt({
      sub: adminMatch.id,
      name: adminMatch.name,
      email: adminMatch.email,
      role: adminMatch.role,
      tenantId: adminMatch.tenantId ?? null,
      assignedWarehouseId: adminMatch.assignedWarehouseId,
      allWarehouses: adminMatch.allWarehouses,
    });
    const res = NextResponse.json({
      ok: true,
      token,
      user: {
        id: adminMatch.id,
        name: adminMatch.name,
        email: adminMatch.email,
        role: adminMatch.role,
        tenantId: adminMatch.tenantId ?? null,
        tenantName: adminMatch.tenantName ?? null,
        assignedWarehouseId: adminMatch.assignedWarehouseId,
        assignedWarehouseCode: adminMatch.assignedWarehouseCode,
        allWarehouses: adminMatch.allWarehouses,
      },
    });
    setSessionCookie(res, token);
    return res;
  }

  // 2) Load fresh state from database for tenant owners, employees & customers
  const { data } = await loadSaasState();

  const emp = data.employees.find((e) => e.email.toLowerCase() === email);
  if (emp) {
    if (emp.status === 'Invited' && !emp.passwordHash && emp.roleName !== 'Warehouse Owner') {
      return NextResponse.json(
        {
          code: 'INVITE_PENDING',
          error:
            'Your account has not been activated yet. Please open the invitation link sent to your email to create your password.',
        },
        { status: 403 }
      );
    }

    if (!emp.passwordHash || !verifyPassword(password, emp.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const tenant = data.tenants.find((t) => t.id === emp.tenantId);
    if (!tenant) {
      return NextResponse.json(
        { error: 'No tenant workspace is associated with this account.' },
        { status: 403 }
      );
    }

    if (tenant.status === 'Rejected' || tenant.approvalStatus === 'Rejected') {
      return NextResponse.json(
        {
          code: 'REJECTED',
          error: `Your company registration was rejected.${
            tenant.statusReason ? ` Reason: ${tenant.statusReason}` : ''
          }`,
        },
        { status: 403 }
      );
    }

    if (tenant.status === 'Suspended') {
      return NextResponse.json(
        {
          code: 'SUSPENDED',
          error: `Your workspace is currently suspended.${
            tenant.statusReason
              ? ` Reason: ${tenant.statusReason}`
              : ' Please contact the WareFlow SaaS Administrator.'
          }`,
        },
        { status: 403 }
      );
    }

    if (tenant.status === 'Inactive') {
      return NextResponse.json(
        {
          code: 'INACTIVE',
          error:
            'Your workspace is currently inactive. Please contact the WareFlow SaaS Administrator to reactivate it.',
        },
        { status: 403 }
      );
    }

    const isOwnerAwaitingSignature =
      emp.roleName === 'Warehouse Owner' &&
      tenant.agreementStatus === 'Sent to Owner' &&
      tenant.status !== 'Active';

    if (isOwnerAwaitingSignature) {
      const signingToken = signAgreementToken({
        sub: emp.id,
        name: emp.fullName,
        email: emp.email,
        tenantId: tenant.id,
      });
      return NextResponse.json(
        {
          code: 'PENDING_SIGNATURE',
          error:
            'Super Admin has approved your company and sent the service agreement. Please complete your digital signature to activate login.',
          signingToken,
          pendingTenant: tenant,
        },
        { status: 403 }
      );
    }

    if (tenant.status === 'Pending Approval') {
      return NextResponse.json(
        {
          code: 'PENDING_APPROVAL',
          error:
            'Your company registration is pending Super Admin approval. You can sign in once your workspace is approved.',
        },
        { status: 403 }
      );
    }

    if (emp.status !== 'Active') {
      return NextResponse.json(
        {
          code: 'ACCOUNT_INACTIVE',
          error: `Your account is currently ${emp.status}. Contact your Warehouse Owner or Administrator.`,
        },
        { status: 403 }
      );
    }

    const loginTs = new Date().toISOString().slice(0, 16).replace('T', ' ');
    await mutateSaasState((current) => ({
      ...current,
      employees: current.employees.map((e) =>
        e.id === emp.id ? { ...e, lastLogin: loginTs } : e
      ),
    }));

    const mappedRole = (emp.roleName as DemoAuthRole) || 'Warehouse Operator';
    const assignedWarehouseIds = emp.allWarehouses
      ? []
      : emp.assignedWarehouseIds;
    const assignedWarehouseId = emp.allWarehouses
      ? null
      : assignedWarehouseIds[0] ?? null;
    const primaryWarehouse = assignedWarehouseId
      ? data.warehouses.find(
          (w) => w.id === assignedWarehouseId && w.tenantId === emp.tenantId
        )
      : undefined;

    const token = signJwt({
      sub: emp.id,
      name: emp.fullName,
      email: emp.email,
      role: mappedRole,
      tenantId: emp.tenantId,
      assignedWarehouseId,
      assignedWarehouseIds,
      allWarehouses: emp.allWarehouses,
    });
    const res = NextResponse.json({
      ok: true,
      token,
      user: {
        id: emp.id,
        name: emp.fullName,
        email: emp.email,
        role: mappedRole,
        roleId: emp.roleId,
        tenantId: emp.tenantId,
        tenantName: tenant.businessName,
        assignedWarehouseId,
        assignedWarehouseCode: primaryWarehouse?.code ?? null,
        assignedWarehouseIds,
        allWarehouses: emp.allWarehouses,
      },
    });
    setSessionCookie(res, token);
    return res;
  }

  // 3) Customer Portal login disabled
  const customer = (data.customers ?? []).find(
    (c) => c.email.toLowerCase() === email
  );
  if (customer) {
    return NextResponse.json(
      {
        code: 'CUSTOMER_DISABLED',
        error:
          'Customer login has been removed. Please sign in with a Warehouse Owner, Employee, or Super Admin account.',
      },
      { status: 403 }
    );
  }

  return NextResponse.json(
    { error: 'Invalid email or password.' },
    { status: 401 }
  );
}
