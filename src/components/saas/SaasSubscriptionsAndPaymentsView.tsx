'use client';

import { useState } from 'react';
import { CreditCard, Download, Plus } from 'lucide-react';
import { PLAN_PRICING } from '../../data/mockSaasData';
import type { SubscriptionPlan, TenantAccount } from '../../types/saas';

interface SubscriptionsViewProps {
  tenants: TenantAccount[];
  onUpdatePlan: (tenantId: string, plan: SubscriptionPlan) => void;
  onMarkPaid: (tenantId: string) => void;
}

export function SaasSubscriptionsAndPaymentsView({
  tenants,
  onUpdatePlan,
  onMarkPaid,
}: SubscriptionsViewProps) {
  const [customPlans, setCustomPlans] = useState<
    Array<{
      name: string;
      monthlyPrice: number;
      maxWarehouses: string;
      maxEmployees: string;
      badge: string;
    }>
  >([]);
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState('14999');
  const [planWhLimit, setPlanWhLimit] = useState('Up to 10 Warehouses');
  const [planEmpLimit, setPlanEmpLimit] = useState('Up to 75 Employees');

  const downloadInvoice = (t: TenantAccount) => {
    const content = [
      `WAREFLOW SAAS INVOICE`,
      `Invoice ID: INV-${t.id}-2026`,
      `Business: ${t.businessName}`,
      `Owner: ${t.ownerName} (${t.ownerEmail})`,
      `Plan: ${t.plan}`,
      `Amount: INR ${t.monthlyPrice.toLocaleString()}`,
      `Payment Status: ${t.paymentStatus}`,
      `Renewal Date: ${t.renewalDate}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WareFlow-Invoice-${t.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#101B2D]">
            Subscription Plans &amp; Feature Limits
          </h2>
          <p className="text-xs text-slate-500">
            Configure pricing tiers, warehouse caps, and employee allowances
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreatePlan(true)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#101B2D] px-3 py-2 text-xs font-semibold text-[#D6B779]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Create Plan</span>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {(['Starter', 'Growth', 'Enterprise'] as const).map((plan) => {
          const cfg = PLAN_PRICING[plan];
          const subscribers = tenants.filter((t) => t.plan === plan).length;
          return (
            <div
              key={plan}
              className="rounded-xl border border-[#E5E0D5] bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#101B2D]">{plan}</span>
                <span className="rounded-full bg-[#101B2D] px-2.5 py-0.5 text-[10px] font-semibold text-[#D6B779]">
                  {cfg.badge}
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#101B2D] tabular-nums">
                ₹{cfg.monthlyPrice.toLocaleString()}
                <span className="text-xs font-normal text-slate-500">
                  /month
                </span>
              </p>
              <ul className="mt-3 space-y-1 text-xs text-slate-600">
                <li>&bull; {cfg.maxWarehouses}</li>
                <li>&bull; {cfg.maxEmployees}</li>
                <li>&bull; Active Subscribers: {subscribers}</li>
              </ul>
            </div>
          );
        })}
        {customPlans.map((cp) => (
          <div
            key={cp.name}
            className="rounded-xl border border-[#D6B779] bg-white p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#101B2D]">
                {cp.name}
              </span>
              <span className="rounded-full bg-[#D6B779] px-2.5 py-0.5 text-[10px] font-bold text-[#101B2D]">
                {cp.badge}
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-[#101B2D] tabular-nums">
              ₹{cp.monthlyPrice.toLocaleString()}
              <span className="text-xs font-normal text-slate-500">/month</span>
            </p>
            <ul className="mt-3 space-y-1 text-xs text-slate-600">
              <li>&bull; {cp.maxWarehouses}</li>
              <li>&bull; {cp.maxEmployees}</li>
            </ul>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-[#E5E0D5] bg-white shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <CreditCard className="h-4 w-4 text-[#101B2D]" />
          <h2 className="text-sm font-bold text-[#101B2D]">
            Tenant Subscriptions, Payments &amp; Invoices
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F3EE] text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Renewal</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tenants.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-semibold text-[#101B2D]">
                    {t.businessName}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={t.plan}
                      onChange={(e) =>
                        onUpdatePlan(t.id, e.target.value as SubscriptionPlan)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium"
                    >
                      <option value="Starter">Starter</option>
                      <option value="Growth">Growth</option>
                      <option value="Enterprise">Enterprise</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    ₹{t.monthlyPrice.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-slate-600 tabular-nums">
                    {t.renewalDate}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        t.paymentStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {t.paymentStatus}
                    </span>
                  </td>
                  <td className="space-x-2 px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => downloadInvoice(t)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#101B2D] hover:bg-slate-50"
                    >
                      <Download className="h-3 w-3" />
                      <span>Invoice</span>
                    </button>
                    {t.paymentStatus !== 'Paid' && (
                      <button
                        type="button"
                        onClick={() => onMarkPaid(t.id)}
                        className="cursor-pointer rounded-lg bg-[#101B2D] px-3 py-1 text-[11px] font-semibold text-[#D6B779]"
                      >
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {showCreatePlan && (
        <div
          onClick={() => setShowCreatePlan(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!planName.trim()) return;
              setCustomPlans((prev) => [
                ...prev,
                {
                  name: planName.trim(),
                  monthlyPrice: Number(planPrice) || 14999,
                  maxWarehouses: planWhLimit,
                  maxEmployees: planEmpLimit,
                  badge: 'Custom Plan',
                },
              ]);
              setPlanName('');
              setShowCreatePlan(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-6 text-xs shadow-xl"
          >
            <h3 className="text-base font-bold text-[#101B2D]">
              Create Subscription Plan
            </h3>
            <input
              type="text"
              required
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder="Plan Name (e.g. Enterprise Plus)"
              className="h-9 w-full rounded-lg border border-slate-200 px-3"
            />
            <input
              type="number"
              value={planPrice}
              onChange={(e) => setPlanPrice(e.target.value)}
              placeholder="Monthly Price (INR)"
              className="h-9 w-full rounded-lg border border-slate-200 px-3"
            />
            <input
              type="text"
              value={planWhLimit}
              onChange={(e) => setPlanWhLimit(e.target.value)}
              placeholder="Warehouse Limit"
              className="h-9 w-full rounded-lg border border-slate-200 px-3"
            />
            <input
              type="text"
              value={planEmpLimit}
              onChange={(e) => setPlanEmpLimit(e.target.value)}
              placeholder="Employee Limit"
              className="h-9 w-full rounded-lg border border-slate-200 px-3"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreatePlan(false)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#101B2D] px-3 py-1.5 font-semibold text-[#D6B779]"
              >
                Save Plan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
