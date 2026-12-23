'use client';

import React, { useMemo, useState } from 'react';
import { Download, FileBarChart } from 'lucide-react';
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
import {
  downloadAuditReportFile,
  exportRowsToExcel,
  openPrintablePdfReport,
} from '../../services/auditorService';
import type {
  AuditObservation,
  AuditReportRecord,
  AuditSession,
  CorrectiveActionRecord,
  DiscrepancyRecord,
} from '../../types/auditor';

const SEV_COLORS = ['#DC2626', '#D97706', '#C99A45', '#829779'];

export function AuditorReportsView({
  reports,
  sessions,
  observations,
  discrepancies,
  correctiveActions,
  warehouses,
  auditorName,
  onGenerateReport,
}: {
  reports: AuditReportRecord[];
  sessions: AuditSession[];
  observations: AuditObservation[];
  discrepancies: DiscrepancyRecord[];
  correctiveActions: CorrectiveActionRecord[];
  warehouses: Array<{ id: string; name: string }>;
  auditorName: string;
  onGenerateReport: (r: { warehouseId: string; title: string; period: string }) => Promise<void>;
}) {
  const [whFilter, setWhFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [category, setCategory] = useState<AuditReportRecord['category']>('Inventory');

  const inRange = React.useCallback(
    (d: string) => {
      const day = d.slice(0, 10);
      if (fromDate && day < fromDate) return false;
      if (toDate && day > toDate) return false;
      return true;
    },
    [fromDate, toDate]
  );

  const fSessions = useMemo(
    () =>
      sessions.filter(
        (s) => (whFilter === 'All' || s.warehouseName === whFilter) && inRange(s.startDate)
      ),
    [sessions, whFilter, inRange]
  );

  const fFindings = useMemo(
    () =>
      observations.filter(
        (o) => (whFilter === 'All' || o.warehouseName === whFilter) && inRange(o.createdAt)
      ),
    [observations, whFilter, inRange]
  );

  const fActions = useMemo(
    () =>
      correctiveActions.filter(
        (a) => (whFilter === 'All' || a.warehouseName === whFilter) && inRange(a.createdAt)
      ),
    [correctiveActions, whFilter, inRange]
  );

  const fDiscrepancies = useMemo(
    () =>
      discrepancies.filter(
        (d) => (whFilter === 'All' || d.warehouseName === whFilter) && inRange(d.createdAt)
      ),
    [discrepancies, whFilter, inRange]
  );

  const kpis = useMemo(() => {
    const openFindings = fFindings.filter((f) => f.status === 'Open' || f.status === 'Under Review').length;
    const resolvedFindings = fFindings.filter((f) => f.status === 'Resolved' || f.status === 'Closed').length;
    const criticalHigh = fFindings.filter((f) => f.severity === 'Critical' || f.severity === 'High').length;
    const pendingActions = fActions.filter((a) => a.status === 'Pending' || a.status === 'In Progress').length;
    const overdueActions = fActions.filter((a) => a.status === 'Overdue').length;
    const compliancePct =
      fFindings.length === 0
        ? 100
        : Math.max(0, Math.round(((resolvedFindings + Math.max(0, fSessions.length - openFindings)) / (fFindings.length + Math.max(1, fSessions.length))) * 100));
    return {
      totalAudits: fSessions.length,
      totalFindings: fFindings.length,
      openFindings,
      resolvedFindings,
      criticalHigh,
      pendingActions,
      overdueActions,
      compliancePct,
    };
  }, [fSessions, fFindings, fActions]);

  const severityData = useMemo(
    () =>
      (['Critical', 'High', 'Medium', 'Low'] as const).map((sev) => ({
        name: sev,
        value: fFindings.filter((f) => f.severity === sev).length,
      })),
    [fFindings]
  );

  const monthlyTrends = useMemo(() => {
    const map = new Map<string, { month: string; audits: number; findings: number }>();
    for (const s of fSessions) {
      const m = s.startDate.slice(0, 7) || 'Current';
      const entry = map.get(m) ?? { month: m, audits: 0, findings: 0 };
      entry.audits += 1;
      map.set(m, entry);
    }
    for (const f of fFindings) {
      const m = f.createdAt.slice(0, 7) || 'Current';
      const entry = map.get(m) ?? { month: m, audits: 0, findings: 0 };
      entry.findings += 1;
      map.set(m, entry);
    }
    return Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [fSessions, fFindings]);

  const warehousePerf = useMemo(
    () =>
      warehouses.map((w) => {
        const wAudits = sessions.filter((s) => s.warehouseId === w.id).length;
        const wFindings = observations.filter((o) => o.warehouseId === w.id);
        const wOpen = wFindings.filter((o) => o.status === 'Open' || o.status === 'Under Review').length;
        const wResolved = wFindings.filter((o) => o.status === 'Resolved' || o.status === 'Closed').length;
        const wOverdue = correctiveActions.filter((a) => a.warehouseId === w.id && a.status === 'Overdue').length;
        const score = Math.max(55, 100 - wOpen * 6 - wOverdue * 8);
        return {
          name: w.name,
          audits: wAudits,
          findings: wFindings.length,
          open: wOpen,
          resolved: wResolved,
          overdue: wOverdue,
          score,
        };
      }),
    [warehouses, sessions, observations, correctiveActions]
  );

  const exportAnalyticsPdf = () => {
    openPrintablePdfReport(
      `WareFlow Audit Analytics Report (${whFilter})`,
      `Generated ${new Date().toISOString().slice(0, 10)} by ${auditorName}`,
      [
        { label: 'Total Audits', value: kpis.totalAudits },
        { label: 'Total Findings', value: kpis.totalFindings },
        { label: 'Open / Resolved', value: `${kpis.openFindings} / ${kpis.resolvedFindings}` },
        { label: 'Compliance Score', value: `${kpis.compliancePct}%` },
      ],
      ['Warehouse', 'Audits', 'Findings', 'Open', 'Resolved', 'Overdue Actions', 'Compliance %'],
      warehousePerf.map((w) => [w.name, w.audits, w.findings, w.open, w.resolved, w.overdue, `${w.score}%`])
    );
  };

  const exportAnalyticsExcel = () => {
    exportRowsToExcel(
      `WareFlow-Audit-Analytics-${new Date().toISOString().slice(0, 10)}.xls`,
      'Audit Analytics',
      ['Finding ID', 'Title', 'Warehouse', 'Category', 'Severity', 'Status', 'Date', 'Assigned To'],
      fFindings.map((f) => [
        f.id,
        f.title,
        f.warehouseName,
        f.category,
        f.severity,
        f.status,
        f.createdAt,
        f.assignedToName ?? 'Unassigned',
      ])
    );
  };

  const targetWh = warehouses.find((w) => w.name === whFilter) ?? warehouses[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722] flex items-center gap-2">
            <FileBarChart className="h-5 w-5 text-[#C99A45]" /> Reports &amp; Analytics
          </h1>
          <p className="text-xs text-[#6B5D4D]">
            Live database-driven audit metrics, warehouse performance, trends, and PDF / Excel exports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button type="button" onClick={exportAnalyticsPdf} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3.5 py-2 font-semibold text-[#493722] hover:bg-[#FAF3E6] cursor-pointer">
            <Download className="h-3.5 w-3.5 text-[#C99A45]" /> Export PDF
          </button>
          <button type="button" onClick={exportAnalyticsExcel} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3.5 py-2 font-semibold text-[#493722] hover:bg-[#FAF3E6] cursor-pointer">
            <Download className="h-3.5 w-3.5 text-[#829779]" /> Export Excel
          </button>
          <button
            type="button"
            onClick={() =>
              void onGenerateReport({
                warehouseId: targetWh?.id ?? '',
                title: `${category} Audit Report — ${whFilter === 'All' ? 'All Warehouses' : whFilter}`,
                period: fromDate && toDate ? `${fromDate} to ${toDate}` : new Date().toISOString().slice(0, 10),
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 font-semibold text-white hover:bg-[#B48534] cursor-pointer"
          >
            <FileBarChart className="h-3.5 w-3.5" /> Save Snapshot Report
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-3.5 shadow-2xs md:grid-cols-4 text-xs">
        <select value={whFilter} onChange={(e) => setWhFilter(e.target.value)} className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5">
          <option value="All">All Warehouses</option>
          {warehouses.map((w) => <option key={w.id} value={w.name}>{w.name}</option>)}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value as AuditReportRecord['category'])} className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5">
          <option value="Inventory">Inventory Report</option>
          <option value="Operational">Operational Report</option>
          <option value="Audit Performance">Audit Performance</option>
        </select>
        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5" />
        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5" />
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 text-xs">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><span className="text-[#6B5D4D]">Total Audits Conducted</span><p className="mt-1 text-2xl font-bold text-[#493722]">{kpis.totalAudits}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><span className="text-[#6B5D4D]">Total Findings</span><p className="mt-1 text-2xl font-bold text-[#493722]">{kpis.totalFindings}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><span className="text-[#6B5D4D]">Open / Resolved Findings</span><p className="mt-1 text-2xl font-bold text-[#C99A45]">{kpis.openFindings} <span className="text-sm text-[#829779]">/ {kpis.resolvedFindings}</span></p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><span className="text-[#6B5D4D]">Critical &amp; High Severity</span><p className="mt-1 text-2xl font-bold text-rose-700">{kpis.criticalHigh}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><span className="text-[#6B5D4D]">Pending Corrective Actions</span><p className="mt-1 text-2xl font-bold text-amber-700">{kpis.pendingActions}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><span className="text-[#6B5D4D]">Overdue Corrective Actions</span><p className="mt-1 text-2xl font-bold text-rose-700">{kpis.overdueActions}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><span className="text-[#6B5D4D]">Discrepancies Logged</span><p className="mt-1 text-2xl font-bold text-[#493722]">{fDiscrepancies.length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><span className="text-[#6B5D4D]">Compliance Performance</span><p className="mt-1 text-2xl font-bold text-[#5D7A54]">{kpis.compliancePct}%</p></div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-[#493722]">Monthly Audit &amp; Finding Trends</h3>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE3D4" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B5D4D' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6B5D4D' }} />
                <Tooltip />
                <Bar dataKey="audits" name="Audits" fill="#829779" radius={[6, 6, 0, 0]} />
                <Bar dataKey="findings" name="Findings" fill="#C99A45" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-[#493722]">Finding Severity Distribution</h3>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={severityData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                  {severityData.map((_, i) => <Cell key={i} fill={SEV_COLORS[i % SEV_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Warehouse Performance Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3">Audits</th>
              <th className="px-4 py-3">Findings</th>
              <th className="px-4 py-3">Open</th>
              <th className="px-4 py-3">Resolved</th>
              <th className="px-4 py-3">Overdue Actions</th>
              <th className="px-4 py-3">Compliance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {warehousePerf.map((w) => (
              <tr key={w.name}>
                <td className="px-4 py-3 font-bold text-[#493722]">{w.name}</td>
                <td className="px-4 py-3">{w.audits}</td>
                <td className="px-4 py-3">{w.findings}</td>
                <td className="px-4 py-3 text-amber-700 font-semibold">{w.open}</td>
                <td className="px-4 py-3 text-[#5D7A54] font-semibold">{w.resolved}</td>
                <td className="px-4 py-3 text-rose-700 font-semibold">{w.overdue}</td>
                <td className="px-4 py-3 font-bold text-[#493722]">{w.score}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Saved Reports History */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-[#493722]">Generated Audit Reports ({reports.length})</h3>
        {reports.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs text-xs">
            <div>
              <p className="font-bold text-[#493722]">{r.title}</p>
              <p className="text-[11px] text-[#887A68]">{r.id} &middot; {r.generatedDate} &middot; {r.recommendation}</p>
            </div>
            <div className="flex gap-2">
              {(['csv', 'excel', 'pdf'] as const).map((fmt) => (
                <button key={fmt} type="button" onClick={() => downloadAuditReportFile(r, fmt)} className="inline-flex items-center gap-1 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5 py-1.5 text-[11px] font-semibold text-[#493722] uppercase hover:bg-[#EFE2CC] cursor-pointer">
                  <Download className="h-3 w-3 text-[#C99A45]" /> {fmt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
