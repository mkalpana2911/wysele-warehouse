import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  resolveFrontendOrigin,
  sendEmployeeInvitationEmail,
} from '../../../../lib/emailService';
import {
  requireSaasAuth,
  requireSaasRoles,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import { hashInviteToken, stripEmployeeSecrets } from '../../../../lib/passwordHash';
import { loadSaasState, mutateSaasState } from '../../../../lib/saasRepository';
import type { TenantEmployee } from '../../../../types/saas';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORBIDDEN_EMPLOYEE_ROLES = new Set([
  'SaaS Super Admin',
  'Warehouse Owner',
  'Customer',
  'Admin',
]);
const INVITE_TTL_MS = 72 * 60 * 60 * 1000;

function resolveAppOrigin(request: Request): string {
  return resolveFrontendOrigin(request);
}

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, [
    'SaaS Super Admin',
    'Warehouse Owner',
  ]);
  if (roleDeny) return roleDeny;

  const body = (await request.json()) as {
    tenantId?: string;
    employee?: Omit<
      TenantEmployee,
      'id' | 'tenantId' | 'createdAt' | 'lastLogin'
    >;
  };

  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;

  const emp = body.employee;
  const fullName = emp?.fullName?.trim() ?? '';
  const email = emp?.email?.trim().toLowerCase() ?? '';
  const phone = emp?.phone?.trim() ?? '';
  const joiningDate = emp?.joiningDate?.trim() ?? '';

  if (!tenantId || fullName.length < 2 || !EMAIL_REGEX.test(email) || phone.length < 7) {
    return NextResponse.json(
      { error: 'Valid full name, email, mobile number, and tenantId are required.' },
      { status: 400 }
    );
  }
  if (!joiningDate) {
    return NextResponse.json(
      { error: 'Joining date is required.' },
      { status: 400 }
    );
  }

  const { data: currentData } = await loadSaasState();
  const tenant = currentData.tenants.find((t) => t.id === tenantId);
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found.' }, { status: 404 });
  }

  const duplicateEmail =
    currentData.tenants.some((t) => t.ownerEmail.toLowerCase() === email) ||
    currentData.employees.some((e) => e.email.toLowerCase() === email) ||
    (currentData.customers ?? []).some((c) => c.email.toLowerCase() === email);
  if (duplicateEmail) {
    return NextResponse.json(
      { error: `Email "${email}" is already registered in WareFlow.` },
      { status: 409 }
    );
  }

  const tenantRoles = currentData.roles.filter((r) => r.tenantId === tenantId);
  const targetRole = tenantRoles.find((r) => r.id === emp?.roleId);
  if (!targetRole || FORBIDDEN_EMPLOYEE_ROLES.has(targetRole.name)) {
    return NextResponse.json(
      { error: 'Please select a valid tenant employee role.' },
      { status: 400 }
    );
  }

  const tenantWarehouses = currentData.warehouses.filter(
    (w) => w.tenantId === tenantId
  );
  const tenantWhIds = new Set(tenantWarehouses.map((w) => w.id));
  const allWarehouses = Boolean(emp?.allWarehouses);
  const requestedWhIds = (emp?.assignedWarehouseIds ?? []).filter((id) =>
    tenantWhIds.has(id)
  );
  if (!allWarehouses && requestedWhIds.length === 0) {
    return NextResponse.json(
      { error: 'Assign at least one warehouse belonging to your company.' },
      { status: 400 }
    );
  }

  const rawInviteToken = crypto.randomBytes(32).toString('hex');
  const inviteTokenHash = hashInviteToken(rawInviteToken);
  const nowIso = new Date().toISOString();
  const inviteExpiresAt = new Date(Date.now() + INVITE_TTL_MS).toISOString();
  const finalWhIds = allWarehouses
    ? tenantWarehouses.map((w) => w.id)
    : requestedWhIds;
  const newEmpId = `EMP-${Date.now().toString().slice(-4)}`;
  const designation = emp?.designation?.trim() || targetRole.name;
  const inviterName = auth.session.name || tenant.ownerName;

  await mutateSaasState((current) => ({
    ...current,
    employees: [
      ...current.employees,
      {
        ...emp,
        id: newEmpId,
        tenantId,
        fullName,
        email,
        phone,
        designation,
        roleId: targetRole.id,
        roleName: targetRole.name,
        assignedWarehouseIds: finalWhIds,
        allWarehouses,
        joiningDate,
        status: 'Invited',
        invitationStatus: 'PENDING',
        passwordHash: undefined,
        inviteTokenHash,
        inviteExpiresAt,
        invitedAt: nowIso.slice(0, 16).replace('T', ' '),
        createdAt: nowIso.slice(0, 10),
        lastLogin: 'Never',
      },
    ],
    audits: [
      {
        id: `AUD-T-${Date.now().toString().slice(-4)}`,
        tenantId,
        timestamp: nowIso.slice(0, 16).replace('T', ' '),
        actorName: auth.session.name,
        actorRole: auth.session.role,
        action: 'Employee Invited',
        module: 'Employees & Access',
        details: `Created invitation for ${fullName} (${email}) as ${targetRole.name}`,
      },
      ...current.audits,
    ],
  }));

  const whNames = allWarehouses
    ? 'All Company Warehouses'
    : tenantWarehouses
        .filter((w) => finalWhIds.includes(w.id))
        .map((w) => `${w.name} (${w.code})`)
        .join(', ');

  const activationUrl = `${resolveAppOrigin(request)}/activate-invite?token=${rawInviteToken}`;
  const invite = await sendEmployeeInvitationEmail({
    to: email,
    recipientName: fullName,
    businessName: tenant.businessName,
    inviterName,
    inviterEmail: auth.session.email,
    designation,
    roleName: targetRole.name,
    warehouseSummary: whNames || 'Assigned Warehouse',
    activationUrl,
    expiresAt: inviteExpiresAt,
  });

  if (!invite.ok) {
    console.error(
      `[WareFlow Employee Invite] Failed delivering invitation to ${email}:`,
      invite.error
    );
  }

  const sentTs = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const next = await mutateSaasState((current) => ({
    ...current,
    employees: current.employees.map((e) =>
      e.id === newEmpId && e.tenantId === tenantId
        ? {
            ...e,
            emailDeliveryStatus: invite.ok ? 'SENT' : 'FAILED',
            emailSentAt: invite.ok ? sentTs : undefined,
            emailDeliveryError: invite.ok ? undefined : invite.error,
          }
        : e
    ),
    audits: invite.ok
      ? current.audits
      : [
          {
            id: `AUD-ERR-${Date.now().toString().slice(-4)}`,
            tenantId,
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Employee Email Delivery Failed',
            module: 'Employees & Access',
            details: `Email to ${email} failed: ${invite.error}`,
          },
          ...current.audits,
        ],
  }));

  const scopedEmployees =
    auth.session.role === 'SaaS Super Admin'
      ? next.employees
      : next.employees.filter((e) => e.tenantId === tenantId);

  return NextResponse.json(
    {
      ok: true,
      emailSent: invite.ok,
      emailError: invite.error,
      missingConfig: invite.missingConfig,
      employee: stripEmployeeSecrets(
        scopedEmployees.filter((e) => e.id === newEmpId)
      )[0],
      employees: stripEmployeeSecrets(scopedEmployees),
      invite,
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, [
    'SaaS Super Admin',
    'Warehouse Owner',
  ]);
  if (roleDeny) return roleDeny;

  const body = (await request.json()) as {
    tenantId?: string;
    empId?: string;
    action?: 'toggleStatus' | 'updateAccess' | 'resendInvite';
    status?: TenantEmployee['status'];
    roleId?: string;
    assignedWarehouseIds?: string[];
    allWarehouses?: boolean;
  };

  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;
  if (!tenantId || !body.empId) {
    return NextResponse.json(
      { error: 'tenantId and empId are required.' },
      { status: 400 }
    );
  }

  const { data: currentData } = await loadSaasState();
  const targetEmp = currentData.employees.find(
    (e) => e.id === body.empId && e.tenantId === tenantId
  );
  if (!targetEmp) {
    return NextResponse.json({ error: 'Employee not found.' }, { status: 404 });
  }
  const tenant = currentData.tenants.find((t) => t.id === tenantId);
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found.' }, { status: 404 });
  }

  if (body.action === 'resendInvite') {
    if (
      targetEmp.invitationStatus === 'ACCEPTED' ||
      (targetEmp.status === 'Active' && Boolean(targetEmp.passwordHash))
    ) {
      return NextResponse.json(
        {
          error:
            'Employee has already accepted the invitation and activated their account.',
        },
        { status: 409 }
      );
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const inviteTokenHash = hashInviteToken(rawToken);
    const inviteExpiresAt = new Date(Date.now() + INVITE_TTL_MS).toISOString();
    const nowTs = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const designation = targetEmp.designation?.trim() || targetEmp.roleName;
    const inviterName = auth.session.name || tenant.ownerName;

    await mutateSaasState((current) => ({
      ...current,
      employees: current.employees.map((e) =>
        e.id === targetEmp.id && e.tenantId === tenantId
          ? {
              ...e,
              status: e.passwordHash ? e.status : 'Invited',
              invitationStatus: 'PENDING',
              inviteTokenHash,
              inviteExpiresAt,
              invitedAt: nowTs,
            }
          : e
      ),
    }));

    const tenantWarehouses = currentData.warehouses.filter(
      (w) => w.tenantId === tenantId
    );
    const whNames = targetEmp.allWarehouses
      ? 'All Company Warehouses'
      : tenantWarehouses
          .filter((w) => targetEmp.assignedWarehouseIds.includes(w.id))
          .map((w) => `${w.name} (${w.code})`)
          .join(', ');

    const activationUrl = `${resolveAppOrigin(request)}/activate-invite?token=${rawToken}`;
    const invite = await sendEmployeeInvitationEmail({
      to: targetEmp.email,
      recipientName: targetEmp.fullName,
      businessName: tenant.businessName,
      inviterName,
      inviterEmail: auth.session.email,
      designation,
      roleName: targetEmp.roleName,
      warehouseSummary: whNames || 'Assigned Warehouse',
      activationUrl,
      expiresAt: inviteExpiresAt,
    });

    if (!invite.ok) {
      console.error(
        `[WareFlow Employee Invite] Failed resending invitation to ${targetEmp.email}:`,
        invite.error
      );
    }

    const sentTs = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const next = await mutateSaasState((current) => ({
      ...current,
      employees: current.employees.map((e) =>
        e.id === targetEmp.id && e.tenantId === tenantId
          ? {
              ...e,
              emailDeliveryStatus: invite.ok ? 'SENT' : 'FAILED',
              emailSentAt: invite.ok ? sentTs : undefined,
              emailDeliveryError: invite.ok ? undefined : invite.error,
            }
          : e
      ),
      audits: [
        {
          id: `AUD-T-${Date.now().toString().slice(-4)}`,
          tenantId,
          timestamp: nowTs,
          actorName: auth.session.name,
          actorRole: auth.session.role,
          action: invite.ok ? 'Invitation Resent' : 'Invitation Resend Failed',
          module: 'Employees & Access',
          details: invite.ok
            ? `Resent activation invitation to ${targetEmp.email} via ${invite.deliveredVia}`
            : `Failed resending invitation to ${targetEmp.email}: ${invite.error}`,
        },
        ...current.audits,
      ],
    }));

    const scopedEmployees =
      auth.session.role === 'SaaS Super Admin'
        ? next.employees
        : next.employees.filter((e) => e.tenantId === tenantId);

    return NextResponse.json({
      ok: true,
      emailSent: invite.ok,
      emailError: invite.error,
      missingConfig: invite.missingConfig,
      employees: stripEmployeeSecrets(scopedEmployees),
      invite,
    });
  }

  if (body.action === 'updateAccess') {
    const tenantRoles = currentData.roles.filter((r) => r.tenantId === tenantId);
    const tenantWhIds = new Set(
      currentData.warehouses
        .filter((w) => w.tenantId === tenantId)
        .map((w) => w.id)
    );

    let nextRoleId = targetEmp.roleId;
    let nextRoleName = targetEmp.roleName;
    if (body.roleId && targetEmp.roleName !== 'Warehouse Owner') {
      const matchedRole = tenantRoles.find((r) => r.id === body.roleId);
      if (!matchedRole || FORBIDDEN_EMPLOYEE_ROLES.has(matchedRole.name)) {
        return NextResponse.json(
          { error: 'Invalid role selected for employee.' },
          { status: 400 }
        );
      }
      nextRoleId = matchedRole.id;
      nextRoleName = matchedRole.name;
    }

    const nextAllWh =
      body.allWarehouses !== undefined
        ? body.allWarehouses
        : targetEmp.allWarehouses;
    const nextWhIds =
      body.assignedWarehouseIds !== undefined
        ? body.assignedWarehouseIds.filter((id) => tenantWhIds.has(id))
        : targetEmp.assignedWarehouseIds;

    if (!nextAllWh && nextWhIds.length === 0) {
      return NextResponse.json(
        { error: 'Select at least one company warehouse or All Warehouses.' },
        { status: 400 }
      );
    }

    const nextStatus =
      body.status && targetEmp.roleName !== 'Warehouse Owner'
        ? body.status
        : targetEmp.status;
    if (nextStatus === 'Active' && !targetEmp.passwordHash) {
      return NextResponse.json(
        {
          error:
            'Employee must activate via email invitation and create a password before status can be set to Active.',
        },
        { status: 400 }
      );
    }

    const nowTs = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const next = await mutateSaasState((current) => ({
      ...current,
      employees: current.employees.map((e) =>
        e.id === targetEmp.id && e.tenantId === tenantId
          ? {
              ...e,
              roleId: nextRoleId,
              roleName: nextRoleName,
              allWarehouses: nextAllWh,
              assignedWarehouseIds: nextAllWh
                ? Array.from(tenantWhIds)
                : nextWhIds,
              status: nextStatus,
            }
          : e
      ),
      audits: [
        {
          id: `AUD-T-${Date.now().toString().slice(-4)}`,
          tenantId,
          timestamp: nowTs,
          actorName: auth.session.name,
          actorRole: auth.session.role,
          action: 'Employee Access Updated',
          module: 'Employees & Access',
          details: `Updated ${targetEmp.fullName}: Role ${nextRoleName}, Status ${nextStatus}`,
        },
        ...current.audits,
      ],
    }));

    const scopedEmployees =
      auth.session.role === 'SaaS Super Admin'
        ? next.employees
        : next.employees.filter((e) => e.tenantId === tenantId);
    return NextResponse.json({
      ok: true,
      employees: stripEmployeeSecrets(scopedEmployees),
    });
  }

  // Default: toggleStatus
  if (targetEmp.roleName === 'Warehouse Owner') {
    return NextResponse.json(
      { error: 'Warehouse Owner status is managed by Super Admin tenant approval.' },
      { status: 400 }
    );
  }
  if (targetEmp.status === 'Invited' && !targetEmp.passwordHash) {
    return NextResponse.json(
      {
        error:
          'Employee has not completed email invitation activation yet. Resend the invitation instead.',
      },
      { status: 400 }
    );
  }

  const next = await mutateSaasState((current) => ({
    ...current,
    employees: current.employees.map((e) =>
      e.id === targetEmp.id && e.tenantId === tenantId
        ? { ...e, status: e.status === 'Active' ? 'Inactive' : 'Active' }
        : e
    ),
  }));

  const scopedEmployees =
    auth.session.role === 'SaaS Super Admin'
      ? next.employees
      : next.employees.filter((e) => e.tenantId === tenantId);
  return NextResponse.json({
    ok: true,
    employees: stripEmployeeSecrets(scopedEmployees),
  });
}
