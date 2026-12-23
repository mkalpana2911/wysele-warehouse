import { NextResponse } from 'next/server';
import {
  PLAN_PRICING,
  createDefaultRolesForTenant,
} from '../../../../data/mockSaasData';
import { requireSaasAuth, requireSaasRoles } from '../../../../lib/jwtAuth';
import {
  resolveFrontendOrigin,
  sendAdminNewRegistrationNotificationEmail,
  sendWarehouseRegistrationConfirmationEmail,
} from '../../../../lib/emailService';
import { hashPassword, stripTenantSecrets } from '../../../../lib/passwordHash';
import { loadSaasState, mutateSaasState } from '../../../../lib/saasRepository';
import { enforceRateLimit } from '../../../../lib/securityGuard';
import type { SubscriptionPlan, TenantAccount } from '../../../../types/saas';

const VALID_PLANS: SubscriptionPlan[] = ['Starter', 'Growth', 'Enterprise'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GST_REGEX = /^[A-Za-z0-9\-\/ ]{4,32}$/;
const PHONE_REGEX = /^[+0-9()\-\s]{7,20}$/;

export async function GET(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, ['SaaS Super Admin']);
  if (roleDeny) return roleDeny;

  const { data } = await loadSaasState();
  return NextResponse.json({ tenants: stripTenantSecrets(data.tenants) });
}

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'tenant-register', 10, 60_000);
  if (limited) return limited;

  let body: {
    businessName?: string;
    ownerName?: string;
    ownerEmail?: string;
    ownerPhone?: string;
    password?: string;
    country?: string;
    plan?: SubscriptionPlan;
    contractYears?: number;
    autoApprove?: boolean;
    isPublicRegistration?: boolean;
    agreementAccepted?: boolean;
    agreementVersion?: string;
    addressProofType?: string;
    addressProofFileName?: string;
    addressProofDataUrl?: string;
    registrationNumber?: string;
    businessAddress?: string;
    warehouseName?: string;
    warehouseCode?: string;
    warehouseCity?: string;
    warehouseState?: string;
    capacityUnits?: number;
    paymentStatus?: 'Paid' | 'Pending';
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    paidAt?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const businessName = body.businessName?.trim() ?? '';
  const ownerName = body.ownerName?.trim() ?? '';
  const ownerEmail = body.ownerEmail?.trim().toLowerCase() ?? '';
  const ownerPhone = body.ownerPhone?.trim() || '+91 98000 00000';
  const registrationNumber = body.registrationNumber?.trim() || undefined;
  const businessAddress = body.businessAddress?.trim() || undefined;
  const warehouseName = body.warehouseName?.trim() ?? '';
  const warehouseCity = body.warehouseCity?.trim() ?? '';
  const warehouseState = body.warehouseState?.trim() || 'Telangana';
  const capacityUnits =
    body.capacityUnits !== undefined ? Number(body.capacityUnits) : 5000;
  const plan = body.plan ?? 'Growth';
  const contractYears =
    body.contractYears !== undefined ? Math.round(Number(body.contractYears)) : 1;
  const isPublic = Boolean(body.isPublicRegistration);

  // Strict field & security validation
  if (businessName.length < 2 || businessName.length > 120) {
    return NextResponse.json(
      { error: 'Business name must be between 2 and 120 characters.' },
      { status: 400 }
    );
  }
  if (ownerName.length < 2 || ownerName.length > 100) {
    return NextResponse.json(
      { error: 'Owner full name must be between 2 and 100 characters.' },
      { status: 400 }
    );
  }
  if (!EMAIL_REGEX.test(ownerEmail)) {
    return NextResponse.json(
      { error: 'Please provide a valid work email address.' },
      { status: 400 }
    );
  }
  if (!VALID_PLANS.includes(plan)) {
    return NextResponse.json(
      { error: 'Invalid subscription plan selected.' },
      { status: 400 }
    );
  }
  if (ownerPhone && !PHONE_REGEX.test(ownerPhone)) {
    return NextResponse.json(
      { error: 'Please provide a valid phone number.' },
      { status: 400 }
    );
  }
  if (registrationNumber && !GST_REGEX.test(registrationNumber)) {
    return NextResponse.json(
      {
        error:
          'Registration / GST ID must be 4–32 alphanumeric characters (hyphens/slashes allowed).',
      },
      { status: 400 }
    );
  }
  if (
    !Number.isFinite(capacityUnits) ||
    capacityUnits < 100 ||
    capacityUnits > 10_000_000
  ) {
    return NextResponse.json(
      { error: 'Warehouse capacity must be between 100 and 10,000,000 units.' },
      { status: 400 }
    );
  }
  if (!Number.isFinite(contractYears) || contractYears < 1 || contractYears > 10) {
    return NextResponse.json(
      { error: 'Contract duration must be between 1 and 10 years.' },
      { status: 400 }
    );
  }
  if (isPublic && (!warehouseName || !warehouseCity)) {
    return NextResponse.json(
      { error: 'Primary warehouse name and city are required.' },
      { status: 400 }
    );
  }
  if (isPublic && (!body.addressProofFileName?.trim() || !body.addressProofDataUrl?.trim())) {
    return NextResponse.json(
      { error: 'Please upload an address proof document (PDF, PNG, or JPG).' },
      { status: 400 }
    );
  }
  if (isPublic && body.agreementAccepted !== true) {
    return NextResponse.json(
      {
        error:
          'You must accept the WareFlow SaaS Master Service Agreement before submitting.',
      },
      { status: 400 }
    );
  }
  const rawPassword = body.password ?? '';
  if (isPublic && rawPassword.length < 8) {
    return NextResponse.json(
      { error: 'Password must be at least 8 characters.' },
      { status: 400 }
    );
  }

  // Duplicate email check across tenants, employees, and customers
  const { data: currentData } = await loadSaasState();
  const duplicate = currentData.tenants.find(
    (t) => t.ownerEmail.trim().toLowerCase() === ownerEmail
  );
  const duplicateEmp = currentData.employees.find(
    (e) => e.email.trim().toLowerCase() === ownerEmail
  );
  const duplicateCust = (currentData.customers ?? []).find(
    (c) => c.email.trim().toLowerCase() === ownerEmail
  );
  if (duplicate || duplicateEmp || duplicateCust) {
    return NextResponse.json(
      {
        error: `An account with email "${ownerEmail}" is already registered${
          duplicate ? ` (${duplicate.status})` : ''
        }.`,
      },
      { status: 409 }
    );
  }

  // Public registrations can NEVER self-approve
  const allowAutoApprove = !isPublic && Boolean(body.autoApprove);
  const nowIso = new Date().toISOString();
  const today = nowIso.slice(0, 10);
  const nextRenewal = `${Number(today.slice(0, 4)) + contractYears}${today.slice(4)}`;

  let createdTenantId = '';
  let createdWarehouseName = warehouseName || `${businessName} Primary Hub`;

  const nextState = await mutateSaasState((current) => {
    const newTenantId = `TEN-${String(current.tenants.length + 1).padStart(3, '0')}`;
    createdTenantId = newTenantId;
    const newTenant: TenantAccount = {
      id: newTenantId,
      businessName,
      ownerName,
      ownerEmail,
      ownerPhone,
      country: body.country?.trim() || 'India',
      plan,
      monthlyPrice: PLAN_PRICING[plan].monthlyPrice,
      status: allowAutoApprove ? 'Active' : 'Pending Approval',
      approvalStatus: allowAutoApprove ? 'Approved' : 'Pending Approval',
      paymentStatus:
        body.paymentStatus ?? (body.razorpayPaymentId || allowAutoApprove ? 'Paid' : 'Pending'),
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId,
      razorpaySignature: body.razorpaySignature,
      paidAt: body.paidAt,
      registeredAt: today,
      renewalDate: nextRenewal,
      contractYears,
      registrationNumber,
      businessAddress,
      agreementAccepted: isPublic ? true : Boolean(body.agreementAccepted),
      agreementAcceptedAt:
        isPublic || body.agreementAccepted
          ? nowIso.slice(0, 16).replace('T', ' ')
          : undefined,
      agreementVersion:
        isPublic || body.agreementAccepted
          ? body.agreementVersion || 'MSA-v2.1'
          : undefined,
      agreementStatus: allowAutoApprove ? 'Auto-Approved' : 'Pending Signature',
      addressProofType: body.addressProofType?.trim() || undefined,
      addressProofFileName: body.addressProofFileName?.trim() || undefined,
      addressProofDataUrl: body.addressProofDataUrl?.trim() || undefined,
      addressProofUploadedAt:
        body.addressProofFileName?.trim()
          ? nowIso.slice(0, 16).replace('T', ' ')
          : undefined,
    };

    const defaultRoles = createDefaultRolesForTenant(newTenantId);
    const whId = `WH-${newTenantId.slice(-3)}-${Date.now().toString().slice(-3)}`;
    const hasInitialWarehouse = Boolean(warehouseName);

    return {
      ...current,
      tenants: [newTenant, ...current.tenants],
      roles: [...current.roles, ...defaultRoles],
      warehouses: hasInitialWarehouse
        ? [
            ...current.warehouses,
            {
              id: whId,
              tenantId: newTenantId,
              code:
                body.warehouseCode?.trim().toUpperCase() ||
                `${newTenantId}-WH-01`,
              name: warehouseName,
              city: warehouseCity || 'Hyderabad',
              state: warehouseState,
              address:
                businessAddress ||
                `${warehouseCity || 'Hyderabad'} Logistics Park`,
              zonesCount: 4,
              productCount: 0,
              employeeCount: 1,
              totalUnits: 0,
              reservedUnits: 0,
              lowStockCount: 0,
              pendingOrdersCount: 0,
              capacityUnits: Math.round(capacityUnits),
              status: allowAutoApprove ? 'Active' : 'Under Maintenance',
              registeredAt: today,
            },
          ]
        : current.warehouses,
      employees: [
        ...current.employees,
        {
          id: `EMP-${Date.now().toString().slice(-4)}`,
          tenantId: newTenantId,
          fullName: newTenant.ownerName,
          email: newTenant.ownerEmail,
          phone: newTenant.ownerPhone,
          roleId: defaultRoles[0].id,
          roleName: 'Warehouse Owner',
          passwordHash: rawPassword ? hashPassword(rawPassword) : undefined,
          assignedWarehouseIds: hasInitialWarehouse ? [whId] : [],
          allWarehouses: true,
          status: allowAutoApprove ? 'Active' : 'Invited',
          lastLogin: 'Never',
          createdAt: today,
        },
      ],
      audits: [
        {
          id: `AUD-${Date.now()}`,
          tenantId: newTenantId,
          timestamp: nowIso.slice(0, 16).replace('T', ' '),
          actorName: newTenant.ownerName,
          actorRole: isPublic ? 'Public Onboarding Applicant' : 'Super Admin',
          action: isPublic
            ? 'Submitted onboarding request & accepted MSA'
            : 'Created tenant workspace',
          module: 'Onboarding',
          details: `${newTenant.businessName} (${newTenant.plan})${
            newTenant.agreementAccepted ? ` · ${newTenant.agreementVersion}` : ''
          }`,
        },
        ...current.audits,
      ],
    };
  });

  const createdTenant = nextState.tenants.find((t) => t.id === createdTenantId);
  if (!allowAutoApprove && createdTenant) {
    const origin = resolveFrontendOrigin(request);
    const [ownerMail, adminMail] = await Promise.all([
      sendWarehouseRegistrationConfirmationEmail({
        to: createdTenant.ownerEmail,
        ownerName: createdTenant.ownerName,
        businessName: createdTenant.businessName,
        warehouseName: createdWarehouseName,
        registrationId: createdTenant.id,
        plan: createdTenant.plan,
      }),
      sendAdminNewRegistrationNotificationEmail({
        businessName: createdTenant.businessName,
        warehouseName: createdWarehouseName,
        registrationId: createdTenant.id,
        ownerName: createdTenant.ownerName,
        ownerEmail: createdTenant.ownerEmail,
        ownerPhone: createdTenant.ownerPhone,
        plan: createdTenant.plan,
        adminPortalUrl: `${origin}/saas-admin/owners`,
      }),
    ]);

    const sentTs = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const updatedState = await mutateSaasState((current) => ({
      ...current,
      tenants: current.tenants.map((t) =>
        t.id === createdTenantId
          ? {
              ...t,
              registrationEmailStatus: ownerMail.ok ? 'SENT' : 'FAILED',
              registrationEmailSentAt: ownerMail.ok ? sentTs : undefined,
              registrationEmailError: ownerMail.ok ? undefined : ownerMail.error,
              adminNotificationStatus: adminMail.ok ? 'SENT' : 'FAILED',
              adminNotificationSentAt: adminMail.ok ? sentTs : undefined,
              adminNotificationError: adminMail.ok ? undefined : adminMail.error,
            }
          : t
      ),
    }));

    return NextResponse.json(
      {
        ok: true,
        tenants: stripTenantSecrets(updatedState.tenants),
        emailDelivery: {
          ownerConfirmation: ownerMail,
          adminNotification: adminMail,
        },
      },
      { status: 201 }
    );
  }

  return NextResponse.json(
    { ok: true, tenants: stripTenantSecrets(nextState.tenants) },
    { status: 201 }
  );
}
