export interface RenderedEmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface WarehouseRegistrationMailParams {
  to: string;
  ownerName: string;
  businessName: string;
  warehouseName: string;
  registrationId: string;
  plan: string;
  supportEmail: string;
}

export interface AdminRegistrationNoticeParams {
  to: string;
  businessName: string;
  warehouseName: string;
  registrationId: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  plan: string;
  adminPortalUrl: string;
  supportEmail: string;
}

export interface WarehouseApprovalMailParams {
  to: string;
  ownerName: string;
  businessName: string;
  warehouseName: string;
  registrationId: string;
  loginUrl: string;
  reviewedBy: string;
  supportEmail: string;
}

export interface WarehouseRejectionMailParams {
  to: string;
  ownerName: string;
  businessName: string;
  warehouseName: string;
  registrationId: string;
  reason: string;
  registerUrl: string;
  supportEmail: string;
}

export interface OwnerActivationConfirmationParams {
  to: string;
  ownerName: string;
  businessName: string;
  warehouseName: string;
  registrationId: string;
  loginUrl: string;
  supportEmail: string;
}

export interface EmployeeInvitationMailParams {
  to: string;
  recipientName: string;
  businessName: string;
  inviterName: string;
  inviterEmail?: string;
  designation: string;
  roleName: string;
  warehouseSummary: string;
  activationUrl: string;
  expiresAt: string;
  supportEmail?: string;
}

export interface EmployeeActivationConfirmationParams {
  to: string;
  recipientName: string;
  businessName: string;
  warehouseSummary: string;
  roleName: string;
  loginUrl: string;
  supportEmail: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatExpiryReadable(isoOrStamp: string): string {
  const parsed = new Date(isoOrStamp);
  if (Number.isNaN(parsed.getTime())) return isoOrStamp;
  return `${parsed.toUTCString().replace(':00 GMT', ' UTC')} (valid for 72 hours)`;
}

function renderDetailRows(rows: Array<{ label: string; value: string }>): string {
  return rows
    .map(
      (row) => `
        <tr>
          <td style="padding:7px 0;font-size:13px;color:#7A634A;width:40%;vertical-align:top;">${escapeHtml(row.label)}</td>
          <td style="padding:7px 0;font-size:13px;font-weight:bold;color:#3E2D1A;vertical-align:top;">${escapeHtml(row.value)}</td>
        </tr>`
    )
    .join('');
}

function wrapWareFlowLayout(opts: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footnoteHtml?: string;
  supportEmail: string;
}): string {
  const ctaBlock =
    opts.ctaLabel && opts.ctaUrl
      ? `
      <div style="margin:24px 0 18px;">
        <a href="${escapeHtml(opts.ctaUrl)}" style="display:inline-block;background:#C99A45;color:#ffffff;text-decoration:none;font-weight:bold;padding:13px 26px;border-radius:10px;font-size:14px;letter-spacing:0.2px;">
          ${escapeHtml(opts.ctaLabel)}
        </a>
      </div>`
      : '';

  return `
<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px 12px;background:#F5EFE6;font-family:Arial,Helvetica,sans-serif;color:#493722;">
  <div style="max-width:600px;margin:0 auto;background:#FBF6ED;border:1px solid #E5D6BF;border-radius:18px;overflow:hidden;">
    <div style="background:#2B1E12;padding:18px 28px;border-bottom:3px solid #C99A45;">
      <table role="presentation" style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="vertical-align:middle;">
            <span style="display:inline-block;width:32px;height:32px;line-height:32px;text-align:center;background:#C99A45;color:#ffffff;font-weight:bold;font-size:16px;border-radius:8px;vertical-align:middle;">W</span>
            <span style="margin-left:10px;font-size:18px;font-weight:bold;color:#FFFFFF;vertical-align:middle;">WareFlow</span>
          </td>
          <td style="text-align:right;vertical-align:middle;font-size:11px;font-weight:bold;letter-spacing:1.1px;text-transform:uppercase;color:#E5C98E;">
            Warehouse SaaS
          </td>
        </tr>
      </table>
    </div>
    <div style="padding:28px;">
      <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#B8862D;">
        ${escapeHtml(opts.eyebrow)}
      </p>
      <h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;color:#3E2D1A;">
        ${escapeHtml(opts.heading)}
      </h1>
      ${opts.bodyHtml}
      ${ctaBlock}
      ${opts.footnoteHtml ?? ''}
    </div>
    <div style="background:#F3E9D8;padding:16px 28px;border-top:1px solid #E5D6BF;font-size:11px;line-height:1.6;color:#7A634A;">
      <p style="margin:0;">WareFlow Multi-Tenant Warehouse Management Platform</p>
      <p style="margin:3px 0 0;">Need assistance? Contact support at <a href="mailto:${escapeHtml(opts.supportEmail)}" style="color:#8A611E;font-weight:bold;text-decoration:none;">${escapeHtml(opts.supportEmail)}</a>.</p>
    </div>
  </div>
</body>
</html>`.trim();
}

export function buildWarehouseRegistrationEmail(
  p: WarehouseRegistrationMailParams
): RenderedEmailTemplate {
  const subject = 'Warehouse Registration Received – WareFlow';
  const rows = [
    { label: 'Warehouse / Company', value: `${p.warehouseName} (${p.businessName})` },
    { label: 'Registration ID', value: p.registrationId },
    { label: 'Selected Plan', value: p.plan },
    { label: 'Current Status', value: 'Pending Approval' },
  ];
  const html = wrapWareFlowLayout({
    eyebrow: 'Registration Confirmation',
    heading: 'Your Warehouse Registration Has Been Received',
    supportEmail: p.supportEmail,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#5D4E3D;">
        Hello <strong>${escapeHtml(p.ownerName)}</strong>,<br/>
        Thank you for registering <strong>${escapeHtml(p.businessName)}</strong> with WareFlow. Your onboarding request has been recorded and is now queued for SaaS Super Admin verification.
      </p>
      <div style="background:#FFFFFF;border:1px solid #E8D9C3;border-radius:12px;padding:16px 18px;margin-bottom:18px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          ${renderDetailRows(rows)}
        </table>
      </div>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#6B5D4D;">
        Our Super Admin team will review your business details and send you an activation email as soon as your workspace is approved.
      </p>`,
  });
  const text = [
    subject,
    '',
    `Hello ${p.ownerName},`,
    `Your warehouse registration for ${p.warehouseName} (${p.businessName}) has been received.`,
    `Registration ID: ${p.registrationId}`,
    `Selected Plan: ${p.plan}`,
    `Current Status: Pending Approval`,
    '',
    `The Super Admin will review your request and notify you once approved.`,
    `Support: ${p.supportEmail}`,
  ].join('\n');
  return { subject, html, text };
}

export function buildAdminRegistrationNoticeEmail(
  p: AdminRegistrationNoticeParams
): RenderedEmailTemplate {
  const subject = 'New Warehouse Registration Pending Approval – WareFlow';
  const rows = [
    { label: 'Business Name', value: p.businessName },
    { label: 'Primary Warehouse', value: p.warehouseName },
    { label: 'Registration ID', value: p.registrationId },
    { label: 'Warehouse Owner', value: `${p.ownerName} (${p.ownerEmail})` },
    { label: 'Contact Phone', value: p.ownerPhone },
    { label: 'Selected Plan', value: p.plan },
    { label: 'Status', value: 'Pending Approval' },
  ];
  const html = wrapWareFlowLayout({
    eyebrow: 'Super Admin Action Required',
    heading: 'New Warehouse Onboarding Request',
    supportEmail: p.supportEmail,
    ctaLabel: 'Review in Super Admin Portal',
    ctaUrl: p.adminPortalUrl,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#5D4E3D;">
        A new warehouse workspace registration has been submitted and awaits your review and approval.
      </p>
      <div style="background:#FFFFFF;border:1px solid #E8D9C3;border-radius:12px;padding:16px 18px;margin-bottom:8px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          ${renderDetailRows(rows)}
        </table>
      </div>`,
  });
  const text = [
    subject,
    '',
    `Business: ${p.businessName}`,
    `Warehouse: ${p.warehouseName}`,
    `Registration ID: ${p.registrationId}`,
    `Owner: ${p.ownerName} <${p.ownerEmail}> (${p.ownerPhone})`,
    `Plan: ${p.plan}`,
    `Review URL: ${p.adminPortalUrl}`,
  ].join('\n');
  return { subject, html, text };
}

export function buildWarehouseApprovalEmail(
  p: WarehouseApprovalMailParams
): RenderedEmailTemplate {
  const subject = 'Congratulations! Your Warehouse Has Been Approved – WareFlow';
  const rows = [
    { label: 'Warehouse / Company', value: `${p.warehouseName} (${p.businessName})` },
    { label: 'Registration ID', value: p.registrationId },
    { label: 'Approval Status', value: 'Approved' },
    { label: 'Approved By', value: p.reviewedBy },
  ];
  const html = wrapWareFlowLayout({
    eyebrow: 'Workspace Approved',
    heading: 'Congratulations! Your Warehouse Is Approved',
    supportEmail: p.supportEmail,
    ctaLabel: 'Sign In to WareFlow',
    ctaUrl: p.loginUrl,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#5D4E3D;">
        Hello <strong>${escapeHtml(p.ownerName)}</strong>,<br/>
        Great news! Your registration for <strong>${escapeHtml(p.businessName)}</strong> has been approved by the WareFlow Super Admin and your Warehouse Owner account is now active.
      </p>
      <div style="background:#FFFFFF;border:1px solid #E8D9C3;border-radius:12px;padding:16px 18px;margin-bottom:14px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          ${renderDetailRows(rows)}
        </table>
      </div>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#6B5D4D;">
        You can log in right away using your registered email (<strong>${escapeHtml(p.to)}</strong>) and the password you created during registration.
      </p>`,
  });
  const text = [
    subject,
    '',
    `Hello ${p.ownerName},`,
    `Your warehouse ${p.warehouseName} (${p.businessName}, Registration ID: ${p.registrationId}) has been approved.`,
    `Approval Status: Approved`,
    '',
    `Log in using your registered email (${p.to}) and the password you created during registration:`,
    `Sign In to WareFlow: ${p.loginUrl}`,
  ].join('\n');
  return { subject, html, text };
}

export function buildWarehouseRejectionEmail(
  p: WarehouseRejectionMailParams
): RenderedEmailTemplate {
  const subject = 'Warehouse Registration Update – WareFlow';
  const rows = [
    { label: 'Warehouse / Company', value: `${p.warehouseName} (${p.businessName})` },
    { label: 'Registration ID', value: p.registrationId },
    { label: 'Registration Status', value: 'Rejected' },
    { label: 'Reviewer Reason', value: p.reason },
  ];
  const html = wrapWareFlowLayout({
    eyebrow: 'Registration Decision',
    heading: 'Warehouse Registration Update',
    supportEmail: p.supportEmail,
    ctaLabel: 'Submit Corrected Registration',
    ctaUrl: p.registerUrl,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#5D4E3D;">
        Hello <strong>${escapeHtml(p.ownerName)}</strong>,<br/>
        After reviewing your application for <strong>${escapeHtml(p.businessName)}</strong>, we are unable to approve the warehouse registration at this time.
      </p>
      <div style="background:#FFFFFF;border:1px solid #E8D9C3;border-radius:12px;padding:16px 18px;margin-bottom:14px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          ${renderDetailRows(rows)}
        </table>
      </div>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#6B5D4D;">
        Please review the reason above. You may contact support at <strong>${escapeHtml(p.supportEmail)}</strong> or submit a corrected registration using the button below.
      </p>`,
  });
  const text = [
    subject,
    '',
    `Hello ${p.ownerName},`,
    `Your registration for ${p.warehouseName} (${p.businessName}, ID: ${p.registrationId}) was rejected.`,
    `Reason: ${p.reason}`,
    `Contact support (${p.supportEmail}) or submit a corrected registration at: ${p.registerUrl}`,
  ].join('\n');
  return { subject, html, text };
}

export function buildOwnerActivationConfirmationEmail(
  p: OwnerActivationConfirmationParams
): RenderedEmailTemplate {
  const subject = 'Your WareFlow Owner Account Is Now Active';
  const rows = [
    { label: 'Business Workspace', value: p.businessName },
    { label: 'Primary Warehouse', value: p.warehouseName },
    { label: 'Registration ID', value: p.registrationId },
    { label: 'Account Status', value: 'Active' },
  ];
  const html = wrapWareFlowLayout({
    eyebrow: 'Account Activated',
    heading: 'Welcome to Your Active WareFlow Workspace',
    supportEmail: p.supportEmail,
    ctaLabel: 'Sign In to Owner Portal',
    ctaUrl: p.loginUrl,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#5D4E3D;">
        Hello <strong>${escapeHtml(p.ownerName)}</strong>,<br/>
        Your Warehouse Owner account is now active. You can sign in to manage warehouses, invite employees, and oversee live inventory operations.
      </p>
      <div style="background:#FFFFFF;border:1px solid #E8D9C3;border-radius:12px;padding:16px 18px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          ${renderDetailRows(rows)}
        </table>
      </div>`,
  });
  const text = [
    subject,
    '',
    `Hello ${p.ownerName},`,
    `Your Warehouse Owner account for ${p.businessName} (${p.registrationId}) is now active.`,
    `Sign in at: ${p.loginUrl}`,
  ].join('\n');
  return { subject, html, text };
}

export function buildEmployeeInvitationEmail(
  p: EmployeeInvitationMailParams
): RenderedEmailTemplate {
  const subject = 'You Have Been Invited to WareFlow';
  const expiryText = formatExpiryReadable(p.expiresAt);
  const inviterDisplay = p.inviterEmail
    ? `${p.inviterName} (${p.inviterEmail})`
    : p.inviterName;
  const rows = [
    { label: 'Business Workspace', value: p.businessName },
    { label: 'Warehouse Name', value: p.warehouseSummary },
    { label: 'Assigned Role', value: p.roleName },
    { label: 'Designation', value: p.designation },
    { label: 'Invited By', value: inviterDisplay },
    { label: 'Invitation Expires', value: expiryText },
  ];
  const html = wrapWareFlowLayout({
    eyebrow: 'Team Invitation',
    heading: `You're Invited to Join ${p.businessName}`,
    supportEmail: p.supportEmail || 'support@wareflow.io',
    ctaLabel: 'Accept Invitation & Set Password',
    ctaUrl: p.activationUrl,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#5D4E3D;">
        Hello <strong>${escapeHtml(p.recipientName)}</strong>,<br/>
        <strong>${escapeHtml(p.inviterName)}</strong> has invited you to join <strong>${escapeHtml(p.businessName)}</strong> on WareFlow. Click the button below to create your password and activate your account.
      </p>
      <div style="background:#FFFFFF;border:1px solid #E8D9C3;border-radius:12px;padding:16px 18px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          ${renderDetailRows(rows)}
        </table>
      </div>`,
    footnoteHtml: `
      <p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#887A68;">
        This invitation link expires on <strong>${escapeHtml(expiryText)}</strong>. If the button does not work, open:<br/>
        <span style="word-break:break-all;color:#6B5D4D;">${escapeHtml(p.activationUrl)}</span>
      </p>`,
  });
  const text = [
    subject,
    '',
    `Hello ${p.recipientName},`,
    `${inviterDisplay} invited you to join ${p.businessName} on WareFlow.`,
    `Warehouse: ${p.warehouseSummary}`,
    `Assigned Role: ${p.roleName}`,
    `Expires: ${expiryText}`,
    '',
    `Accept Invitation & Set Password: ${p.activationUrl}`,
  ].join('\n');
  return { subject, html, text };
}

export function buildEmployeeActivationConfirmationEmail(
  p: EmployeeActivationConfirmationParams
): RenderedEmailTemplate {
  const subject = 'Welcome to WareFlow – Your Account Is Active';
  const rows = [
    { label: 'Workspace', value: p.businessName },
    { label: 'Assigned Warehouse', value: p.warehouseSummary },
    { label: 'Assigned Role', value: p.roleName },
    { label: 'Account Status', value: 'Active' },
  ];
  const html = wrapWareFlowLayout({
    eyebrow: 'Employee Account Activated',
    heading: 'Your WareFlow Account Is Ready',
    supportEmail: p.supportEmail,
    ctaLabel: 'Sign In to WareFlow',
    ctaUrl: p.loginUrl,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#5D4E3D;">
        Hello <strong>${escapeHtml(p.recipientName)}</strong>,<br/>
        Your password has been set and your employee account is now active. Sign in with your invited email address to open your role dashboard.
      </p>
      <div style="background:#FFFFFF;border:1px solid #E8D9C3;border-radius:12px;padding:16px 18px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          ${renderDetailRows(rows)}
        </table>
      </div>`,
  });
  const text = [
    subject,
    '',
    `Hello ${p.recipientName},`,
    `Your ${p.roleName} account at ${p.businessName} (${p.warehouseSummary}) is now active.`,
    `Sign in at: ${p.loginUrl}`,
  ].join('\n');
  return { subject, html, text };
}
