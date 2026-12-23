'use client';

import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Crown,
  Headphones,
  Layers,
  Rocket,
  UserPlus,
  Warehouse,
  Zap,
} from 'lucide-react';
import type { SuperAdminAuditLog, SuperAdminNavId } from '../../types/superAdmin';

const ACTIVITY_ICONS = [UserPlus, Layers, CheckCircle2, Headphones, Warehouse];
const ACTIVITY_COLORS = [
  'bg-orange-50 text-[#C85A32] ring-1 ring-orange-100',
  'bg-amber-50 text-amber-700 ring-1 ring-amber-100',
  'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100',
  'bg-purple-50 text-[#8046B8] ring-1 ring-purple-100',
  'bg-[#FBF3E2] text-[#C89238] ring-1 ring-[#EFE1C6]',
];

const QUICK_ACTIONS = [
  {
    label: 'Approve Registrations',
    icon: UserPlus,
    bg: 'bg-gradient-to-br from-[#DA6B3F] to-[#AE4720] shadow-[0_8px_18px_-8px_rgba(174,71,32,0.55)]',
    nav: 'owners' as SuperAdminNavId,
  },
  {
    label: 'Manage Plans',
    icon: Crown,
    bg: 'bg-gradient-to-br from-[#E4B861] to-[#C89238] shadow-[0_8px_18px_-8px_rgba(200,146,56,0.55)]',
    nav: 'subscriptions' as SuperAdminNavId,
  },
  {
    label: 'Send Announcement',
    icon: Bell,
    bg: 'bg-gradient-to-br from-[#9C5FD6] to-[#7439AE] shadow-[0_8px_18px_-8px_rgba(116,57,174,0.55)]',
    nav: 'notifications' as SuperAdminNavId,
  },
  {
    label: 'View Reports',
    icon: BarChart3,
    bg: 'bg-gradient-to-br from-[#1EAD76] to-[#128459] shadow-[0_8px_18px_-8px_rgba(18,132,89,0.55)]',
    nav: 'reports' as SuperAdminNavId,
  },
];

export function SuperAdminDashboardBottomRow({
  auditLogs,
  onNavigate,
}: {
  auditLogs: SuperAdminAuditLog[];
  onNavigate: (nav: SuperAdminNavId) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Recent Activities */}
      <section className="rounded-2xl border border-[#EFE3CF] bg-white p-5 shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)] lg:col-span-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#2B1E12]">
            <Zap className="h-4 w-4 text-[#D69E2E]" /> Recent Activities
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('audit')}
            className="cursor-pointer text-xs font-semibold text-[#C85A32] hover:underline"
          >
            View All →
          </button>
        </div>
        <div className="mt-3 divide-y divide-[#F3EDE2]">
          {auditLogs.slice(0, 5).map((log, idx) => {
            const Icon = ACTIVITY_ICONS[idx % ACTIVITY_ICONS.length];
            return (
              <div
                key={log.id}
                className="flex items-center justify-between gap-3 py-2.5 text-xs first:pt-1 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      ACTIVITY_COLORS[idx % ACTIVITY_COLORS.length]
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate font-medium text-[#2B1E12]">
                    {log.action}:{' '}
                    <span className="text-[#7A634A]">{log.target}</span>
                  </span>
                </div>
                <span className="shrink-0 text-[11px] text-[#9A8265] tabular-nums">
                  {log.timestamp.slice(11)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2x2 Horizontal Gradient Quick Actions */}
      <section className="flex flex-col justify-between rounded-2xl border border-[#EFE3CF] bg-white p-5 shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)] lg:col-span-4">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#2B1E12]">
          <Rocket className="h-4 w-4 text-[#C85A32]" /> Quick Actions
        </h2>
        <div className="mt-3 grid flex-1 grid-cols-2 items-stretch gap-3">
          {QUICK_ACTIONS.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.label}
                type="button"
                onClick={() => onNavigate(qa.nav)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-4 text-left text-white transition hover:-translate-y-0.5 hover:brightness-105 ${qa.bg}`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-[12px] font-semibold leading-tight">
                    {qa.label}
                  </span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-85" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Warm Espresso Ecosystem Promo Card */}
      <section className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#1D140C] p-5 text-white shadow-[0_8px_24px_-8px_rgba(29,20,12,0.55)] lg:col-span-3">
        <img
          src="/images/wareflow-ecosystem-card.jpg"
          alt="Warehouse ecosystem"
          className="absolute inset-0 h-full w-full object-cover object-right"
          style={{ filter: 'sepia(0.45) brightness(0.92)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1D140C]/85 via-[#2B1D11]/55 to-transparent" />
        <div className="relative z-10 max-w-[200px]">
          <h3 className="text-[16px] font-bold leading-snug tracking-tight">
            Powering the Warehouse Ecosystem
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#E8D8C0]">
            A comprehensive platform for smarter warehouse management.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('monitoring')}
          className="relative z-10 mt-5 inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F4D58B] to-[#D69E3B] px-4 py-2 text-xs font-bold text-[#22160C] shadow-[0_6px_16px_-6px_rgba(214,158,59,0.65)] transition hover:brightness-105"
        >
          Explore Features <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>
    </div>
  );
}
