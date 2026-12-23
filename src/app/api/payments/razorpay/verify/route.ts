import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../../lib/jwtAuth';
import { mutateSaasState } from '../../../../../lib/saasRepository';
import { enforceRateLimit } from '../../../../../lib/securityGuard';

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'rzp-verify', 30, 60_000);
  if (limited) return limited;

  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  let body: {
    orderId?: string;
    paymentId?: string;
    signature?: string;
    tenantId?: string;
    amountInr?: number;
    plan?: string;
    simulated?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const { orderId, paymentId, signature, tenantId, amountInr, plan } = body;
  if (!orderId || !paymentId) {
    return NextResponse.json(
      { error: 'Razorpay orderId and paymentId are required.' },
      { status: 400 }
    );
  }
  if (tenantId) {
    const scope = resolveAuthorizedTenantId(auth.session, tenantId);
    if (!scope.ok) return scope.response;
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  const isSimulatedOrder =
    Boolean(body.simulated) || orderId.startsWith('order_sim_');

  if (!isSimulatedOrder) {
    if (!keySecret || keySecret.includes('your_razorpay_key_secret')) {
      return NextResponse.json(
        { error: 'RAZORPAY_KEY_SECRET is not configured on the server.' },
        { status: 500 }
      );
    }
    if (!signature) {
      return NextResponse.json(
        { error: 'Razorpay payment signature is required for verification.' },
        { status: 400 }
      );
    }

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json(
        { error: 'Invalid Razorpay payment signature.' },
        { status: 400 }
      );
    }
  }

  const paidAt = new Date().toISOString().slice(0, 16).replace('T', ' ');

  if (tenantId) {
    await mutateSaasState((current) => ({
      ...current,
      tenants: current.tenants.map((t) =>
        t.id === tenantId
          ? {
              ...t,
              paymentStatus: 'Paid' as const,
              razorpayOrderId: orderId,
              razorpayPaymentId: paymentId,
              razorpaySignature: signature || 'simulated',
              paidAt,
            }
          : t
      ),
      audits: [
        {
          id: `AUD-PAY-${Date.now().toString().slice(-4)}`,
          tenantId,
          timestamp: paidAt,
          actorName: 'Razorpay Gateway',
          actorRole: 'Payment System',
          action: isSimulatedOrder
            ? 'Simulated Razorpay payment verified'
            : 'Razorpay payment verified',
          module: 'Payments & Billing',
          details: `Order ${orderId} · Payment ${paymentId}${plan ? ` · Plan ${plan}` : ''}${
            amountInr ? ` · ₹${amountInr.toLocaleString('en-IN')}` : ''
          }`,
        },
        ...current.audits,
      ],
    }));
  }

  return NextResponse.json({
    ok: true,
    verified: true,
    mode: isSimulatedOrder ? 'simulated' : 'live',
    orderId,
    paymentId,
    paidAt,
  });
}
