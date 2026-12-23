import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { PLAN_PRICING } from '../../../../../data/mockSaasData';
import {
  resolveFrontendOrigin,
  sendWarehouseApprovalEmail,
  sendWarehouseRejectionEmail,
  type InvitationDeliveryResult,
} from '../../../../../lib/emailService';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
  verifyAgreementToken,
} from '../../../../../lib/jwtAuth';
import {
  stripEmployeeSecrets,
  stripTenantSecrets,
} from '../../../../../lib/passwordHash';
import { loadSaasState, mutateSaasState } from '../../../../../lib/saasRepository';
import type { SubscriptionPlan, TenantStatus } from '../../../../../types/saas';

const VALID_PLANS: SubscriptionPlan[] = ['Starter', 'Growth', 'Enterprise'];
const VALID_STATUSES: TenantStatus[] = [
  'Active',
  'Pending Approval',
  'Suspended',
  'Rejected',
  'Inactive',
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await context.params;
  let body: {
    action?:
      | 'approve'
      | 'status'
      | 'plan'
      | 'markPaid'
      | 'sendAgreement'
      | 'signAgreement'
      | 'requestMissingDetails'
      | 'resendOwnerActivation'
      | 'updateProfile';
    businessName?: string;
    ownerName?: string;
    ownerEmail?: string;
    ownerPhone?: string;
    country?: string;
    registrationNumber?: string;
    businessAddress?: string;
    status?: TenantStatus;
    plan?: SubscriptionPlan;
    reason?: string;
    reviewedBy?: string;
    signerName?: string;
    signatureType?: 'drawn' | 'typed';
    signatureData?: string;
    thumbData?: string;
    agreementVersion?: string;
    adminSignerName?: string;
    adminSignatureData?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  // Allow owner digital signature via either an active session or scoped signing token.
  const signingSession =
    body.action === 'signAgreement'
      ? verifyAgreementToken(request, tenantId)
      : null;

  if (!signingSession) {
    const auth = requireSaasAuth(request);
    if (!auth.ok) return auth.response;
    const scope = resolveAuthorizedTenantId(auth.session, tenantId);
    if (!scope.ok) return scope.response;

    if (
      body.action !== 'signAgreement' &&
      body.action !== 'resendOwnerActivation' &&
      auth.session.role !== 'SaaS Super Admin'
    ) {
      return NextResponse.json(
        { error: 'Forbidden: Super Admin permission required.' },
        { status: 403 }
      );
    }
    if (
      body.action === 'resendOwnerActivation' &&
      auth.session.role !== 'SaaS Super Admin' &&
      auth.session.role !== 'Warehouse Owner'
    ) {
      return NextResponse.json(
        { error: 'Forbidden: Owner or Super Admin permission required.' },
        { status: 403 }
      );
    }
  }

  const { data } = await loadSaasState();
  const target = data.tenants.find((t) => t.id === tenantId);
  if (!target) {
    return NextResponse.json({ error: 'Tenant not found.' }, { status: 404 });
  }

  if (body.action === 'status') {
    if (!body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: 'Invalid target status.' },
        { status: 400 }
      );
    }
    if (
      (body.status === 'Rejected' || body.status === 'Suspended') &&
      (!body.reason || body.reason.trim().length < 5)
    ) {
      return NextResponse.json(
        {
          error: `A clear reason (at least 5 characters) is required when marking a tenant as ${body.status}.`,
        },
        { status: 400 }
      );
    }
  }

  if (body.action === 'plan' && (!body.plan || !VALID_PLANS.includes(body.plan))) {
    return NextResponse.json(
      { error: 'Invalid subscription plan.' },
      { status: 400 }
    );
  }

  if (body.action === 'requestMissingDetails') {
    if (!body.reason || body.reason.trim().length < 5) {
      return NextResponse.json(
        {
          error:
            'Please specify which details or documents are missing (at least 5 characters).',
        },
        { status: 400 }
      );
    }
  }

  if (body.action === 'signAgreement') {
    if (!body.signerName?.trim() || !body.signatureData?.trim()) {
      return NextResponse.json(
        { error: 'Signer name and digital signature are required.' },
        { status: 400 }
      );
    }
  }

  if (body.action === 'resendOwnerActivation') {
    if (target.status === 'Rejected' || target.approvalStatus === 'Rejected') {
      return NextResponse.json(
        { error: 'Cannot send activation link for a rejected warehouse.' },
        { status: 403 }
      );
    }
    if (target.ownerActivationStatus === 'ACCEPTED') {
      return NextResponse.json(
        { error: 'Warehouse Owner account is already activated.' },
        { status: 409 }
      );
    }
  }

  const nowDate = new Date();
  const nowIso = nowDate.toISOString();
  const nowTs = nowIso.slice(0, 16).replace('T', ' ');
  const reviewer = body.reviewedBy?.trim() || 'Super Admin';
  const cleanReason = body.reason?.trim() || undefined;

  const next = await mutateSaasState((current) => {
    let auditAction = '';
    let auditDetails = '';

    const updatedTenants = current.tenants.map((t) => {
      if (t.id !== tenantId) return t;
      if (body.action === 'approve') {
        auditAction = 'Approved tenant onboarding';
        auditDetails = `${t.businessName} activated on ${t.plan} plan`;
        return {
          ...t,
          status: 'Active' as TenantStatus,
          approvalStatus: 'Approved' as const,
          agreementStatus: 'Auto-Approved' as const,
          paymentStatus: 'Paid' as const,
          statusReason: undefined,
          missingDetailsRequested: false,
          missingDetailsMessage: undefined,
          reviewedBy: reviewer,
          reviewedAt: nowTs,
          approvedAt: t.approvedAt ?? nowIso,
          ownerActivationTokenHash: undefined,
          ownerActivationExpiresAt: undefined,
          ownerActivationStatus: 'ACCEPTED' as const,
          ownerActivatedAt: t.ownerActivatedAt ?? nowTs,
        };
      }
      if (body.action === 'resendOwnerActivation') {
        auditAction = 'Resent owner approval email';
        auditDetails = `${t.businessName} · Approval sign-in email resent to ${t.ownerEmail}`;
        return t;
      }
      if (body.action === 'updateProfile') {
        const nextPlan = body.plan && VALID_PLANS.includes(body.plan) ? body.plan : t.plan;
        auditAction = 'Updated owner workspace profile';
        auditDetails = `${body.businessName?.trim() || t.businessName} profile updated by ${reviewer}`;
        return {
          ...t,
          businessName: body.businessName?.trim() || t.businessName,
          ownerName: body.ownerName?.trim() || t.ownerName,
          ownerEmail: body.ownerEmail?.trim().toLowerCase() || t.ownerEmail,
          ownerPhone: body.ownerPhone?.trim() || t.ownerPhone,
          country: body.country?.trim() || t.country,
          plan: nextPlan,
          monthlyPrice: PLAN_PRICING[nextPlan].monthlyPrice,
          registrationNumber: body.registrationNumber?.trim() || t.registrationNumber,
          businessAddress: body.businessAddress?.trim() || t.businessAddress,
        };
      }
      if (body.action === 'requestMissingDetails') {
        auditAction = 'Resent to owner for missing details';
        auditDetails = `${t.businessName} · Kept Pending Approval (not rejected). Requested: ${cleanReason}`;
        return {
          ...t,
          status: 'Pending Approval' as TenantStatus,
          approvalStatus: 'Pending Approval' as const,
          missingDetailsRequested: true,
          missingDetailsMessage: cleanReason,
          missingDetailsRequestedAt: nowTs,
          missingDetailsRequestedBy: reviewer,
          reviewedBy: reviewer,
          reviewedAt: nowTs,
        };
      }
      if (body.action === 'status' && body.status) {
        auditAction = `Changed tenant status to ${body.status}`;
        auditDetails = `${t.businessName}${cleanReason ? ` · Reason: ${cleanReason}` : ''}`;
        const isActivating = body.status === 'Active';
        const isRejecting = body.status === 'Rejected';
        return {
          ...t,
          status: body.status,
          approvalStatus:
            isActivating
              ? ('Approved' as const)
              : isRejecting
              ? ('Rejected' as const)
              : body.status === 'Pending Approval'
              ? ('Pending Approval' as const)
              : t.approvalStatus,
          statusReason:
            isActivating ? undefined : cleanReason ?? t.statusReason,
          reviewedBy: reviewer,
          reviewedAt: nowTs,
          approvedAt: isActivating ? (t.approvedAt ?? nowIso) : t.approvedAt,
          ownerActivationTokenHash: undefined,
          ownerActivationExpiresAt: undefined,
          ownerActivationStatus: isRejecting
            ? undefined
            : isActivating
            ? ('ACCEPTED' as const)
            : t.ownerActivationStatus,
          ownerActivatedAt: isActivating
            ? (t.ownerActivatedAt ?? nowTs)
            : t.ownerActivatedAt,
        };
      }
      if (body.action === 'plan' && body.plan) {
        auditAction = `Changed plan to ${body.plan}`;
        auditDetails = `${t.businessName} switched from ${t.plan} to ${body.plan}`;
        return {
          ...t,
          plan: body.plan,
          monthlyPrice: PLAN_PRICING[body.plan].monthlyPrice,
        };
      }
      if (body.action === 'markPaid') {
        auditAction = 'Marked subscription paid';
        auditDetails = `${t.businessName} payment confirmed`;
        return { ...t, paymentStatus: 'Paid' as const };
      }
      if (body.action === 'sendAgreement') {
        const version = body.agreementVersion || t.agreementVersion || 'MSA-v2.1';
        const docId = t.agreementDocumentId || `AGR-${t.id}-${version}`;
        const adminSigner = body.adminSignerName?.trim() || reviewer;
        auditAction = 'Super Admin signed & sent agreement to owner';
        auditDetails = `${t.businessName} · Document ${docId} signed by ${adminSigner} and dispatched to ${t.ownerEmail}`;
        return {
          ...t,
          approvalStatus: 'Approved' as const,
          agreementVersion: version,
          agreementDocumentId: docId,
          agreementStatus: 'Sent to Owner' as const,
          agreementSentAt: nowTs,
          adminSignerName: adminSigner,
          adminSignatureData: body.adminSignatureData || t.adminSignatureData,
          adminSignedAt: nowTs,
          reviewedBy: adminSigner,
          reviewedAt: nowTs,
        };
      }
      if (body.action === 'signAgreement') {
        const version = body.agreementVersion || t.agreementVersion || 'MSA-v2.1';
        const docId = t.agreementDocumentId || `AGR-${t.id}-${version}`;
        const signerName = body.signerName!.trim();
        const verifyHash = crypto
          .createHash('sha256')
          .update(`${docId}|${signerName}|${nowTs}|${t.ownerEmail}`)
          .digest('hex')
          .slice(0, 16)
          .toUpperCase();

        auditAction = 'Owner signed agreement · auto-approved & activated workspace';
        auditDetails = `${t.businessName} signed by ${signerName} (${body.signatureType ?? 'drawn'})${
          body.thumbData ? ' + thumb impression attached' : ''
        } · Hash ${verifyHash}`;

        return {
          ...t,
          status: 'Active' as TenantStatus,
          approvalStatus: 'Approved' as const,
          paymentStatus: 'Paid' as const,
          statusReason: undefined,
          agreementAccepted: true,
          agreementAcceptedAt: nowTs,
          agreementVersion: version,
          agreementDocumentId: docId,
          agreementStatus: 'Auto-Approved' as const,
          agreementSignerName: signerName,
          agreementSignatureType: body.signatureType ?? 'drawn',
          agreementSignatureData: body.signatureData,
          agreementThumbData: body.thumbData || undefined,
          agreementVerificationHash: verifyHash,
          reviewedBy: t.reviewedBy || 'Auto-Approval Compliance Engine',
          reviewedAt: nowTs,
        };
      }
      return t;
    });

    const shouldActivate =
      body.action === 'approve' ||
      body.action === 'signAgreement' ||
      (body.action === 'status' && body.status === 'Active');
    const shouldDeactivate =
      body.action === 'status' &&
      (body.status === 'Suspended' ||
        body.status === 'Rejected' ||
        body.status === 'Inactive');

    const updatedWarehouses = shouldActivate
      ? current.warehouses.map((w) =>
          w.tenantId === tenantId ? { ...w, status: 'Active' as const } : w
        )
      : shouldDeactivate
      ? current.warehouses.map((w) =>
          w.tenantId === tenantId ? { ...w, status: 'Inactive' as const } : w
        )
      : current.warehouses;

    const updatedEmployees = shouldActivate
      ? current.employees.map((e) =>
          e.tenantId === tenantId && e.roleName === 'Warehouse Owner'
            ? { ...e, status: 'Active' as const }
            : e
        )
      : shouldDeactivate
      ? current.employees.map((e) =>
          e.tenantId === tenantId && e.roleName === 'Warehouse Owner'
            ? { ...e, status: 'Inactive' as const }
            : e
        )
      : current.employees;

    return {
      ...current,
      tenants: updatedTenants,
      warehouses: updatedWarehouses,
      employees: updatedEmployees,
      audits: auditAction
        ? [
            {
              id: `AUD-${Date.now()}`,
              tenantId,
              timestamp: nowTs,
              actorName:
                body.action === 'signAgreement'
                  ? body.signerName?.trim() || target.ownerName
                  : reviewer,
              actorRole:
                body.action === 'signAgreement'
                  ? 'Warehouse Owner (Digital Signer)'
                  : 'Super Admin',
              action: auditAction,
              module: 'Agreements & Compliance',
              details: auditDetails,
              reason: cleanReason,
            },
            ...current.audits,
          ]
        : current.audits,
    };
  });

  const updatedTenant = next.tenants.find((t) => t.id === tenantId) ?? target;
  const primaryWarehouse = next.warehouses.find((w) => w.tenantId === tenantId);
  const warehouseName = primaryWarehouse?.name || `${updatedTenant.businessName} Primary Hub`;
  const origin = resolveFrontendOrigin(request);

  let emailResult: InvitationDeliveryResult | null = null;
  if (
    body.action === 'approve' ||
    body.action === 'resendOwnerActivation' ||
    (body.action === 'status' && body.status === 'Active')
  ) {
    emailResult = await sendWarehouseApprovalEmail({
      to: updatedTenant.ownerEmail,
      ownerName: updatedTenant.ownerName,
      businessName: updatedTenant.businessName,
      warehouseName,
      registrationId: updatedTenant.id,
      loginUrl: `${origin}/login`,
      reviewedBy: reviewer,
    });
  } else if (body.action === 'status' && body.status === 'Rejected') {
    emailResult = await sendWarehouseRejectionEmail({
      to: updatedTenant.ownerEmail,
      ownerName: updatedTenant.ownerName,
      businessName: updatedTenant.businessName,
      warehouseName,
      registrationId: updatedTenant.id,
      reason:
        cleanReason ||
        updatedTenant.statusReason ||
        'Registration did not meet verification requirements.',
      registerUrl: `${origin}/register`,
    });
  }

  let finalState = next;
  if (emailResult) {
    const sentTs = new Date().toISOString().slice(0, 16).replace('T', ' ');
    finalState = await mutateSaasState((current) => ({
      ...current,
      tenants: current.tenants.map((t) =>
        t.id === tenantId
          ? {
              ...t,
              decisionEmailStatus: emailResult.ok ? 'SENT' : 'FAILED',
              decisionEmailSentAt: emailResult.ok ? sentTs : undefined,
              decisionEmailError: emailResult.ok ? undefined : emailResult.error,
            }
          : t
      ),
    }));
  }

  return NextResponse.json({
    ok: true,
    emailSent: emailResult ? emailResult.ok : undefined,
    emailError: emailResult?.error,
    missingConfig: emailResult?.missingConfig,
    tenants: stripTenantSecrets(finalState.tenants),
    employees: stripEmployeeSecrets(finalState.employees),
  });
}
