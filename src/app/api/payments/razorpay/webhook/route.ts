import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { mutateSaasState } from '../../../../../lib/saasRepository';

interface RazorpayWebhookPayload {
  event?: string;
  account_id?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        method?: string;
        email?: string;
        error_description?: string;
        notes?: Record<string, string>;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount_paid?: number;
        status?: string;
        notes?: Record<string, string>;
      };
    };
    refund?: {
      entity?: {
        id?: string;
        payment_id?: string;
        amount?: number;
        status?: string;
      };
    };
  };
}

function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  secret: string
): boolean {
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-razorpay-signature')?.trim() ?? '';
  const eventId =
    request.headers.get('x-razorpay-event-id')?.trim() ||
    `evt_${crypto.createHash('sha256').update(rawBody).digest('hex').slice(0, 16)}`;

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  const hasRealSecret =
    Boolean(webhookSecret) &&
    !webhookSecret!.includes('your_razorpay_webhook_secret');

  if (hasRealSecret) {
    if (!signature || !verifyWebhookSignature(rawBody, signature, webhookSecret!)) {
      return NextResponse.json(
        { error: 'Invalid Razorpay webhook signature.' },
        { status: 401 }
      );
    }
  }

  let body: RazorpayWebhookPayload;
  try {
    body = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON webhook payload.' },
      { status: 400 }
    );
  }

  const event = body.event ?? 'unknown';
  const payment = body.payload?.payment?.entity;
  const order = body.payload?.order?.entity;
  const refund = body.payload?.refund?.entity;

  const orderId = payment?.order_id ?? order?.id;
  const paymentId = payment?.id ?? refund?.payment_id;
  const tenantIdFromNotes =
    payment?.notes?.tenantId ?? order?.notes?.tenantId ?? undefined;
  const amountInr =
    typeof payment?.amount === 'number'
      ? Math.round(payment.amount / 100)
      : typeof refund?.amount === 'number'
        ? Math.round(refund.amount / 100)
        : undefined;
  const nowTs = new Date().toISOString().slice(0, 16).replace('T', ' ');

  let duplicate = false;
  let matchedTenantId: string | null = null;

  await mutateSaasState((current) => {
    const auditId = `AUD-WH-${eventId.replace(/[^a-zA-Z0-9]/g, '').slice(-12)}`;
    if (current.audits.some((a) => a.id === auditId)) {
      duplicate = true;
      return current;
    }

    const matchTenant = (t: (typeof current.tenants)[number]) =>
      (orderId && t.razorpayOrderId === orderId) ||
      (paymentId && t.razorpayPaymentId === paymentId) ||
      (tenantIdFromNotes &&
        tenantIdFromNotes !== 'new' &&
        t.id === tenantIdFromNotes);

    const target = current.tenants.find(matchTenant);
    matchedTenantId = target?.id ?? null;

    let nextTenants = current.tenants;
    let action = `Webhook received: ${event}`;
    let details = `Event ${eventId}${orderId ? ` · Order ${orderId}` : ''}${
      paymentId ? ` · Payment ${paymentId}` : ''
    }${amountInr ? ` · ₹${amountInr.toLocaleString('en-IN')}` : ''}`;

    if (
      event === 'payment.captured' ||
      event === 'payment.authorized' ||
      event === 'order.paid'
    ) {
      action = `Payment confirmed (${event})`;
      if (target) {
        nextTenants = current.tenants.map((t) =>
          t.id === target.id
            ? {
                ...t,
                paymentStatus: 'Paid' as const,
                razorpayOrderId: orderId ?? t.razorpayOrderId,
                razorpayPaymentId: paymentId ?? t.razorpayPaymentId,
                paidAt: t.paidAt ?? nowTs,
              }
            : t
        );
      }
    } else if (event === 'payment.failed') {
      action = 'Payment failed (webhook)';
      if (payment?.error_description) {
        details += ` · ${payment.error_description}`;
      }
      if (target && target.paymentStatus !== 'Paid') {
        nextTenants = current.tenants.map((t) =>
          t.id === target.id ? { ...t, paymentStatus: 'Pending' as const } : t
        );
      }
    } else if (event === 'refund.processed') {
      action = 'Refund processed (webhook)';
      if (target) {
        nextTenants = current.tenants.map((t) =>
          t.id === target.id ? { ...t, paymentStatus: 'Pending' as const } : t
        );
      }
    }

    return {
      ...current,
      tenants: nextTenants,
      audits: [
        {
          id: auditId,
          tenantId: target?.id ?? tenantIdFromNotes ?? 'PLATFORM',
          timestamp: nowTs,
          actorName: 'Razorpay Webhook',
          actorRole: 'Payment System',
          action,
          module: 'Payments & Billing',
          details,
        },
        ...current.audits,
      ],
    };
  });

  if (duplicate) {
    return NextResponse.json({
      ok: true,
      duplicate: true,
      eventId,
      event,
    });
  }

  return NextResponse.json({
    ok: true,
    received: true,
    verified: hasRealSecret,
    eventId,
    event,
    tenantId: matchedTenantId,
  });
}

export async function GET() {
  const configured = Boolean(
    process.env.RAZORPAY_WEBHOOK_SECRET?.trim() &&
      !process.env.RAZORPAY_WEBHOOK_SECRET.includes('your_razorpay_webhook_secret')
  );
  return NextResponse.json({
    ok: true,
    endpoint: '/api/payments/razorpay/webhook',
    signatureVerification: configured ? 'enabled' : 'dev-unverified',
    handledEvents: [
      'payment.authorized',
      'payment.captured',
      'order.paid',
      'payment.failed',
      'refund.processed',
    ],
  });
}
