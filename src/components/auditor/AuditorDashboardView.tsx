'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileBarChart,
  FileSearch,
  Lock,
  Plus,
  Scale,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SharedWorkspaceData } from '../../hooks/useSharedWorkspace';
import type {
  AuditObservation,
  AuditReportRecord,
  AuditSession,
  AuditorNavId,
  CorrectiveActionRecord,
  DiscrepancyRecord,
  InventoryAuditItem,
} from '../../types/auditor';
import type { TenantEmployee } from '../../types/saas';
import { InteractiveCard } from '../landing/SubpageMotion';
import { AuditorModuleTabs } from './AuditorModuleTabs';
import { AuditorSessionsAndReportsSection } from './AuditorSessionsAndReportsSection';

interface AuditorDashboardViewProps {
  assignedWarehousesCount: number;
  workspaceData?: SharedWorkspaceData;
  employees: TenantEmployee[];
  sessions: AuditSession[];
  inventoryAudits: InventoryAuditItem[];
  discrepancies: DiscrepancyRecord[];
  observations: AuditObservation[];
  correctiveActions: CorrectiveActionRecord[];
  reports: AuditReportRecord[];
  isMutating?: boolean;
  onNavigate: (nav: AuditorNavId) => void;
  onStartAudit: () => void;
  onCreateFinding: (payload: {
    title: string;
    category: string;
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
    description: string;
    evidenceNote?: string;
    recommendation?: string;
  }) => Promise<void>;
  onGenerateReport: () => void;
}

const DIST_COLORS = ['#C99A45', '#829779', '#D97757', '#B48EAD'];

export function AuditorDashboardView({
  assignedWarehousesCount,
  workspaceData,
  employees,
  sessions,
  inventoryAudits,
  discrepancies,
  observations,
  correctiveActions,
  reports,
  isMutating = false,
  onNavigate,
  onStartAudit,
  onCreateFinding,
  onGenerateReport,
}: AuditorDashboardViewProps) {
  const [selectedKpi, setSelectedKpi] = useState<string | null>(null);

  const pendingAudits = sessions.filter((s) =>
    ['Scheduled', 'In Progress', 'Pending Review'].includes(s.status)
  ).length;
  const completedAudits = sessions.filter(
    (s) => s.status === 'Completed'
  ).length;
  const rawDiscrepancies = workspaceData?.auditDiscrepancies ?? [];
  const totalStockVariances = rawDiscrepancies.reduce(
    (sum, d) => sum + Math.abs(d.variance),
    0
  );
  const openFindings =
    observations.filter((o) => o.status !== 'Resolved' && o.status !== 'Closed').length +
    discrepancies.filter((d) => d.status === 'Open').length;

  const verifiedCount = inventoryAudits.filter(
    (i) => i.physicalQty !== null
  ).length;
  const matchedCount = inventoryAudits.filter(
    (i) => i.status === 'Matched'
  ).length;
  const accuracyPct =
    verifiedCount > 0 ? Math.round((matchedCount / verifiedCount) * 100) : 100;

  const kpiCards = [
    {
      label: 'Total Audits',
      value: sessions.length,
      icon: ClipboardCheck,
      tone: 'bg-[#EFE2CC] text-[#493722]',
      nav: 'sessions' as AuditorNavId,
    },
    {
      label: 'Pending Audits',
      value: pendingAudits,
      icon: Clock,
      tone: 'bg-amber-100 text-amber-800',
      nav: 'sessions' as AuditorNavId,
    },
    {
      label: 'Completed Audits',
      value: completedAudits,
      icon: CheckCircle2,
      tone: 'bg-[#E7F0E4] text-[#5D7A54]',
      nav: 'sessions' as AuditorNavId,
    },
    {
      label: 'Discrepancies',
      value: discrepancies.length,
      icon: AlertTriangle,
      tone: 'bg-rose-100 text-rose-700',
      nav: 'discrepancies' as AuditorNavId,
    },
    {
      label: 'Stock Variances',
      value: totalStockVariances,
      icon: Scale,
      tone: 'bg-[#FBF0D9] text-[#8A611E]',
      nav: 'inventory-audits' as AuditorNavId,
    },
    {
      label: 'Open Findings',
      value: openFindings,
      icon: FileSearch,
      tone: 'bg-amber-100 text-amber-800',
      nav: 'observations' as AuditorNavId,
    },
  ];

  // Monthly audit activity derived from actual session + audit dates
  const monthlyActivityData = useMemo(() => {
    const map = new Map<string, { month: string; completed: number; pending: number }>();
    for (const s of sessions) {
      const ym = s.startDate && s.startDate.length >= 7 ? s.startDate.slice(0, 7) : 'Current';
      const entry = map.get(ym) ?? { month: ym, completed: 0, pending: 0 };
      if (s.status === 'Completed') entry.completed += 1;
      else entry.pending += 1;
      map.set(ym, entry);
    }
    if (map.size === 0) {
      return [{ month: 'Current', completed: 0, pending: 0 }];
    }
    return Array.from(map.values()).slice(-6);
  }, [sessions]);

  // Stock variance analytics by warehouse
  const varianceChartData = useMemo(() => {
    const whNames = Array.from(
      new Set([
        ...inventoryAudits.map((i) => i.warehouseName),
        ...discrepancies.map((d) => d.warehouseName),
      ])
    );
    return whNames.map((whName) => {
      const items = inventoryAudits.filter((i) => i.warehouseName === whName);
      const verified = items.filter((i) => i.physicalQty !== null);
      const matched = verified.filter((i) => i.status === 'Matched');
      const acc =
        verified.length > 0 ? Math.round((matched.length / verified.length) * 100) : 100;
      const discCount = discrepancies.filter((d) => d.warehouseName === whName).length;
      return {
        name: whName.replace(' Warehouse', ''),
        accuracy: acc,
        discrepancies: discCount,
      };
    });
  }, [inventoryAudits, discrepancies]);

  // Audit findings pie chart by severity
  const findingsPieData = useMemo(() => {
    const counts: Record<string, number> = {
      Low: 0,
      Medium: 0,
      High: 0,
      Critical: 0,
    };
    for (const o of observations) counts[o.severity] = (counts[o.severity] ?? 0) + 1;
    for (const d of discrepancies) counts[d.severity] = (counts[d.severity] ?? 0) + 1;
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter((d) => d.value > 0);
  }, [observations, discrepancies]);

  const statusDistData = (
    ['Scheduled', 'In Progress', 'Pending Review', 'Completed'] as const
  ).map((st) => ({
    status: st,
    count: sessions.filter((s) => s.status === st).length,
  }));

  return (
    <div className="space-y-6">
      {/* Auditor Control Header */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-[#493722]">
              Auditor Control Center
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF3E6] px-2.5 py-0.5 text-[10px] font-bold text-[#8A611E] ring-1 ring-[#E5C98E]">
              <Lock className="h-3 w-3" /> Read-Only Operational Access · {assignedWarehousesCount} Hub(s)
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#887A68]">
            Verify inventory, receiving, dispatch, bins, and employee tasks. Submit discrepancies for authorized approval.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isMutating}
            onClick={onStartAudit}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C99A45] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B38635] disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Start New Audit</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('inventory-audits')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 text-xs font-semibold text-[#493722] hover:bg-[#EFE2CC]"
          >
            <span>Verify Inventory</span>
          </button>
          <button
            type="button"
            disabled={isMutating}
            onClick={onGenerateReport}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#493722] px-3.5 py-2 text-xs font-semibold text-[#FCE8B3] hover:bg-[#2B1E12] disabled:opacity-60"
          >
            <FileBarChart className="h-3.5 w-3.5 text-[#E5C98E]" />
            <span>Generate Report</span>
          </button>
        </div>
      </section>

      {/* 6 Data-Driven KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <InteractiveCard
              key={kpi.label}
              selected={selectedKpi === kpi.label}
              onClick={() => setSelectedKpi(kpi.label)}
              className="p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#887A68]">
                  {kpi.label}
                </span>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg ${kpi.tone}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#493722]">
                {kpi.value}
              </p>
            </InteractiveCard>
          );
        })}
      </div>

      {/* 5 Integrated Audit Modules */}
      <AuditorModuleTabs
        workspaceData={workspaceData}
        employees={employees}
        inventoryAudits={inventoryAudits}
        discrepancies={discrepancies}
        observations={observations}
        correctiveActions={correctiveActions}
        isMutating={isMutating}
        onCreateFinding={onCreateFinding}
      />

      {/* Analytics Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-4 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs">
          <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#493722]">
            <BarChart3 className="h-4 w-4 text-[#C99A45]" /> Monthly Audit Activity
          </h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyActivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE2CC" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="completed" name="Completed" fill="#829779" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#C99A45" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-4 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs">
          <h3 className="mb-3 text-sm font-bold text-[#493722]">
            Stock Variance &amp; Accuracy (%)
          </h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={varianceChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE2CC" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#829779" radius={[4, 4, 0, 0]} />
                <Bar dataKey="discrepancies" name="Discrepancies" fill="#D97757" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-4 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#493722]">
              Findings Breakdown
            </h3>
            <span className="rounded-full bg-[#E7F0E4] px-2.5 py-0.5 text-[10px] font-bold text-[#5D7A54]">
              {accuracyPct}% Accuracy
            </span>
          </div>
          {findingsPieData.length === 0 ? (
            <div className="space-y-2 pt-2 text-xs">
              {statusDistData.map((st) => (
                <div key={st.status} className="flex items-center justify-between rounded-xl bg-[#FBF6ED] px-3 py-2">
                  <span className="font-medium text-[#493722]">{st.status}</span>
                  <span className="font-bold tabular-nums text-[#C99A45]">{st.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={findingsPieData} dataKey="value" nameKey="name" innerRadius={32} outerRadius={54} paddingAngle={3}>
                      {findingsPieData.map((entry, idx) => (
                        <Cell key={entry.name} fill={DIST_COLORS[idx % DIST_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {findingsPieData.map((d, idx) => (
                  <div key={d.name} className="flex items-center justify-between rounded-lg bg-[#FBF6ED] px-2.5 py-1">
                    <span className="flex items-center gap-1.5 text-[#6B5B4B]">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: DIST_COLORS[idx % DIST_COLORS.length] }} />
                      {d.name}
                    </span>
                    <span className="font-bold text-[#493722]">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Recent Audit Sessions & Audit Reports */}
      <AuditorSessionsAndReportsSection
        sessions={sessions}
        reports={reports}
        observations={observations}
        discrepancies={discrepancies}
        isMutating={isMutating}
        onStartAudit={onStartAudit}
        onGenerateReport={onGenerateReport}
      />
    </div>
  );
}
