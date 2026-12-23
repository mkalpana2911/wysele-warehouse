import { NextResponse } from 'next/server';
import {
  resolveFrontendOrigin,
  sendEmployeeActivationConfirmationEmail,
  sendOwnerActivationConfirmationEmail,
} from '../../../../../lib/emailService';
import { hashInviteToken, hashPassword } from '../../../../../lib/passwordHash';
import { loadSaasState, mutateSaasState } from '../../../../../lib/saasRepository';
import { enforceRateLimit } from '../../../../../lib/securityGuard';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawToken = searchParams.get('token')?.trim() ?? '';
  if (!rawToken) {
    return NextResponse.json(
      { error: 'Invitation token is required.' },
      { status: 400 }
    );
  }

  const tokenHash = hashInviteToken(rawToken);
  const { data } = await loadSaasState();

  const ownerTenant = data.tenants.find(
    (t) => t.ownerActivationTokenHash === tokenHash
  );
  if (ownerTenant) {
    if (ownerTenant.status === 'Rejected' || ownerTenant.approvalStatus !== 'Approved') {
      return NextResponse.json(
        { error: 'This warehouse registration is not approved for activation.' },
        { status: 403 }
      );
    }
    if (ownerTenant.ownerActivationStatus === 'ACCEPTED') {
      return NextResponse.json(
        { error: 'This owner activation link has already been used. Please sign in.' },
        { status: 409 }
      );
    }
    if (
      ownerTenant.ownerActivationExpiresAt &&
      Date.parse(ownerTenant.ownerActivationExpiresAt) <= Date.now()
    ) {
      await mutateSaasState((current) => ({
        ...current,
        tenants: current.tenants.map((t) =>
          t.id === ownerTenant.id
            ? { ...t, ownerActivationStatus: 'EXPIRED' }
            : t
        ),
      }));
      return NextResponse.json(
        { error: 'This owner activation link has expired. Request a new activation link.' },
        { status: 410 }
      );
    }

    const whNames = data.warehouses
      .filter((w) => w.tenantId === ownerTenant.id)
      .map((w) => `${w.name} (${w.code})`);

    return NextResponse.json({
      ok: true,
      kind: 'owner',
      employee: {
        fullName: ownerTenant.ownerName,
        email: ownerTenant.ownerEmail,
        roleName: 'Warehouse Owner',
        designation: 'Warehouse Owner',
        joiningDate: ownerTenant.registeredAt,
      },
      invitationStatus: ownerTenant.ownerActivationStatus ?? 'PENDING',
      inviteExpiresAt: ownerTenant.ownerActivationExpiresAt,
      tenantName: ownerTenant.businessName,
      warehouseNames: whNames.length > 0 ? whNames : [`${ownerTenant.businessName} Primary Hub`],
    });
  }

  const emp = data.employees.find((e) => e.inviteTokenHash === tokenHash);
  if (!emp) {
    return NextResponse.json(
      { error: 'Invalid or already used invitation link.' },
      { status: 404 }
    );
  }
  if (emp.invitationStatus === 'ACCEPTED') {
    return NextResponse.json(
      { error: 'This invitation has already been accepted. Please sign in on the login page.' },
      { status: 409 }
    );
  }
  if (emp.inviteExpiresAt && Date.parse(emp.inviteExpiresAt) <= Date.now()) {
    await mutateSaasState((current) => ({
      ...current,
      employees: current.employees.map((e) =>
        e.id === emp.id && e.tenantId === emp.tenantId
          ? { ...e, invitationStatus: 'EXPIRED' }
          : e
      ),
    }));
    return NextResponse.json(
      { error: 'This invitation link has expired. Ask your Warehouse Owner to resend it.' },
      { status: 410 }
    );
  }

  const tenant = data.tenants.find((t) => t.id === emp.tenantId);
  const warehouseNames = emp.allWarehouses
    ? ['All Company Warehouses']
    : data.warehouses
        .filter(
          (w) =>
            w.tenantId === emp.tenantId &&
            emp.assignedWarehouseIds.includes(w.id)
        )
        .map((w) => `${w.name} (${w.code})`);

  return NextResponse.json({
    ok: true,
    kind: 'employee',
    employee: {
      fullName: emp.fullName,
      email: emp.email,
      roleName: emp.roleName,
      designation: emp.designation || emp.roleName,
      joiningDate: emp.joiningDate ?? emp.createdAt,
    },
    invitationStatus: emp.invitationStatus ?? 'PENDING',
    inviteExpiresAt: emp.inviteExpiresAt,
    tenantName: tenant?.businessName ?? 'WareFlow Workspace',
    warehouseNames,
  });
}

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'employee-activate', 10, 60_000);
  if (limited) return limited;

  let body: {
    token?: string;
    password?: string;
    confirmPassword?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const rawToken = body.token?.trim() ?? '';
  const password = body.password ?? '';
  const confirmPassword = body.confirmPassword ?? '';

  if (!rawToken) {
    return NextResponse.json(
      { error: 'Invitation token is required.' },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: 'Password must be at least 8 characters.' },
      { status: 400 }
    );
  }
  if (confirmPassword && password !== confirmPassword) {
    return NextResponse.json(
      { error: 'Passwords do not match.' },
      { status: 400 }
    );
  }

  const tokenHash = hashInviteToken(rawToken);
  const { data } = await loadSaasState();
  const origin = resolveFrontendOrigin(request);

  const ownerTenant = data.tenants.find(
    (t) => t.ownerActivationTokenHash === tokenHash
  );
  if (ownerTenant) {
    if (ownerTenant.status === 'Rejected' || ownerTenant.approvalStatus !== 'Approved') {
      return NextResponse.json(
        { error: 'Cannot activate an unapproved or rejected warehouse.' },
        { status: 403 }
      );
    }
    if (ownerTenant.ownerActivationStatus === 'ACCEPTED') {
      return NextResponse.json(
        { error: 'This activation link has already been used. Please sign in.' },
        { status: 409 }
      );
    }
    if (
      ownerTenant.ownerActivationExpiresAt &&
      Date.parse(ownerTenant.ownerActivationExpiresAt) <= Date.now()
    ) {
      await mutateSaasState((current) => ({
        ...current,
        tenants: current.tenants.map((t) =>
          t.id === ownerTenant.id
            ? { ...t, ownerActivationStatus: 'EXPIRED' }
            : t
        ),
      }));
      return NextResponse.json(
        { error: 'This activation link has expired. Request a new activation email.' },
        { status: 410 }
      );
    }

    const passwordHash = hashPassword(password);
    const nowTs = new Date().toISOString().slice(0, 16).replace('T', ' ');
    await mutateSaasState((current) => ({
      ...current,
      tenants: current.tenants.map((t) =>
        t.id === ownerTenant.id
          ? {
              ...t,
              status: 'Active',
              ownerActivationStatus: 'ACCEPTED',
              ownerActivatedAt: nowTs,
              ownerActivationTokenHash: undefined,
              ownerActivationExpiresAt: undefined,
            }
          : t
      ),
      employees: current.employees.map((e) =>
        e.tenantId === ownerTenant.id && e.roleName === 'Warehouse Owner'
          ? {
              ...e,
              passwordHash,
              status: 'Active',
              invitationStatus: 'ACCEPTED',
              activatedAt: nowTs,
            }
          : e
      ),
      audits: [
        {
          id: `AUD-OWN-${Date.now().toString().slice(-4)}`,
          tenantId: ownerTenant.id,
          timestamp: nowTs,
          actorName: ownerTenant.ownerName,
          actorRole: 'Warehouse Owner',
          action: 'Owner Activated Account',
          module: 'Onboarding & Access',
          details: `${ownerTenant.ownerEmail} activated owner account via email link`,
        },
        ...current.audits,
      ],
    }));

    const primaryWh = data.warehouses.find((w) => w.tenantId === ownerTenant.id);
    const mailRes = await sendOwnerActivationConfirmationEmail({
      to: ownerTenant.ownerEmail,
      ownerName: ownerTenant.ownerName,
      businessName: ownerTenant.businessName,
      warehouseName: primaryWh?.name || `${ownerTenant.businessName} Primary Hub`,
      registrationId: ownerTenant.id,
      loginUrl: `${origin}/login`,
    });

    return NextResponse.json({
      ok: true,
      kind: 'owner',
      email: ownerTenant.ownerEmail,
      roleName: 'Warehouse Owner',
      tenantName: ownerTenant.businessName,
      emailSent: mailRes.ok,
    });
  }

  const emp = data.employees.find((e) => e.inviteTokenHash === tokenHash);
  if (!emp) {
    return NextResponse.json(
      { error: 'Invalid or already used invitation link.' },
      { status: 404 }
    );
  }
  if (emp.invitationStatus === 'ACCEPTED') {
    return NextResponse.json(
      { error: 'This invitation has already been accepted. Please sign in on the login page.' },
      { status: 409 }
    );
  }
  if (emp.inviteExpiresAt && Date.parse(emp.inviteExpiresAt) <= Date.now()) {
    await mutateSaasState((current) => ({
      ...current,
      employees: current.employees.map((e) =>
        e.id === emp.id && e.tenantId === emp.tenantId
          ? { ...e, invitationStatus: 'EXPIRED' }
          : e
      ),
    }));
    return NextResponse.json(
      { error: 'This invitation link has expired. Ask your Warehouse Owner to resend it.' },
      { status: 410 }
    );
  }

  const tenant = data.tenants.find((t) => t.id === emp.tenantId);
  if (!tenant || tenant.status !== 'Active') {
    return NextResponse.json(
      {
        error: `Cannot activate employee while company workspace is ${
          tenant?.status ?? 'inactive'
        }.`,
      },
      { status: 403 }
    );
  }

  const passwordHash = hashPassword(password);
  const nowTs = new Date().toISOString().slice(0, 16).replace('T', ' ');

  await mutateSaasState((current) => ({
    ...current,
    employees: current.employees.map((e) =>
      e.id === emp.id && e.tenantId === emp.tenantId
        ? {
            ...e,
            passwordHash,
            status: 'Active',
            invitationStatus: 'ACCEPTED',
            emailDeliveryStatus: 'SENT',
            emailDeliveryError: undefined,
            inviteTokenHash: undefined,
            inviteExpiresAt: undefined,
            activatedAt: nowTs,
          }
        : e
    ),
    audits: [
      {
        id: `AUD-T-${Date.now().toString().slice(-4)}`,
        tenantId: emp.tenantId,
        timestamp: nowTs,
        actorName: emp.fullName,
        actorRole: emp.roleName,
        action: 'Employee Activated Account',
        module: 'Employees & Access',
        details: `${emp.email} accepted email invitation and set password`,
      },
      ...current.audits,
    ],
  }));

  const warehouseSummary = emp.allWarehouses
    ? 'All Company Warehouses'
    : data.warehouses
        .filter(
          (w) =>
            w.tenantId === emp.tenantId &&
            emp.assignedWarehouseIds.includes(w.id)
        )
        .map((w) => `${w.name} (${w.code})`)
        .join(', ') || 'Assigned Warehouse';

  const confirmMail = await sendEmployeeActivationConfirmationEmail({
    to: emp.email,
    recipientName: emp.fullName,
    businessName: tenant.businessName,
    warehouseSummary,
    roleName: emp.roleName,
    loginUrl: `${origin}/login`,
  });

  return NextResponse.json({
    ok: true,
    kind: 'employee',
    email: emp.email,
    roleName: emp.roleName,
    tenantName: tenant.businessName,
    emailSent: confirmMail.ok,
  });
}
