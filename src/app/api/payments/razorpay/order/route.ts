import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../../lib/jwtAuth';
import { enforceRateLimit } from '../../../../../lib/securityGuard';
import { calculateContractBilling } from '../../../../../utils/billingCalculator';
import type { SubscriptionPlan } from '../../../../../types/saas';

const VALID_PLANS: SubscriptionPlan[] = ['Starter', 'Growth', 'Enterprise'];

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'rzp-order', 20, 60_000);
  if (limited) return limited;

  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  let body: {
    plan?: SubscriptionPlan;
    contractYears?: number;
    contractMonths?: number;
    amountInr?: number;
    tenantId?: string;
    businessName?: string;
    ownerEmail?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const plan = body.plan ?? 'Growth';
  if (!VALID_PLANS.includes(plan)) {
    return NextResponse.json(
      { error: 'Invalid subscription plan.' },
      { status: 400 }
    );
  }
  if (body.tenantId) {
    const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
    if (!scope.ok) return scope.response;
  }

  const years = Math.max(1, Math.min(20, Math.round(Number(body.contractYears ?? 1))));
  const contractMonths =
    body.contractMonths !== undefined
      ? Math.max(1, Math.min(240, Math.round(Number(body.contractMonths))))
      : undefined;
  const billing = calculateContractBilling(plan, years, undefined, contractMonths);
  const computedAmountInr = billing.grandTotal;
  const amountPaise = computedAmountInr * 100;
  const receipt = `wf_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  const hasRealKeys =
    Boolean(keyId && keySecret) &&
    !keyId!.includes('your_key_id') &&
    !keySecret!.includes('your_razorpay_key_secret');

  if (!hasRealKeys) {
    const simulatedOrderId = `order_sim_${crypto.randomBytes(8).toString('hex')}`;
    return NextResponse.json({
      ok: true,
      mode: 'simulated',
      orderId: simulatedOrderId,
      amount: amountPaise,
      amountInr: computedAmountInr,
      currency: 'INR',
      receipt,
      keyId: keyId || 'rzp_test_simulated',
      message:
        'Razorpay keys not configured in .env.local — running in simulated test mode.',
    });
  }

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt,
        notes: {
          plan,
          contractYears: String(billing.contractYears),
          contractMonths: String(billing.months),
          tenantId: body.tenantId ?? 'new',
          businessName: body.businessName ?? '',
          ownerEmail: body.ownerEmail ?? '',
        },
      }),
    });

    const data = (await rzpRes.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      receipt?: string;
      error?: { description?: string };
    };

    if (!rzpRes.ok || !data.id) {
      return NextResponse.json(
        {
          error:
            data.error?.description ||
            'Failed to create Razorpay order. Check your API keys.',
        },
        { status: rzpRes.status || 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: 'live',
      orderId: data.id,
      amount: data.amount ?? amountPaise,
      amountInr: computedAmountInr,
      currency: data.currency ?? 'INR',
      receipt: data.receipt ?? receipt,
      keyId,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Unable to reach Razorpay API.',
      },
      { status: 502 }
    );
  }
}
