'use client';

import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  Crown,
  Headphones,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type { SaasSupportTicket, TenantAccount } from '../../types/saas';

export function SaasAdminDashboardBottomRow({
  tenants,
  tickets,
  pendingApprovals,
  onApproveTenant,
  onNavigate,
}: {
  tenants: TenantAccount[];
  tickets: SaasSupportTicket[];
  pendingApprovals: TenantAccount[];
  onApproveTenant: (tenantId: string) => void;
  onNavigate: (
    nav:
      | 'owners'
      | 'subscriptions'
      | 'warehouses'
      | 'analytics'
      | 'notifications'
      | 'support'
  ) => void;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <section className="rounded-2xl border border-[#EAE2D3] bg-white p-5 shadow-2xs lg:col-span-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-[#B88635]" />
            <h2 className="text-sm font-bold text-[#1A202C]">
              Recent Activities
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('owners')}
            className="cursor-pointer rounded-lg border border-[#E5D3AF] bg-[#FBF6EA] px-2.5 py-1 text-[11px] font-semibold text-[#8C6321]"
          >
            View All &rarr;
          </button>
        </div>
        <ul className="divide-y divide-slate-100 text-xs">
          {tenants.slice(0, 3).map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between gap-2 py-2.5"
            >
              <span className="flex min-w-0 items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#B88635]" />
                <span className="truncate text-slate-700">
                  <strong className="text-[#1A202C]">{t.businessName}</strong> (
                  {t.status})
                </span>
              </span>
              <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
                {t.registeredAt}
              </span>
            </li>
          ))}
          {tickets.slice(0, 2).map((tk) => (
            <li
              key={tk.id}
              className="flex items-center justify-between gap-2 py-2.5"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Headphones className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                <span className="truncate text-slate-700">
                  Ticket {tk.id}: {tk.subject}
                </span>
              </span>
              <span className="shrink-0 text-[10px] text-slate-400">
                {tk.status}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-[#EAE2D3] bg-white p-5 shadow-2xs lg:col-span-4">
        <div className="mb-3 flex items-center gap-1.5">
          <Zap className="h-4 w-4 text-[#B88635]" />
          <h2 className="text-sm font-bold text-[#1A202C]">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => {
              if (pendingApprovals[0]) {
                onApproveTenant(pendingApprovals[0].id);
              } else {
                onNavigate('owners');
              }
            }}
            className="flex cursor-pointer items-center justify-between rounded-xl bg-[#FBF4E4] p-3 text-left font-semibold text-[#1A202C] hover:bg-[#F5E8CA]"
          >
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#B88635]" />
              <span>
                {pendingApprovals.length > 0
                  ? `Approve (${pendingApprovals.length})`
                  : 'Review Owners'}
              </span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('subscriptions')}
            className="flex cursor-pointer items-center justify-between rounded-xl bg-[#FDF2DA] p-3 text-left font-semibold text-[#1A202C] hover:bg-[#F9E6BE]"
          >
            <span className="flex items-center gap-2">
              <Crown className="h-4 w-4 text-[#B88635]" />
              <span>Manage Plans</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('notifications')}
            className="flex cursor-pointer items-center justify-between rounded-xl bg-[#F2ECFC] p-3 text-left font-semibold text-[#1A202C] hover:bg-[#E7DDF9]"
          >
            <span className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-violet-600" />
              <span>Announce</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="flex cursor-pointer items-center justify-between rounded-xl bg-[#E7F4EA] p-3 text-left font-semibold text-[#1A202C] hover:bg-[#D6ECD9]"
          >
            <span className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-700" />
              <span>View Reports</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          </button>
        </div>
      </section>

      <section className="relative flex flex-col justify-center overflow-hidden rounded-2xl border border-[#E5D3AF] bg-gradient-to-br from-[#FAF3E3] via-[#F6EBD2] to-[#E7CE98] p-5 text-center shadow-2xs lg:col-span-3">
        <p className="relative z-10 text-base font-bold italic leading-snug text-[#2D2416]">
          Building a Smarter
          <br />
          Warehouse Ecosystem
        </p>
        <p className="relative z-10 mt-2 text-[11px] font-medium text-[#7B5D28]">
          Multi-tenant isolation &amp; real-time scale
        </p>
        <svg
          viewBox="0 0 240 50"
          className="pointer-events-none absolute bottom-0 left-0 w-full opacity-55"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 32 Q 60 10, 120 26 T 240 16 L 240 50 L 0 50 Z"
            fill="#C89B4B"
          />
        </svg>
      </section>
    </div>
  );
}
