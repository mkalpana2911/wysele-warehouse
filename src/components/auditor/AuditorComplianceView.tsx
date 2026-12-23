'use client';

import React, { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SharedWorkspaceData } from '../../hooks/useSharedWorkspace';
import type {
  AuditEvidenceItem,
  AuditObservation,
  CorrectiveActionRecord,
  DiscrepancyRecord,
  PurchaseAuditRecord,
  WarehouseInspectionRecord,
} from '../../types/auditor';
import type { TenantWarehouse } from '../../types/saas';

function statusLabel(score: number): { text: string; tone: string } {
  if (score >= 90) return { text: 'Compliant', tone: 'bg-[#E7F0E4] text-[#5D7A54]' };
  if (score >= 75) return { text: 'Needs Attention', tone: 'bg-amber-100 text-amber-800' };
  return { text: 'Critical', tone: 'bg-rose-100 text-rose-700' };
}

export function AuditorComplianceView({
  warehouses,
  workspaceData,
  discrepancies,
  observations,
  correctiveActions,
  purchases,
  evidence,
  inspections,
}: {
  warehouses: TenantWarehouse[];
  workspaceData?: SharedWorkspaceData;
  discrepancies: DiscrepancyRecord[];
  observations: AuditObservation[];
  correctiveActions: CorrectiveActionRecord[];
  purchases: PurchaseAuditRecord[];
  evidence: AuditEvidenceItem[];
  inspections: WarehouseInspectionRecord[];
}) {
  const pillars = useMemo(() => {
    const invItems = workspaceData?.inventory ?? [];
    const totalSkus = Math.max(1, invItems.length);
    const openInvFindings = observations.filter(
      (o) =>
        (o.status === 'Open' || o.status === 'Under Review') &&
        o.category.toLowerCase().includes('inventory')
    ).length;
    const inventoryCompliance = Math.max(50, Math.round(100 - (openInvFindings / totalSkus) * 100));

    const openDisc = discrepancies.filter((d) => d.status === 'Open').length;
    const stockAccuracy = Math.max(50, Math.round(((totalSkus - openDisc) / totalSkus) * 100));

    const damagedQty = purchases.reduce((s, p) => s + p.damagedQty, 0);
    const orderedQty = Math.max(
      1,
      purchases.reduce((s, p) => s + p.orderedQty, 0)
    );
    const expiryDamagedCompliance = Math.max(
      50,
      Math.round(100 - (damagedQty / orderedQty) * 100)
    );

    const checklistTotal = inspections.reduce((s, i) => s + i.checklist.length, 0);
    const checklistPassed = inspections.reduce(
      (s, i) => s + i.checklist.filter((c) => c.passed).length,
      0
    );
    const bins = workspaceData?.bins ?? [];
    const overUtilized = bins.filter((b) => b.occupied > b.capacity).length;
    const storageSafety =
      checklistTotal > 0
        ? Math.round((checklistPassed / checklistTotal) * 100)
        : Math.max(60, 100 - overUtilized * 5);

    const missingDocs = purchases.filter((p) => p.status === 'Missing Document').length;
    const findingsWithEvidence = observations.filter((o) =>
      evidence.some((e) => e.linkedFindingId === o.id)
    ).length;
    const docBase = observations.length > 0 ? Math.round((findingsWithEvidence / observations.length) * 100) : 100;
    const documentationCompliance = Math.max(50, Math.min(100, docBase - missingDocs * 5));

    return [
      { name: 'Inventory Compliance', score: inventoryCompliance },
      { name: 'Stock Accuracy Compliance', score: stockAccuracy },
      { name: 'Expiry & Damaged Stock', score: expiryDamagedCompliance },
      { name: 'Storage & Safety Compliance', score: storageSafety },
      { name: 'Documentation Compliance', score: documentationCompliance },
    ];
  }, [workspaceData, observations, discrepancies, purchases, inspections, evidence]);

  const overallScore = useMemo(
    () =>
      Math.round(
        pillars.reduce((s, p) => s + p.score, 0) / Math.max(1, pillars.length)
      ),
    [pillars]
  );

  const byWarehouse = useMemo(
    () =>
      warehouses.map((w) => {
        const wSkus = Math.max(
          1,
          (workspaceData?.inventory ?? []).filter((i) => i.warehouseId === w.id).length
        );
        const wOpenDisc = discrepancies.filter(
          (d) => d.warehouseName === w.name && d.status === 'Open'
        ).length;
        const wOpenFind = observations.filter(
          (o) =>
            o.warehouseId === w.id &&
            (o.status === 'Open' || o.status === 'Under Review')
        ).length;
        const wOverdue = correctiveActions.filter(
          (a) => a.warehouseId === w.id && a.status === 'Overdue'
        ).length;
        const score = Math.max(
          50,
          Math.round(100 - ((wOpenDisc + wOpenFind + wOverdue) / wSkus) * 40)
        );
        return {
          name: w.name,
          openIssues: wOpenDisc + wOpenFind + wOverdue,
          score,
        };
      }),
    [warehouses, workspaceData, discrepancies, observations, correctiveActions]
  );

  const trends = useMemo(() => {
    const map = new Map<string, { month: string; issues: number; resolved: number }>();
    for (const o of observations) {
      const m = o.createdAt.slice(0, 7) || 'Current';
      const entry = map.get(m) ?? { month: m, issues: 0, resolved: 0 };
      entry.issues += 1;
      if (o.status === 'Resolved' || o.status === 'Closed') entry.resolved += 1;
      map.set(m, entry);
    }
    return Array.from(map.values())
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((x) => ({
        month: x.month,
        compliance: Math.max(60, Math.round(100 - (x.issues - x.resolved) * 5)),
      }));
  }, [observations]);

  const pendingIssues = useMemo(
    () =>
      observations.filter((o) => o.status === 'Open' || o.status === 'Under Review'),
    [observations]
  );

  const nonComplianceHistory = useMemo(
    () => [
      ...observations.map((o) => ({
        id: o.id,
        title: o.title,
        warehouse: o.warehouseName,
        severity: o.severity,
        status: o.status,
        date: o.createdAt,
      })),
      ...discrepancies.map((d) => ({
        id: d.id,
        title: d.title,
        warehouse: d.warehouseName,
        severity: d.severity,
        status: d.status,
        date: d.createdAt,
      })),
    ],
    [observations, discrepancies]
  );

  const overallBadge = statusLabel(overallScore);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722] flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#829779]" /> Compliance Overview
          </h1>
          <p className="text-xs text-[#6B5D4D]">
            Live compliance posture calculated from inventory balances, discrepancies, inspections, and evidence.
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${overallBadge.tone}`}>
          Overall Status: {overallBadge.text} ({overallScore}%)
        </span>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4 text-xs">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4">
          <p className="text-[#6B5D4D]">Overall Compliance</p>
          <p className="mt-1 text-2xl font-bold text-[#5D7A54]">{overallScore}%</p>
        </div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4">
          <p className="text-[#6B5D4D]">Pending Compliance Issues</p>
          <p className="mt-1 text-2xl font-bold text-[#C99A45]">{pendingIssues.length}</p>
        </div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4">
          <p className="text-[#6B5D4D]">Overdue Actions</p>
          <p className="mt-1 text-2xl font-bold text-rose-700">
            {correctiveActions.filter((a) => a.status === 'Overdue').length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4">
          <p className="text-[#6B5D4D]">Evidence Coverage</p>
          <p className="mt-1 text-2xl font-bold text-[#493722]">{evidence.length} files</p>
        </div>
      </div>

      {/* 5 Compliance Pillars */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs md:grid-cols-5 text-xs">
        {pillars.map((p) => {
          const badge = statusLabel(p.score);
          return (
            <div key={p.name} className="space-y-2 rounded-xl bg-[#FAF5EC] p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#493722]">{p.name}</span>
              </div>
              <p className="text-xl font-bold text-[#493722]">{p.score}%</p>
              <div className="h-2 w-full rounded-full bg-[#EDE3D4] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#829779]"
                  style={{ width: `${p.score}%` }}
                />
              </div>
              <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.tone}`}>
                {badge.text}
              </span>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-[#493722]">Compliance by Warehouse (%)</h3>
          <div className="mt-3 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byWarehouse}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE3D4" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B5D4D' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6B5D4D' }} />
                <Tooltip />
                <Bar dataKey="score" name="Compliance %" fill="#829779" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-[#493722]">Compliance Trend Over Time</h3>
          <div className="mt-3 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE3D4" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B5D4D' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6B5D4D' }} />
                <Tooltip />
                <Line type="monotone" dataKey="compliance" name="Compliance %" stroke="#C99A45" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pending Compliance Issues & Non-Compliance History */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-2.5">
          <h3 className="text-sm font-bold text-[#493722] flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 text-amber-600" /> Pending Compliance Issues ({pendingIssues.length})
          </h3>
          {pendingIssues.length === 0 ? (
            <p className="text-[#5D7A54] flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> All compliance issues resolved.</p>
          ) : (
            pendingIssues.map((o) => (
              <div key={o.id} className="rounded-xl border border-[#EDE3D4] bg-[#FAF5EC] p-3">
                <p className="font-bold text-[#493722]">{o.id} · {o.title}</p>
                <p className="text-[11px] text-[#6B5D4D]">{o.warehouseName} · {o.severity} · {o.status}</p>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-2.5">
          <h3 className="text-sm font-bold text-[#493722]">Non-Compliance History ({nonComplianceHistory.length})</h3>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {nonComplianceHistory.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl border border-[#EDE3D4] p-2.5">
                <div>
                  <p className="font-semibold text-[#493722]">{h.id} · {h.title}</p>
                  <p className="text-[11px] text-[#887A68]">{h.warehouse} · {h.date}</p>
                </div>
                <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">{h.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
