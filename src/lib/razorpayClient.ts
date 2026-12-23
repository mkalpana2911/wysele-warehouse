import type { SubscriptionPlan } from '../types/saas';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

export interface RazorpayCheckoutResult {
  mode: 'live' | 'simulated';
  orderId: string;
  paymentId: string;
  signature: string;
  paidAt: string;
  amountInr: number;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function runRazorpayCheckout(params: {
  plan: SubscriptionPlan;
  contractYears: number;
  contractMonths?: number;
  amountInr: number;
  businessName: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone?: string;
  tenantId?: string;
}): Promise<RazorpayCheckoutResult> {
  const orderRes = await fetch('/api/payments/razorpay/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      plan: params.plan,
      contractYears: params.contractYears,
      contractMonths: params.contractMonths,
      amountInr: params.amountInr,
      tenantId: params.tenantId,
      businessName: params.businessName,
      ownerEmail: params.ownerEmail,
    }),
  });

  const orderData = (await orderRes.json()) as {
    ok?: boolean;
    mode?: 'live' | 'simulated';
    orderId?: string;
    amount?: number;
    amountInr?: number;
    currency?: string;
    keyId?: string;
    error?: string;
  };

  if (!orderRes.ok || !orderData.orderId) {
    throw new Error(orderData.error || 'Unable to create Razorpay order.');
  }

  let paymentId: string;
  let signature: string;

  if (orderData.mode === 'simulated') {
    paymentId = `pay_sim_${Date.now().toString(36)}`;
    signature = 'simulated';
  } else {
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      throw new Error('Failed to load Razorpay Checkout script.');
    }

    const checkoutResult = await new Promise<{
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
    }>((resolve, reject) => {
      const rzp = new window.Razorpay!({
        key:
          process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency ?? 'INR',
        name: 'WareFlow Cloud SaaS',
        description: `${params.plan} Plan · ${params.contractYears}Y Contract`,
        order_id: orderData.orderId,
        prefill: {
          name: params.ownerName,
          email: params.ownerEmail,
          contact: params.ownerPhone,
        },
        theme: { color: '#C89238' },
        handler: (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => resolve(response),
        modal: {
          ondismiss: () => reject(new Error('Payment cancelled by user.')),
        },
      });
      rzp.on('payment.failed', (res) => {
        reject(new Error(res.error?.description || 'Razorpay payment failed.'));
      });
      rzp.open();
    });

    paymentId = checkoutResult.razorpay_payment_id;
    signature = checkoutResult.razorpay_signature;
  }

  const verifyRes = await fetch('/api/payments/razorpay/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId: orderData.orderId,
      paymentId,
      signature,
      tenantId: params.tenantId,
      amountInr: orderData.amountInr ?? params.amountInr,
      plan: params.plan,
      simulated: orderData.mode === 'simulated',
    }),
  });

  const verifyData = (await verifyRes.json()) as {
    ok?: boolean;
    verified?: boolean;
    mode?: 'live' | 'simulated';
    paidAt?: string;
    error?: string;
  };

  if (!verifyRes.ok || !verifyData.verified) {
    throw new Error(verifyData.error || 'Razorpay payment verification failed.');
  }

  return {
    mode: verifyData.mode ?? orderData.mode ?? 'live',
    orderId: orderData.orderId,
    paymentId,
    signature,
    paidAt: verifyData.paidAt ?? new Date().toISOString().slice(0, 16).replace('T', ' '),
    amountInr: orderData.amountInr ?? params.amountInr,
  };
}
