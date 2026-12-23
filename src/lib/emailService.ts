import nodemailer from 'nodemailer';
import {
  buildAdminRegistrationNoticeEmail,
  buildEmployeeActivationConfirmationEmail,
  buildEmployeeInvitationEmail,
  buildOwnerActivationConfirmationEmail,
  buildWarehouseApprovalEmail,
  buildWarehouseRegistrationEmail,
  buildWarehouseRejectionEmail,
  escapeHtml,
  type AdminRegistrationNoticeParams,
  type EmployeeActivationConfirmationParams,
  type EmployeeInvitationMailParams,
  type OwnerActivationConfirmationParams,
  type RenderedEmailTemplate,
  type WarehouseApprovalMailParams,
  type WarehouseRegistrationMailParams,
  type WarehouseRejectionMailParams,
} from './emailTemplates';

export type { EmployeeInvitationMailParams };

export interface InvitationDeliveryResult {
  ok: boolean;
  deliveredVia?: 'resend' | 'smtp';
  providerMessageId?: string;
  smtpResponse?: string;
  accepted?: string[];
  error?: string;
  missingConfig?: string[];
  expiresAt: string;
}

export interface SmtpVerificationResult {
  ok: boolean;
  host?: string;
  port?: number;
  secure?: boolean;
  missingConfig?: string[];
  error?: string;
}

export interface SmtpRuntimeConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  mailFrom: string;
  fromName: string;
  secure: boolean;
  rejectUnauthorized: boolean;
}

export function resolveFrontendOrigin(request?: Request): string {
  const configured =
    process.env.FRONTEND_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.BACKEND_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  if (request) {
    try {
      return new URL(request.url).origin;
    } catch {
      return 'http://localhost:3000';
    }
  }
  return 'http://localhost:3000';
}

export function resolveSupportEmail(): string {
  return (
    process.env.SMTP_FROM_EMAIL?.trim() ||
    process.env.MAIL_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    'support@wareflow.io'
  );
}

export function resolveSuperAdminNotificationEmail(): string {
  return (
    process.env.SUPER_ADMIN_EMAIL?.trim() ||
    process.env.ADMIN_EMAIL?.trim() ||
    process.env.SMTP_USER?.trim() ||
    'superadmin@wareflow.io'
  );
}

function formatFromHeader(mailFrom: string, fromName = 'WareFlow'): string {
  if (mailFrom.includes('<') && mailFrom.includes('>')) return mailFrom;
  return `"${fromName}" <${mailFrom}>`;
}

function sanitizeMailError(err: unknown, secrets: string[] = []): string {
  let msg =
    err instanceof Error ? err.message : 'Unknown SMTP delivery failure.';
  for (const secret of secrets) {
    if (secret && secret.length >= 3) {
      msg = msg.split(secret).join('[REDACTED]');
    }
  }
  if (/535|Username and Password not accepted|Invalid login|EAUTH/i.test(msg)) {
    return 'SMTP authentication failed (535). Verify SMTP_USER and Gmail App Password in .env.';
  }
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|ESOCKET/i.test(msg)) {
    return `Could not connect to SMTP server: ${msg}`;
  }
  return msg;
}

function isTransientMailError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  if (/535|EAUTH|Invalid login/i.test(msg)) return false;
  return /ETIMEDOUT|ECONNRESET|EPIPE|EAI_AGAIN|ENOTFOUND|ESOCKET|\b4\d{2}\b/i.test(
    msg
  );
}

const waitMs = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

export function getSmtpConfigStatus(): {
  configured: boolean;
  missingConfig: string[];
  resendConfigured: boolean;
  config?: SmtpRuntimeConfig;
} {
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const host = process.env.SMTP_HOST?.trim() || '';
  const portRaw = process.env.SMTP_PORT?.trim() || '';
  const user = process.env.SMTP_USER?.trim() || '';
  const password =
    process.env.SMTP_PASSWORD?.trim() || process.env.SMTP_PASS?.trim() || '';
  const mailFrom =
    process.env.MAIL_FROM?.trim() ||
    process.env.SMTP_FROM_EMAIL?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    '';
  const fromName = process.env.SMTP_FROM_NAME?.trim() || 'WareFlow';

  const missingConfig: string[] = [];
  if (!host) missingConfig.push('SMTP_HOST');
  if (!portRaw) missingConfig.push('SMTP_PORT');
  if (!user) missingConfig.push('SMTP_USER');
  if (!password) missingConfig.push('SMTP_PASSWORD');
  if (!mailFrom) missingConfig.push('MAIL_FROM');

  if (missingConfig.length > 0) {
    return { configured: false, missingConfig, resendConfigured };
  }

  const port = Number(portRaw);
  const secure =
    port === 465 || process.env.SMTP_SECURE?.trim().toLowerCase() === 'true';
  const rejectUnauthorized =
    process.env.SMTP_TLS_REJECT_UNAUTHORIZED?.trim().toLowerCase() !== 'false';

  return {
    configured: true,
    missingConfig: [],
    resendConfigured,
    config: {
      host,
      port,
      user,
      password,
      mailFrom,
      fromName,
      secure,
      rejectUnauthorized,
    },
  };
}

function createSmtpTransporter(config: SmtpRuntimeConfig) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.password,
    },
    tls: {
      rejectUnauthorized: config.rejectUnauthorized,
      servername: config.host,
    },
    connectionTimeout: 12000,
    greetingTimeout: 12000,
    socketTimeout: 15000,
  });
}

export async function verifySmtpConnection(): Promise<SmtpVerificationResult> {
  const status = getSmtpConfigStatus();
  if (!status.configured || !status.config) {
    return {
      ok: false,
      missingConfig: status.missingConfig,
      error: `Missing required SMTP environment variables: ${status.missingConfig.join(', ')}.`,
    };
  }

  const { config } = status;
  if (!Number.isInteger(config.port) || config.port <= 0 || config.port > 65535) {
    return { ok: false, error: `Invalid SMTP_PORT value (${config.port}).` };
  }

  const transporter = createSmtpTransporter(config);
  try {
    await transporter.verify();
    console.info(
      `[WareFlow Mail] Nodemailer SMTP verification succeeded (${config.host}:${config.port}, secure=${config.secure}).`
    );
    return {
      ok: true,
      host: config.host,
      port: config.port,
      secure: config.secure,
    };
  } catch (err) {
    const safeError = sanitizeMailError(err, [config.password, config.user]);
    console.error('[WareFlow Mail] Nodemailer SMTP verification failed:', safeError);
    return {
      ok: false,
      host: config.host,
      port: config.port,
      secure: config.secure,
      error: safeError,
    };
  } finally {
    transporter.close();
  }
}

async function sendViaSmtpWithRetry(
  to: string,
  subject: string,
  html: string,
  text: string,
  config: SmtpRuntimeConfig
): Promise<{
  ok: boolean;
  providerMessageId?: string;
  smtpResponse?: string;
  accepted?: string[];
  error?: string;
}> {
  if (!Number.isInteger(config.port) || config.port <= 0 || config.port > 65535) {
    return { ok: false, error: `Invalid SMTP_PORT value (${config.port}).` };
  }

  const maxAttempts = 3;
  let lastError = 'SMTP delivery failed.';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const transporter = createSmtpTransporter(config);
    try {
      await transporter.verify();
      const info = await transporter.sendMail({
        from: formatFromHeader(config.mailFrom, config.fromName),
        to,
        subject,
        text,
        html,
      });

      const accepted = (info.accepted ?? []).map((entry) => String(entry));
      const rejected = (info.rejected ?? []).map((entry) => String(entry));
      const recipientLower = to.trim().toLowerCase();
      const isAccepted =
        rejected.length === 0 &&
        accepted.some((addr) => addr.toLowerCase().includes(recipientLower));

      if (!isAccepted) {
        throw new Error(
          `SMTP server rejected recipient delivery (${info.response || 'no 250 acceptance'}).`
        );
      }

      return {
        ok: true,
        providerMessageId: info.messageId,
        smtpResponse: info.response,
        accepted,
      };
    } catch (err) {
      lastError = sanitizeMailError(err, [config.password, config.user]);
      console.error(
        `[WareFlow Mail] SMTP attempt ${attempt}/${maxAttempts} failed for ${to}:`,
        lastError
      );
      if (attempt < maxAttempts && isTransientMailError(err)) {
        await waitMs(500 * attempt);
        continue;
      }
      break;
    } finally {
      transporter.close();
    }
  }

  return { ok: false, error: lastError };
}

async function deliverRenderedEmail(
  to: string,
  template: RenderedEmailTemplate,
  expiresAt: string
): Promise<InvitationDeliveryResult> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const mailFrom =
    process.env.MAIL_FROM?.trim() ||
    process.env.SMTP_FROM_EMAIL?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    '';

  if (resendKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${resendKey}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          from: mailFrom || 'WareFlow <onboarding@resend.dev>',
          to: [to],
          subject: template.subject,
          html: template.html,
        }),
      });
      const bodyText = await res.text();
      if (res.ok) {
        let providerMessageId: string | undefined;
        try {
          const parsed = JSON.parse(bodyText) as { id?: string };
          providerMessageId = parsed.id;
        } catch {
          providerMessageId = undefined;
        }
        return {
          ok: true,
          deliveredVia: 'resend',
          providerMessageId,
          expiresAt,
        };
      }
      console.error('[WareFlow Mail] Resend rejected email:', res.status, bodyText);
    } catch (err) {
      console.error(
        '[WareFlow Mail] Resend request failed:',
        sanitizeMailError(err, [resendKey])
      );
    }
  }

  const smtpStatus = getSmtpConfigStatus();
  if (!smtpStatus.configured || !smtpStatus.config) {
    const missingList = smtpStatus.missingConfig.join(', ');
    const error = `Email delivery is not configured. Set required environment variables in .env: ${missingList}.`;
    console.error('[WareFlow Mail]', error);
    return {
      ok: false,
      missingConfig: smtpStatus.missingConfig,
      error,
      expiresAt,
    };
  }

  const smtpResult = await sendViaSmtpWithRetry(
    to,
    template.subject,
    template.html,
    template.text,
    smtpStatus.config
  );
  if (!smtpResult.ok) {
    return {
      ok: false,
      error: `SMTP email delivery failed: ${smtpResult.error}`,
      expiresAt,
    };
  }

  return {
    ok: true,
    deliveredVia: 'smtp',
    providerMessageId: smtpResult.providerMessageId,
    smtpResponse: smtpResult.smtpResponse,
    accepted: smtpResult.accepted,
    expiresAt,
  };
}

export async function sendTestEmail(to: string): Promise<InvitationDeliveryResult> {
  const nowIso = new Date().toISOString();
  const status = getSmtpConfigStatus();
  if (!status.configured || !status.config) {
    return {
      ok: false,
      missingConfig: status.missingConfig,
      error: `Email delivery is not configured. Missing required .env variables: ${status.missingConfig.join(', ')}.`,
      expiresAt: nowIso,
    };
  }

  const template: RenderedEmailTemplate = {
    subject: 'WareFlow SMTP Verification Test',
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:540px;margin:0 auto;padding:24px;background:#FBF6ED;border:1px solid #EDE3D4;border-radius:14px;color:#493722;">
        <h2 style="margin:0 0 8px;color:#3E2D1A;">WareFlow Gmail SMTP Test Succeeded</h2>
        <p style="margin:0 0 12px;font-size:13px;color:#6B5D4D;">
          This verification message confirms that Nodemailer connected, authenticated, and delivered mail through your configured SMTP server (${escapeHtml(status.config.host)}:${status.config.port}).
        </p>
        <p style="margin:0;font-size:12px;color:#887A68;">Sent at ${escapeHtml(nowIso)}</p>
      </div>
    `.trim(),
    text: `WareFlow Gmail SMTP Test Succeeded via ${status.config.host}:${status.config.port} at ${nowIso}.`,
  };

  return deliverRenderedEmail(to, template, nowIso);
}

export async function sendWarehouseRegistrationConfirmationEmail(
  params: Omit<WarehouseRegistrationMailParams, 'supportEmail'>
): Promise<InvitationDeliveryResult> {
  const nowIso = new Date().toISOString();
  const template = buildWarehouseRegistrationEmail({
    ...params,
    supportEmail: resolveSupportEmail(),
  });
  return deliverRenderedEmail(params.to, template, nowIso);
}

export async function sendAdminNewRegistrationNotificationEmail(
  params: Omit<AdminRegistrationNoticeParams, 'to' | 'supportEmail'> & {
    to?: string;
  }
): Promise<InvitationDeliveryResult> {
  const nowIso = new Date().toISOString();
  const targetEmail = params.to?.trim() || resolveSuperAdminNotificationEmail();
  const template = buildAdminRegistrationNoticeEmail({
    ...params,
    to: targetEmail,
    supportEmail: resolveSupportEmail(),
  });
  return deliverRenderedEmail(targetEmail, template, nowIso);
}

export async function sendWarehouseApprovalEmail(
  params: Omit<WarehouseApprovalMailParams, 'supportEmail'>
): Promise<InvitationDeliveryResult> {
  const nowIso = new Date().toISOString();
  const template = buildWarehouseApprovalEmail({
    ...params,
    supportEmail: resolveSupportEmail(),
  });
  return deliverRenderedEmail(params.to, template, nowIso);
}

export async function sendWarehouseRejectionEmail(
  params: Omit<WarehouseRejectionMailParams, 'supportEmail'>
): Promise<InvitationDeliveryResult> {
  const nowIso = new Date().toISOString();
  const template = buildWarehouseRejectionEmail({
    ...params,
    supportEmail: resolveSupportEmail(),
  });
  return deliverRenderedEmail(params.to, template, nowIso);
}

export async function sendOwnerActivationConfirmationEmail(
  params: Omit<OwnerActivationConfirmationParams, 'supportEmail'>
): Promise<InvitationDeliveryResult> {
  const nowIso = new Date().toISOString();
  const template = buildOwnerActivationConfirmationEmail({
    ...params,
    supportEmail: resolveSupportEmail(),
  });
  return deliverRenderedEmail(params.to, template, nowIso);
}

export async function sendEmployeeInvitationEmail(
  params: EmployeeInvitationMailParams
): Promise<InvitationDeliveryResult> {
  const template = buildEmployeeInvitationEmail({
    ...params,
    supportEmail: params.supportEmail || resolveSupportEmail(),
  });
  return deliverRenderedEmail(params.to, template, params.expiresAt);
}

export async function sendEmployeeActivationConfirmationEmail(
  params: Omit<EmployeeActivationConfirmationParams, 'supportEmail'>
): Promise<InvitationDeliveryResult> {
  const nowIso = new Date().toISOString();
  const template = buildEmployeeActivationConfirmationEmail({
    ...params,
    supportEmail: resolveSupportEmail(),
  });
  return deliverRenderedEmail(params.to, template, nowIso);
}
