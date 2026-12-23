'use client';

import React from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  Layers,
} from 'lucide-react';
import type { SubscriptionPlan, TenantAccount } from '../../types/saas';
import { formatCurrencyInr } from '../../services/superAdminService';

const PLAN_BADGE_STYLES: Record<SubscriptionPlan, string> = {
  Starter: 'bg-[#FBF3E0] text-[#8A611E] ring-1 ring-[#E8D8BC]',
  Growth: 'bg-orange-50 text-[#C85A32] ring-1 ring-orange-200',
  Enterprise: 'bg-[#2B1E12] text-[#FCE8B3] ring-1 ring-[#C89238]/40',
};

export function TenantSubscriptionCards({
  tenants,
  onChangeTenantPlan,
}: {
  tenants: TenantAccount[];
  onChangeTenantPlan: (tenantId: string, plan: SubscriptionPlan) => void;
}) {
  return (
    <section className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#2B1E12]">
            <CreditCard className="h-4 w-4 text-[#C89238]" />
            Tenant Subscriptions &amp; Plan Upgrades
          </h2>
          <p className="text-[11px] text-[#7A634A]">
            Manage each warehouse owner&apos;s active plan, billing status, and
            renewal schedule directly from cards.
          </p>
        </div>
        <span className="rounded-full border border-[#E5D4B8] bg-white px-3 py-1 text-[11px] font-bold text-[#4A321F] shadow-2xs">
          {tenants.length} Active Tenants
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tenants.map((t) => {
          const isPaid = t.paymentStatus === 'Paid';
          const isOverdue =
            t.paymentStatus === 'Overdue' || t.paymentStatus === 'Expired';
          const initials = t.businessName
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          return (
            <div
              key={t.id}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#EFE3CF] bg-white p-5 shadow-[0_6px_22px_-12px_rgba(43,30,18,0.12)] transition hover:-translate-y-0.5 hover:border-[#DEC28A] hover:shadow-[0_12px_28px_-14px_rgba(43,30,18,0.18)]"
            >
              {/* Top: Business Identity + Payment Badge */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F4D58B] to-[#C89238] text-xs font-extrabold text-[#22160C] shadow-xs">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-[#2B1E12]">
                      {t.businessName}
                    </h3>
                    <p className="truncate text-[11px] text-[#7A634A]">
                      {t.ownerName} ·{' '}
                      <span className="font-mono text-[10px]">{t.id}</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    isPaid
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : isOverdue
                        ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                        : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                  }`}
                >
                  {isPaid ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  {t.paymentStatus}
                </span>
              </div>

              {/* Middle: Billing Snapshot */}
              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#F0E5D3] bg-[#FBF6EC] p-3 text-xs">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7055]">
                    Monthly Fee
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-[#2B1E12] tabular-nums">
                    {formatCurrencyInr(t.monthlyPrice)}
                    <span className="text-[10px] font-medium text-[#7A634A]">
                      /mo
                    </span>
                  </p>
                </div>
                <div className="border-l border-[#E7DAC2] pl-3">
                  <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#8A7055]">
                    <CalendarClock className="h-3 w-3 text-[#C89238]" />
                    Renewal Date
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-bold text-[#2B1E12]">
                    {t.renewalDate}
                  </p>
                  <p className="text-[10px] text-[#7A634A]">
                    {t.contractYears ?? 1}{' '}
                    {(t.contractYears ?? 1) === 1 ? 'Year' : 'Years'} Term
                  </p>
                </div>
              </div>

              {/* Bottom: Inline Plan Upgrade / Downgrade */}
              <div className="flex items-center justify-between gap-2.5 border-t border-[#F3EDE2] pt-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${PLAN_BADGE_STYLES[t.plan]}`}
                >
                  <Layers className="h-3 w-3" />
                  {t.plan}
                </span>

                <label className="flex items-center gap-2 text-[11px] font-semibold text-[#6E5840]">
                  <span>Switch Plan:</span>
                  <select
                    value={t.plan}
                    onChange={(e) =>
                      onChangeTenantPlan(
                        t.id,
                        e.target.value as SubscriptionPlan
                      )
                    }
                    className="cursor-pointer rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-2.5 py-1.5 text-xs font-bold text-[#2B1E12] transition focus:border-[#C89238] focus:bg-white focus:outline-none"
                  >
                    <option value="Starter">Starter</option>
                    <option value="Growth">Growth</option>
                    <option value="Enterprise">Enterprise</option>
                  </select>
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
