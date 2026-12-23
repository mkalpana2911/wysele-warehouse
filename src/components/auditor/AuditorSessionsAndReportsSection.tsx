'use client';

import React, { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FileBarChart,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type {
  AuditObservation,
  AuditReportRecord,
  AuditSession,
  DiscrepancyRecord,
} from '../../types/auditor';

export function AuditorSessionsAndReportsSection({
  sessions,
  reports,
  observations,
  discrepancies,
  isMutating = false,
  onStartAudit,
  onGenerateReport,
}: {
  sessions: AuditSession[];
  reports: AuditReportRecord[];
  observations: AuditObservation[];
  discrepancies: DiscrepancyRecord[];
  isMutating?: boolean;
  onStartAudit: () => void;
  onGenerateReport: () => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AuditSession['status']>('ALL');
  const [detailSession, setDetailSession] = useState<AuditSession | null>(null);

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sessions.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.auditType.toLowerCase().includes(q) ||
        s.warehouseName.toLowerCase().includes(q) ||
        s.scopeSummary.toLowerCase().includes(q)
      );
    });
  }, [sessions, search, statusFilter]);

  const openFindingsCount =
    observations.filter((o) => o.status !== 'Verified').length +
    discrepancies.filter((d) => d.status === 'Open').length;

  const handleDownloadPdf = (rep: AuditReportRecord) => {
    const win = window.open('', '_blank', 'width=820,height=720');
    if (!win) return;
    win.document.write(`
      <html>
        <head><title>${rep.title} — WareFlow Audit Report</title></head>
        <body style="font-family:Arial,sans-serif;padding:32px;color:#2B1E12;background:#FBF6ED;">
          <h1 style="margin:0 0 6px;color:#493722;">WareFlow Audit Compliance Report</h1>
          <p style="margin:0 0 20px;color:#7A634A;">Report ID: ${rep.id} · Generated ${rep.generatedDate} by ${rep.auditorName}</p>
          <div style="background:#fff;border:1px solid #EDE3D4;border-radius:12px;padding:20px;">
            <p><strong>Title:</strong> ${rep.title}</p>
            <p><strong>Warehouse:</strong> ${rep.warehouseName}</p>
            <p><strong>Audit Scope:</strong> ${rep.scope}</p>
            <p><strong>Discrepancies Recorded:</strong> ${rep.discrepanciesCount}</p>
            <p><strong>Unresolved Findings:</strong> ${openFindingsCount}</p>
            <p><strong>Summary:</strong> ${rep.recommendation}</p>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Recent Audit Sessions Table */}
      <section className="lg:col-span-7 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#2B1E12]">Recent Audit Sessions</h3>
            <p className="text-[11px] text-[#7A634A]">
              Tenant-scoped audit history with search and status filters
            </p>
          </div>
          <button
            type="button"
            disabled={isMutating}
            onClick={onStartAudit}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#C99A45] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B48534] disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" /> New Session
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-[180px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#887A68]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Audit ID, type, warehouse..."
              className="w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#C99A45]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | AuditSession['status'])
            }
            className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs font-semibold text-[#493722] outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="In Progress">In Progress</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#EDE3D4]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[10px] uppercase text-[#7A634A]">
              <tr>
                <th className="px-3 py-2.5">Audit ID</th>
                <th className="px-3 py-2.5">Type &amp; Warehouse</th>
                <th className="px-3 py-2.5">Date &amp; Auditor</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Findings</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EDE2]">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-[#7A634A]">
                    No audit sessions match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredSessions.slice(0, 6).map((s) => {
                  const findingsCount = discrepancies.filter(
                    (d) => d.sessionId === s.id || d.warehouseName === s.warehouseName
                  ).length;
                  return (
                    <tr key={s.id} className="hover:bg-[#FBF6ED]/60">
                      <td className="px-3 py-2.5 font-mono font-bold text-[#8A611E]">{s.id}</td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-[#2B1E12]">{s.auditType}</p>
                        <p className="text-[10px] text-[#7A634A]">{s.warehouseName}</p>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="text-[#493722]">{s.startDate}</p>
                        <p className="text-[10px] text-[#7A634A]">{s.priority} Priority</p>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${s.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold tabular-nums">{findingsCount}</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDetailSession(s)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DECBB0] bg-[#FAF3E6] px-2.5 py-1 text-[11px] font-semibold text-[#493722] hover:bg-[#EFE3CF]"
                        >
                          <Eye className="h-3 w-3 text-[#C99A45]" /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Reports Section */}
      <section className="lg:col-span-5 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#2B1E12]">Audit Reports</h3>
            <p className="text-[11px] text-[#7A634A]">
              {discrepancies.length} discrepancies · {openFindingsCount} unresolved findings
            </p>
          </div>
          <button
            type="button"
            disabled={isMutating}
            onClick={onGenerateReport}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#493722] px-3 py-1.5 text-xs font-bold text-[#FCE8B3] hover:bg-[#2B1E12] disabled:opacity-60"
          >
            <FileBarChart className="h-3.5 w-3.5 text-[#E5C98E]" /> Generate Report
          </button>
        </div>

        <div className="space-y-2.5">
          {reports.length === 0 ? (
            <p className="rounded-xl border border-[#F3EDE2] bg-[#FBF6ED] p-6 text-center text-xs text-[#7A634A]">
              No audit reports generated yet. Click &ldquo;Generate Report&rdquo; to create one from live records.
            </p>
          ) : (
            reports.slice(0, 5).map((rep) => (
              <div key={rep.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#EFE3CF] bg-[#FBF6ED]/70 p-3 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#2B1E12]">{rep.title}</p>
                  <p className="text-[11px] text-[#6B5D4D]">
                    {rep.warehouseName} · {rep.generatedDate} · {rep.discrepanciesCount} discrepancies
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(rep)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#DECBB0] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#493722] hover:bg-[#FAF3E6]"
                >
                  <Download className="h-3 w-3 text-[#C99A45]" /> PDF
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {detailSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#E5D4B8] bg-white p-5 text-xs shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-[#EFE3CF] pb-2.5">
              <h4 className="text-sm font-bold text-[#2B1E12]">
                Session {detailSession.id} — {detailSession.title}
              </h4>
              <button type="button" onClick={() => setDetailSession(null)} className="cursor-pointer p-1 text-[#7A634A]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5 text-[#5D4E3D]">
              <p><strong>Audit Type:</strong> {detailSession.auditType}</p>
              <p><strong>Warehouse:</strong> {detailSession.warehouseName}</p>
              <p><strong>Priority:</strong> {detailSession.priority}</p>
              <p><strong>Scheduled Date:</strong> {detailSession.startDate}</p>
              <p><strong>Status:</strong> {detailSession.status}</p>
              <p><strong>Progress:</strong> {detailSession.progress}%</p>
              <p><strong>Summary:</strong> {detailSession.scopeSummary || 'Active verification session.'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
