'use client';

import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { ModalOverlay } from '../common/ModalOverlay';
import { PLAN_PRICING } from '../../data/mockSaasData';
import type { SubscriptionPlan } from '../../types/saas';
import {
  calculateContractBilling,
  MULTI_YEAR_DISCOUNT_PCT,
  type ContractBillingBreakdown,
} from '../../utils/billingCalculator';

export const AGREEMENT_VERSION = 'MSA-v2.1';

const PLAN_OPTIONS: Array<{
  id: SubscriptionPlan;
  title: string;
  priceLabel: string;
  badge: string;
  popular?: boolean;
}> = [
  {
    id: 'Starter',
    title: 'Starter',
    priceLabel: `₹${PLAN_PRICING.Starter.monthlyPrice.toLocaleString('en-IN')}/mo`,
    badge: PLAN_PRICING.Starter.maxWarehouses,
  },
  {
    id: 'Growth',
    title: 'Growth',
    priceLabel: `₹${PLAN_PRICING.Growth.monthlyPrice.toLocaleString('en-IN')}/mo`,
    badge: PLAN_PRICING.Growth.maxWarehouses,
    popular: true,
  },
  {
    id: 'Enterprise',
    title: 'Enterprise',
    priceLabel: `₹${PLAN_PRICING.Enterprise.monthlyPrice.toLocaleString('en-IN')}/mo`,
    badge: PLAN_PRICING.Enterprise.maxWarehouses,
  },
];

interface RegisterStep2Props {
  plan: SubscriptionPlan;
  onPlanChange: (p: SubscriptionPlan) => void;
  contractMonths: number;
  onContractMonthsChange: (m: number) => void;
  billing: ContractBillingBreakdown;
  agreementAccepted: boolean;
  onAgreementAcceptedChange: (v: boolean) => void;
  onOpenAgreementModal: () => void;
  isSubmitting: boolean;
  onBack: () => void;
}

export function RegisterStep2({
  plan,
  onPlanChange,
  contractMonths,
  onContractMonthsChange,
  billing,
  agreementAccepted,
  onAgreementAcceptedChange,
  onOpenAgreementModal,
  isSubmitting,
  onBack,
}: RegisterStep2Props) {
  const safeMonths = contractMonths || billing?.months || 12;
  const safeBilling =
    billing ?? calculateContractBilling(plan, 1, undefined, safeMonths);

  return (
    <div className="space-y-5">
      {/* Subscription Plan */}
      <div className="space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#887A68]">
          Choose Subscription Plan
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {PLAN_OPTIONS.map((p) => {
            const active = plan === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onPlanChange(p.id)}
                className={`relative cursor-pointer rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-[#C99A45] bg-[#FAF3E6] ring-2 ring-[#C99A45]/20'
                    : 'border-[#E6DAC8] bg-white hover:border-[#C99A45]/70 hover:bg-[#FBF6ED]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#493722]">{p.title}</p>
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                      active
                        ? 'border-[#C99A45] bg-[#C99A45] text-white'
                        : 'border-[#D6C5AB] bg-white'
                    }`}
                  >
                    {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-[#C99A45]">
                  {p.priceLabel}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6B5D4D]">{p.badge}</p>
                {p.popular && (
                  <span className="mt-2 inline-flex rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-bold text-[#493722]">
                    Recommended
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Billing Term & Total */}
      <div className="space-y-3 rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED]/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#493722]">
            Contract Term
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {[1, 2, 3].map((yr) => {
              const disc = MULTI_YEAR_DISCOUNT_PCT[yr] ?? 0;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => onContractMonthsChange(yr * 12)}
                  className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    contractMonths === yr * 12
                      ? 'bg-[#C99A45] text-white shadow-xs'
                      : 'border border-[#E6DAC8] bg-white text-[#6B5D4D] hover:border-[#C99A45]'
                  }`}
                >
                  {yr} {yr === 1 ? 'Year' : 'Years'}
                  {disc > 0 ? ` (−${disc}%)` : ''}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDE3D4] pt-3 text-xs">
          <span className="text-[#6B5D4D]">
            Total incl. {safeBilling.gstPct}% GST ({safeBilling.months} mo)
          </span>
          <span className="text-base font-bold tabular-nums text-[#C99A45]">
            ₹{safeBilling.grandTotal.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="space-y-2.5 rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED]/70 p-4">
        <label
          htmlFor="saas-agreement-check"
          className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#493722]"
        >
          <input
            id="saas-agreement-check"
            type="checkbox"
            checked={agreementAccepted}
            onChange={(e) => onAgreementAcceptedChange(e.target.checked)}
            className="mt-0.5 h-4 w-4 cursor-pointer rounded border-[#D6B779] accent-[#C99A45]"
          />
          <span>
            I accept the{' '}
            <button
              type="button"
              onClick={onOpenAgreementModal}
              className="cursor-pointer font-bold text-[#C99A45] underline hover:text-[#B48534]"
            >
              WareFlow Terms &amp; Conditions ({AGREEMENT_VERSION})
            </button>{' '}
            and Privacy Policy.
          </span>
        </label>

        <div className="flex items-center justify-between border-t border-[#EDE3D4] pt-2 text-[11px] text-[#6B5D4D]">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#829779]" /> Tenant
            isolation &amp; audit protected
          </span>
          <button
            type="button"
            onClick={onOpenAgreementModal}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#C99A45] hover:underline"
          >
            <FileText className="h-3.5 w-3.5" /> Read Terms
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E6DAC8] bg-white px-5 py-3 text-xs font-semibold text-[#493722] transition hover:border-[#C99A45] hover:bg-[#FBF6ED]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </button>
        <button
          type="submit"
          disabled={isSubmitting || !agreementAccepted}
          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C99A45] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#B48534] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating Workspace...</span>
            </>
          ) : (
            <>
              <span>Continue &amp; Register</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export function RegisterAgreementModal({
  open,
  onClose,
  onAccept,
  plan,
  billing,
}: {
  open: boolean;
  onClose: () => void;
  onAccept: () => void;
  plan: SubscriptionPlan;
  billing: ContractBillingBreakdown;
}) {
  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      title={
        <>
          <FileText className="h-4 w-4 text-[#C99A45]" />
          WareFlow SaaS Master Service Agreement ({AGREEMENT_VERSION})
        </>
      }
    >
      <div className="wf-scroll max-h-80 space-y-3 overflow-y-auto text-xs leading-relaxed text-[#493722]">
        <div>
          <p className="font-bold">1. Multi-Tenant Data Isolation</p>
          <p className="text-[#6B5D4D]">
            Each approved warehouse owner receives a logically isolated workspace.
          </p>
        </div>
        <div>
          <p className="font-bold">2. Verification &amp; Super Admin Approval</p>
          <p className="text-[#6B5D4D]">
            All public onboarding requests enter a mandatory{' '}
            <strong>Pending Approval</strong> queue before workspace activation.
          </p>
        </div>
        <div>
          <p className="font-bold">3. Security &amp; Audit Logging</p>
          <p className="text-[#6B5D4D]">
            Role-based access control and immutable audit logs protect all workflows.
          </p>
        </div>
        <div>
          <p className="font-bold">4. Subscription, Term &amp; Billing</p>
          <p className="text-[#6B5D4D]">
            Selected plan: <strong>{plan}</strong> (₹
            {billing.monthlyPrice.toLocaleString('en-IN')}/mo) for{' '}
            <strong>
              {billing.months} {billing.months === 1 ? 'Month' : 'Months'}
            </strong>{' '}
            (Total incl. 18% GST: ₹
            {billing.grandTotal.toLocaleString('en-IN')}). Ends {billing.endDate}.
          </p>
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2 border-t border-[#EDE3D4] pt-3">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-xl border border-[#EDE3D4] bg-white px-4 py-1.5 text-xs font-semibold text-[#6B5D4D]"
        >
          Close
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#B48534]"
        >
          <CheckCircle2 className="h-3.5 w-3.5" /> Accept &amp; Continue
        </button>
      </div>
    </ModalOverlay>
  );
}
