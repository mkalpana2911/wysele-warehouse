'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Layers,
  PackageCheck,
  Truck,
} from 'lucide-react';
import { InteractiveCard } from '../landing/SubpageMotion';
import type {
  InventoryTransactionRecord,
  OperatorInboundDelivery,
  OperatorNavId,
  OperatorOutboundOrder,
  OperatorStockCount,
} from '../../types/operator';
import type { TenantAuditRecord, TenantTask } from '../../types/saas';

export function OperatorDashboardView({
  operatorName,
  tasks,
  inboundDeliveries,
  outboundOrders,
  stockCounts,
  transactions,
  audits,
  onNavigate,
}: {
  operatorName: string;
  tasks: TenantTask[];
  inboundDeliveries: OperatorInboundDelivery[];
  outboundOrders: OperatorOutboundOrder[];
  stockCounts: OperatorStockCount[];
  transactions: InventoryTransactionRecord[];
  audits: TenantAuditRecord[];
  onNavigate: (nav: OperatorNavId) => void;
}) {
  const [selectedKpi, setSelectedKpi] = useState<number | null>(null);
  const [selectedAction, setSelectedAction] = useState<number | null>(null);
  const pendingCount = tasks.filter((t) => t.status === 'Pending').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const openIssues =
    tasks.reduce(
      (sum, t) =>
        sum + (t.issueReports?.filter((i) => i.status === 'Open').length ?? 0),
      0
    ) +
    inboundDeliveries.filter((d) => d.status === 'Exception Reported').length +
    outboundOrders.filter((o) => o.status === 'Exception Reported').length;

  const productivityPct =
    tasks.length > 0
      ? Math.round(
          (tasks.reduce((sum, t) => sum + (t.progressPct ?? (t.status === 'Completed' ? 100 : 0)), 0) /
            tasks.length)
        )
      : 0;

  const kpis = [
    { label: 'Assigned Tasks', value: tasks.length, accent: 'text-[#493722]', bg: 'bg-[#FAF3E6]', icon: ClipboardList },
    { label: 'Pending Tasks', value: pendingCount, accent: 'text-amber-700', bg: 'bg-amber-50', icon: Clock },
    { label: 'In-Progress', value: inProgressCount, accent: 'text-[#C99A45]', bg: 'bg-[#FBF3E0]', icon: Layers },
    { label: 'Completed', value: completedCount, accent: 'text-emerald-700', bg: 'bg-emerald-50', icon: CheckCircle2 },
    { label: 'Open Issues', value: openIssues, accent: 'text-rose-700', bg: 'bg-rose-50', icon: AlertTriangle },
    { label: "Today's Productivity", value: `${productivityPct}%`, accent: 'text-[#2B1E12]', bg: 'bg-[#EFE2CC]', icon: ClipboardCheck },
  ];

  const quickActions: Array<{
    label: string;
    desc: string;
    target: OperatorNavId;
    badge: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      label: 'Receiving',
      desc: 'Verify incoming POs & scan barcodes',
      target: 'receiving',
      badge: `${inboundDeliveries.filter((d) => d.status !== 'Putaway Completed').length} Due`,
      icon: Truck,
    },
    {
      label: 'Putaway',
      desc: 'Assign rack/bin & confirm stock',
      target: 'receiving',
      badge: 'Dock -> Bin',
      icon: Layers,
    },
    {
      label: 'Picking',
      desc: 'Pick customer orders by rack/bin',
      target: 'picking',
      badge: `${outboundOrders.filter((o) => o.status !== 'Ready for Dispatch').length} Orders`,
      icon: ClipboardList,
    },
    {
      label: 'Packing',
      desc: 'Complete carton packing & stage',
      target: 'picking',
      badge: 'Dispatch Prep',
      icon: PackageCheck,
    },
    {
      label: 'Stock Counting',
      desc: 'Physical count & variance report',
      target: 'counting',
      badge: `${stockCounts.filter((c) => c.status === 'Assigned').length} Open`,
      icon: ClipboardCheck,
    },
  ];

  const upcomingTasks = tasks.filter((t) => t.status !== 'Completed').slice(0, 5);
  const typeBreakdown = (['Receiving', 'Picking', 'Packing', 'Cycle Count', 'Transfer'] as const).map(
    (type) => {
      const subset = tasks.filter((t) => t.type === type);
      const done = subset.filter((t) => t.status === 'Completed').length;
      return {
        type,
        total: subset.length,
        done,
        pct: subset.length > 0 ? Math.round((done / subset.length) * 100) : 0,
      };
    }
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B1E12]">
            Welcome, {operatorName}
          </h1>
          <p className="text-xs text-[#7A634A]">
            Live floor execution across receiving, putaway, picking, packing, bin moves, and stock counting.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105"
        >
          <span>Open Floor Tasks</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <InteractiveCard
              key={kpi.label}
              selected={selectedKpi === idx}
              onClick={() => setSelectedKpi(idx)}
              className="p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#7A634A]">
                  {kpi.label}
                </span>
                <span className={`rounded-lg p-1.5 ${kpi.bg}`}>
                  <Icon className={`h-3.5 w-3.5 ${kpi.accent}`} />
                </span>
              </div>
              <p className={`mt-2 text-2xl font-extrabold tabular-nums ${kpi.accent}`}>
                {kpi.value}
              </p>
            </InteractiveCard>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#7A634A]">
          Quick Floor Actions
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {quickActions.map((qa, idx) => {
            const Icon = qa.icon;
            return (
              <InteractiveCard
                key={qa.label}
                selected={selectedAction === idx}
                onClick={() => {
                  setSelectedAction(idx);
                  onNavigate(qa.target);
                }}
                className="flex flex-col justify-between bg-[#FBF6ED] p-3.5 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-white p-2 shadow-2xs">
                    <Icon className="h-4 w-4 text-[#C99A45]" />
                  </span>
                  <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-bold text-[#493722]">
                    {qa.badge}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="text-xs font-bold text-[#2B1E12]">{qa.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#7A634A]">{qa.desc}</p>
                </div>
              </InteractiveCard>
            );
          })}
        </div>
      </div>

      {/* Operational Chart + Upcoming Tasks + Recent Activities */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="text-sm font-bold text-[#2B1E12]">
            Workload &amp; Completion by Operation
          </h2>
          <p className="mt-0.5 text-[11px] text-[#7A634A]">
            Live execution progress across your assigned task queue
          </p>
          <div className="mt-4 space-y-3">
            {typeBreakdown.map((row) => (
              <div key={row.type} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#493722]">{row.type}</span>
                  <span className="text-[11px] font-medium text-[#7A634A]">
                    {row.done}/{row.total} completed ({row.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3E9D8]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D69E2E] to-[#B88022] transition-all"
                    style={{ width: `${Math.max(row.pct, row.total > 0 ? 12 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-xs">
            <p className="font-bold text-[#493722]">Recent Stock Transactions</p>
            <p className="mt-0.5 text-[11px] text-[#7A634A]">
              {transactions.length} validated inventory movements logged in this warehouse.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#2B1E12]">Upcoming Tasks</h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="cursor-pointer text-[11px] font-bold text-[#C99A45] hover:underline"
            >
              View All →
            </button>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#7A634A]">
              All assigned tasks are completed.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {upcomingTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EFE3CF] bg-[#FBF6ED]/60 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#8A611E]">
                        {t.id}
                      </span>
                      <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-bold text-[#493722]">
                        {t.type}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          t.priority === 'High'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-semibold text-[#2B1E12]">
                      {t.title}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#493722] ring-1 ring-[#DECBB0]">
                      {t.status}
                    </span>
                    <p className="mt-1 text-[10px] text-[#7A634A]">Due {t.dueDate}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs">
        <h2 className="text-sm font-bold text-[#2B1E12]">Recent Activities</h2>
        {audits.length === 0 ? (
          <p className="py-6 text-xs text-[#7A634A]">No recent floor activity recorded yet.</p>
        ) : (
          <div className="mt-3 divide-y divide-[#F3EDE2] text-xs">
            {audits.slice(0, 6).map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-bold text-[#493722]">{a.action}</span>
                  <span className="mx-1.5 text-[#C99A45]">·</span>
                  <span className="text-[#6B5D4D]">{a.details}</span>
                </div>
                <span className="font-mono text-[10px] text-[#8A7055]">{a.timestamp}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
