'use client';

import React from 'react';
import { PLAN_PRICING } from '../../data/mockSaasData';
import type { SubscriptionPlan } from '../../types/saas';
import type { OwnerFormInput } from '../../types/superAdmin';
import {
  MULTI_YEAR_DISCOUNT_PCT,
  type ContractBillingBreakdown,
} from '../../utils/billingCalculator';

export function OwnerContractTermCard({
  form,
  billing,
  onSelectPlan,
  onSelectMonths,
}: {
  form: OwnerFormInput;
  billing: ContractBillingBreakdown;
  onSelectPlan: (plan: SubscriptionPlan) => void;
  onSelectMonths: (months: number) => void;
}) {
  const totalMonths = billing.months;
  const wholeYears = Math.floor(totalMonths / 12);
  const remMonths = totalMonths % 12;

  return (
    <div className="space-y-2 rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] p-3.5">
      <div className="grid grid-cols-3 gap-2">
        {(['Starter', 'Growth', 'Enterprise'] as SubscriptionPlan[]).map((p) => {
          const active = form.plan === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => onSelectPlan(p)}
              className={`cursor-pointer rounded-xl border px-3 py-2 text-left transition ${
                active
                  ? 'border-[#C89238] bg-[#FBF3E0] ring-1 ring-[#C89238]/40'
                  : 'border-[#E5D8C3] bg-white hover:border-[#C89238]/60'
              }`}
            >
              <p className="text-xs font-bold text-[#2B1E12]">{p}</p>
              <p className="text-[11px] font-bold text-[#C85A32]">
                ₹{PLAN_PRICING[p].monthlyPrice.toLocaleString('en-IN')}/mo
              </p>
              <p className="text-[9px] text-[#7A634A]">
                {PLAN_PRICING[p].maxWarehouses}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE0CE] pt-2">
        <span className="text-[11px] font-bold text-[#2B1E12]">
          Contract Duration (Years &amp; Months)
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {[1, 2, 3, 5].map((yr) => {
            const disc = MULTI_YEAR_DISCOUNT_PCT[yr] ?? 0;
            const active = totalMonths === yr * 12;
            return (
              <button
                key={yr}
                type="button"
                onClick={() => onSelectMonths(yr * 12)}
                className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  active
                    ? 'bg-[#2B1E12] text-[#FCE8B3]'
                    : 'border border-[#DECBB0] bg-white text-[#6E5840] hover:border-[#C89238]'
                }`}
              >
                {yr}Y{disc > 0 ? ` -${disc}%` : ''}
              </button>
            );
          })}
          <label className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6E5840]">
            <input
              type="number"
              min={0}
              max={20}
              value={wholeYears}
              onChange={(e) => {
                const y = Math.max(0, Math.min(20, Math.round(Number(e.target.value) || 0)));
                onSelectMonths(Math.max(1, y * 12 + remMonths));
              }}
              aria-label="Years"
              className="w-12 rounded-lg border border-[#DECBB0] bg-white px-1.5 py-1 text-center text-[11px] font-bold text-[#2B1E12] tabular-nums outline-none focus:border-[#C89238]"
            />
            <span>Yr</span>
          </label>
          <label className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6E5840]">
            <input
              type="number"
              min={0}
              max={240}
              value={remMonths}
              onChange={(e) => {
                const m = Math.max(0, Math.min(240, Math.round(Number(e.target.value) || 0)));
                onSelectMonths(Math.max(1, Math.min(240, wholeYears * 12 + m)));
              }}
              aria-label="Months"
              className="w-12 rounded-lg border border-[#DECBB0] bg-white px-1.5 py-1 text-center text-[11px] font-bold text-[#2B1E12] tabular-nums outline-none focus:border-[#C89238]"
            />
            <span>Mo</span>
          </label>
        </div>
      </div>

      <div className="space-y-1 rounded-lg border border-[#EAE0CE] bg-white p-2.5 text-[11px]">
        <div className="flex justify-between text-[#6E5840]">
          <span>
            Base Subtotal ({billing.months} mo × ₹
            {billing.monthlyPrice.toLocaleString('en-IN')})
          </span>
          <span className="tabular-nums font-medium text-[#2B1E12]">
            ₹{billing.subtotal.toLocaleString('en-IN')}
          </span>
        </div>
        {billing.discountAmount > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>Multi-Year Discount ({billing.discountPct}%)</span>
            <span className="tabular-nums font-semibold">
              −₹{billing.discountAmount.toLocaleString('en-IN')}
            </span>
          </div>
        )}
        <div className="flex justify-between text-[#6E5840]">
          <span>Taxable Amount</span>
          <span className="tabular-nums font-medium text-[#2B1E12]">
            ₹{billing.taxableAmount.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex justify-between text-[#6E5840]">
          <span>GST ({billing.gstPct}%)</span>
          <span className="tabular-nums font-medium text-[#2B1E12]">
            ₹{billing.gstAmount.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex justify-between border-t border-[#EFE3CF] pt-1.5 text-xs font-bold text-[#2B1E12]">
          <span>Grand Total Payable</span>
          <span className="tabular-nums text-[#C85A32]">
            ₹{billing.grandTotal.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex justify-between pt-0.5 text-[10px] text-[#7A634A]">
          <span>
            Term: {billing.startDate} → {billing.endDate} ({billing.months} mo)
          </span>
          <span>
            Effective: ₹{billing.effectiveMonthly.toLocaleString('en-IN')}/mo incl. GST
          </span>
        </div>
      </div>
    </div>
  );
}
