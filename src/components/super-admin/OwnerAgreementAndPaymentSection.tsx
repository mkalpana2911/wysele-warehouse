'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  FileText,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { AGREEMENT_VERSION } from '../auth/RegisterStep2';
import { runRazorpayCheckout } from '../../lib/razorpayClient';
import type { OwnerFormInput } from '../../types/superAdmin';

export function OwnerAgreementAndPaymentSection({
  form,
  totalContractValue,
  onChange,
  onError,
}: {
  form: OwnerFormInput;
  totalContractValue: number;
  onChange: (next: OwnerFormInput) => void;
  onError: (msg: string | null) => void;
}) {
  const [paying, setPaying] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'live' | 'simulated' | null>(
    null
  );
  const [showAgreementPreview, setShowAgreementPreview] = useState(false);
  const isPaid = form.paymentStatus === 'Paid' && Boolean(form.razorpayPaymentId);

  const handlePayWithRazorpay = async () => {
    if (
      !form.businessName.trim() ||
      !form.ownerName.trim() ||
      !form.ownerEmail.includes('@')
    ) {
      onError(
        'Enter Business Name, Owner Name, and valid Work Email before launching Razorpay.'
      );
      return;
    }

    onError(null);
    setPaying(true);
    try {
      const result = await runRazorpayCheckout({
        plan: form.plan,
        contractYears: form.contractYears ?? 1,
        contractMonths: form.contractMonths,
        amountInr: totalContractValue,
        businessName: form.businessName.trim(),
        ownerName: form.ownerName.trim(),
        ownerEmail: form.ownerEmail.trim(),
        ownerPhone: form.ownerPhone.trim() || undefined,
      });
      setPaymentMode(result.mode);
      onChange({
        ...form,
        paymentStatus: 'Paid',
        razorpayOrderId: result.orderId,
        razorpayPaymentId: result.paymentId,
        razorpaySignature: result.signature,
        paidAt: result.paidAt,
      });
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Razorpay payment failed.'
      );
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Agreement Acceptance */}
      <div className="space-y-2 rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] p-3">
        <div className="flex items-start gap-2.5">
          <input
            id="sa-owner-agreement-check"
            type="checkbox"
            checked={Boolean(form.agreementAccepted)}
            onChange={(e) =>
              onChange({
                ...form,
                agreementAccepted: e.target.checked,
                agreementVersion: AGREEMENT_VERSION,
              })
            }
            className="mt-0.5 h-4 w-4 cursor-pointer rounded border-[#C89238] accent-[#C89238]"
          />
          <label
            htmlFor="sa-owner-agreement-check"
            className="cursor-pointer text-[11px] leading-relaxed text-[#4A3724]"
          >
            Owner accepts the{' '}
            <button
              type="button"
              onClick={() => setShowAgreementPreview((p) => !p)}
              className="cursor-pointer font-bold text-[#C85A32] underline hover:text-[#9E3F1E]"
            >
              WareFlow SaaS Master Service Agreement ({AGREEMENT_VERSION})
            </button>
            , including Privacy Policy &amp; Multi-Tenant Data Isolation Terms. *
          </label>
        </div>

        {showAgreementPreview && (
          <div className="rounded-lg border border-[#E5D4B8] bg-white p-2.5 text-[10px] leading-relaxed text-[#5A4632] space-y-1">
            <p className="font-bold text-[#2B1E12]">
              Master Service Agreement Summary ({AGREEMENT_VERSION})
            </p>
            <p>
              • Dedicated tenant workspace isolation with RBAC and immutable audit logs.
            </p>
            <p>
              • Subscription billed for{' '}
              <strong>
                {form.contractMonths ?? (form.contractYears ?? 1) * 12} month(s)
              </strong>{' '}
              on the <strong>{form.plan}</strong> plan (₹
              {totalContractValue.toLocaleString('en-IN')} total).
            </p>
            <p>
              • Owner agrees to maintain accurate GST, warehouse address, and authorized employee access records.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#EAE0CE] pt-1 text-[10px] text-[#7A634A]">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Verified &amp; audit logged
          </span>
          <button
            type="button"
            onClick={() => setShowAgreementPreview((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#C89238] hover:underline"
          >
            <FileText className="h-3 w-3" />{' '}
            {showAgreementPreview ? 'Hide Terms' : 'Read Agreement'}
          </button>
        </div>
      </div>

      {/* Razorpay Payment Gateway */}
      <div className="rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#2B1E12]">
              <CreditCard className="h-3.5 w-3.5 text-[#C89238]" />
              Payment Gateway — Razorpay (INR)
            </p>
            <p className="text-[10px] text-[#7A634A]">
              Amount due:{' '}
              <strong className="text-[#2B1E12] tabular-nums">
                ₹{totalContractValue.toLocaleString('en-IN')}
              </strong>{' '}
              ({form.plan} · {form.contractMonths ?? (form.contractYears ?? 1) * 12} mo)
            </p>
          </div>

          {isPaid ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1.5 text-[11px] font-bold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Paid{paymentMode === 'simulated' ? ' (Test Mode)' : ''}
            </div>
          ) : (
            <button
              type="button"
              disabled={paying}
              onClick={handlePayWithRazorpay}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2B1E12] px-3.5 py-2 text-[11px] font-bold text-[#FCE8B3] hover:bg-[#3F2C1B] disabled:opacity-60"
            >
              {paying ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="h-3.5 w-3.5" />
                  Pay ₹{totalContractValue.toLocaleString('en-IN')} with Razorpay
                </>
              )}
            </button>
          )}
        </div>

        {isPaid && (
          <div className="mt-2 grid grid-cols-1 gap-1 border-t border-[#EAE0CE] pt-2 text-[10px] text-[#5A4632] sm:grid-cols-2">
            <div>
              Order ID:{' '}
              <span className="font-mono font-semibold text-[#2B1E12]">
                {form.razorpayOrderId}
              </span>
            </div>
            <div>
              Payment ID:{' '}
              <span className="font-mono font-semibold text-[#2B1E12]">
                {form.razorpayPaymentId}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
