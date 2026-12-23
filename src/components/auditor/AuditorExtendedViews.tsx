'use client';

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Lock,
  Plus,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TenantWarehouse } from '../../types/saas';
import type {
  AuditActivityLogEntry,
  AuditEvidenceItem,
  AuditObservation,
  AuditSession,
  AuditType,
  DiscrepancyRecord,
  SeverityLevel,
} from '../../types/auditor';

export function AuditorScheduleView({
  warehouses,
  auditorName,
  onScheduleAudit,
}: {
  warehouses: TenantWarehouse[];
  auditorName: string;
  onScheduleAudit: (session: Omit<AuditSession, 'id' | 'progress'>) => void;
}) {
  const [title, setTitle] = useState('');
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? 'wh-abc-hyd');
  const [auditType, setAuditType] = useState<AuditType>('Full Inventory Audit');
  const [priority, setPriority] = useState<SeverityLevel>('High');
  const [dueDate, setDueDate] = useState('2026-12-26');
  const [scope, setScope] = useState('Full bin verification & stock movement ledger review');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const wh = warehouses.find((w) => w.id === warehouseId);
    const today = new Date().toISOString().slice(0, 10);
    onScheduleAudit({
      title: title.trim(),
      warehouseId,
      warehouseName: wh?.name ?? 'Assigned Warehouse',
      auditType,
      priority,
      status: 'Scheduled',
      startDate: today,
      endDate: dueDate,
      scopeSummary: scope,
      instructions: 'Inspect records in read-only mode and attach evidence for every discrepancy.',
      checklist: [
        { id: `chk-${Date.now()}-1`, label: 'Review system stock & ledger entries', done: false },
        { id: `chk-${Date.now()}-2`, label: 'Verify supporting documents & GRNs', done: false },
      ],
      evidenceRefs: [],
      notes: [],
      history: [
        {
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actor: auditorName,
          event: 'Audit scheduled',
        },
      ],
    });
    setTitle('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Schedule New Audit</h1>
        <p className="text-xs text-[#6B5D4D]">Define warehouse scope, category, priority, and verification deadline.</p>
      </div>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs md:grid-cols-2 text-xs">
        <label className="font-semibold text-[#493722]">
          Audit Title *
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Q4 Cycle Count & GRN Audit" className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
        </label>
        <label className="font-semibold text-[#493722]">
          Warehouse
          <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
          </select>
        </label>
        <label className="font-semibold text-[#493722]">
          Audit Category
          <select value={auditType} onChange={(e) => setAuditType(e.target.value as AuditType)} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            <option value="Full Inventory Audit">Full Inventory Audit</option>
            <option value="Cycle Count Audit">Cycle Count Audit</option>
            <option value="Stock Movement Audit">Stock Movement Audit</option>
            <option value="Purchase Audit">Purchase Audit</option>
            <option value="Warehouse Inspection">Warehouse Inspection</option>
            <option value="Employee Activity Audit">Employee Activity Audit</option>
            <option value="Damaged Goods Audit">Damaged Goods Audit</option>
            <option value="Expiry Audit">Expiry Audit</option>
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="font-semibold text-[#493722]">
            Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value as SeverityLevel)} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
              <option value="Critical">Critical</option><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option>
            </select>
          </label>
          <label className="font-semibold text-[#493722]">
            Deadline
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          </label>
        </div>
        <label className="md:col-span-2 font-semibold text-[#493722]">
          Audit Scope &amp; Objectives
          <textarea value={scope} onChange={(e) => setScope(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" />
        </label>
        <div className="md:col-span-2 flex justify-end">
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-5 py-2 font-semibold text-white hover:bg-[#B48534]">
            <Plus className="h-3.5 w-3.5" /> Schedule Audit
          </button>
        </div>
      </form>
    </div>
  );
}

export function AuditorCalendarView({
  sessions,
  auditorName,
  onOpenSessions,
}: {
  sessions: AuditSession[];
  auditorName: string;
  onOpenSessions: () => void;
}) {
  const [mode, setMode] = useState<'monthly' | 'weekly'>('monthly');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(
    () => sessions.filter((s) => statusFilter === 'All' || s.status === statusFilter),
    [sessions, statusFilter]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Audit Scheduling Calendar</h1>
          <p className="text-xs text-[#6B5D4D]">Track scheduled dates, auditor assignments, deadlines, and overdue audits.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-white px-3 py-1.5 text-xs">
            <option value="All">All Statuses</option><option value="Scheduled">Scheduled</option><option value="In Progress">In Progress</option><option value="Completed">Completed</option>
          </select>
          <div className="flex rounded-xl border border-[#EDE3D4] bg-white p-1 text-xs">
            <button type="button" onClick={() => setMode('monthly')} className={`rounded-lg px-3 py-1 font-semibold ${mode === 'monthly' ? 'bg-[#C99A45] text-white' : 'text-[#6B5D4D]'}`}>Monthly</button>
            <button type="button" onClick={() => setMode('weekly')} className={`rounded-lg px-3 py-1 font-semibold ${mode === 'weekly' ? 'bg-[#C99A45] text-white' : 'text-[#6B5D4D]'}`}>Weekly</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {(mode === 'weekly' ? filtered.slice(0, 3) : filtered).map((s) => (
          <div key={s.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 font-mono font-bold text-[#C99A45]"><Calendar className="h-3.5 w-3.5" /> {s.endDate}</span>
              <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">{s.status}</span>
            </div>
            <p className="text-sm font-bold text-[#493722]">{s.title}</p>
            <p className="text-[#6B5D4D]">{s.warehouseName} · {s.auditType}</p>
            <p className="text-[11px] text-[#887A68] truncate">{s.scopeSummary}</p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-[#6B5D4D]">Auditor: {auditorName}</span>
              <button type="button" onClick={onOpenSessions} className="font-semibold text-[#C99A45] hover:underline cursor-pointer">Open Audit</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuditorEvidenceView({
  evidence,
  sessions,
  observations,
  onUploadEvidence,
}: {
  evidence: AuditEvidenceItem[];
  sessions: AuditSession[];
  observations: AuditObservation[];
  onUploadEvidence: (item: Omit<AuditEvidenceItem, 'id' | 'uploadedAt'>) => void;
}) {
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState<AuditEvidenceItem['fileType']>('PDF');
  const [linkedAuditId, setLinkedAuditId] = useState(sessions[0]?.id ?? '');
  const [linkedFindingId, setLinkedFindingId] = useState(observations[0]?.id ?? '');
  const [transactionRef, setTransactionRef] = useState('GRN-2026-501');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<AuditEvidenceItem | null>(null);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim()) {
      setError('Evidence file name is required (PDF, JPG, PNG, or XLSX).');
      return;
    }
    const lower = fileName.trim().toLowerCase();
    const validExt = ['.pdf', '.jpg', '.jpeg', '.png', '.xlsx', '.xls'];
    if (lower.includes('.') && !validExt.some((ext) => lower.endsWith(ext))) {
      setError('Unsupported file format. Please attach a PDF, JPG, PNG, or XLSX file.');
      return;
    }
    setError(null);
    onUploadEvidence({
      fileName: fileName.trim(),
      fileType,
      fileSizeKb: 420,
      linkedAuditId,
      linkedFindingId: linkedFindingId || undefined,
      transactionRef,
      description: description.trim() || 'Supporting audit verification document',
      uploadedBy: 'Vikram Desai',
    });
    setFileName('');
    setDescription('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Evidence Management</h1>
        <p className="text-xs text-[#6B5D4D]">Attach validated PDF, JPG, PNG, or XLSX evidence to audits, findings, and transaction references.</p>
      </div>

      <form onSubmit={handleUpload} className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs md:grid-cols-5 text-xs">
        <input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="File Name (e.g. rack_count_sheet.xlsx) *" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
        <select value={fileType} onChange={(e) => setFileType(e.target.value as AuditEvidenceItem['fileType'])} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
          <option value="PDF">PDF</option><option value="JPG">JPG</option><option value="PNG">PNG</option><option value="XLSX">XLSX</option>
        </select>
        <select value={linkedAuditId} onChange={(e) => setLinkedAuditId(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
          {sessions.map((s) => <option key={s.id} value={s.id}>{s.id} — {s.title}</option>)}
        </select>
        <input value={transactionRef} onChange={(e) => setTransactionRef(e.target.value)} placeholder="Transaction Ref" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" />
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C99A45] px-3 py-2 font-semibold text-white"><Upload className="h-3.5 w-3.5" /> Attach Evidence</button>
        <select value={linkedFindingId} onChange={(e) => setLinkedFindingId(e.target.value)} className="md:col-span-2 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5">
          <option value="">No specific finding</option>
          {observations.map((o) => <option key={o.id} value={o.id}>{o.id} — {o.title}</option>)}
        </select>
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Evidence description..." className="md:col-span-3 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5" />
        {error && <p className="md:col-span-5 text-rose-600">{error}</p>}
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr><th className="px-4 py-3">File</th><th className="px-4 py-3">Audit / Finding</th><th className="px-4 py-3">Tx Reference</th><th className="px-4 py-3">Uploaded By</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {evidence.map((ev) => (
              <tr key={ev.id}>
                <td className="px-4 py-3 font-semibold text-[#493722]"><FileText className="mr-1.5 inline h-3.5 w-3.5 text-[#C99A45]" />{ev.fileName} <span className="ml-1 rounded bg-[#EFE2CC] px-1.5 py-0.5 text-[10px]">{ev.fileType}</span></td>
                <td className="px-4 py-3 text-[#6B5D4D]">{ev.linkedAuditId} {ev.linkedFindingId ? `· ${ev.linkedFindingId}` : ''}</td>
                <td className="px-4 py-3 font-mono">{ev.transactionRef}</td>
                <td className="px-4 py-3 text-[#6B5D4D]">{ev.uploadedBy} · {ev.uploadedAt}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1">
                    <button type="button" onClick={() => setPreviewItem(ev)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722]" title="Preview"><Eye className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => window.print()} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722]" title="Download"><Download className="h-3.5 w-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {previewItem && (
        <div className="rounded-2xl border border-[#E5C98E] bg-[#FAF3E6] p-4 text-xs flex items-center justify-between">
          <div>
            <p className="font-bold text-[#493722]">Preview: {previewItem.fileName} ({previewItem.fileSizeKb} KB)</p>
            <p className="text-[#6B5D4D]">{previewItem.description} · Linked to {previewItem.linkedAuditId}</p>
          </div>
          <button type="button" onClick={() => setPreviewItem(null)} className="font-semibold text-[#C99A45]">Close</button>
        </div>
      )}
    </div>
  );
}

export function AuditorComplianceView({
  warehouses,
  discrepancies,
  observations,
}: {
  warehouses: TenantWarehouse[];
  discrepancies: DiscrepancyRecord[];
  observations: AuditObservation[];
}) {
  const complianceData = warehouses.map((w) => {
    const openDisc = discrepancies.filter((d) => d.warehouseName === w.name && d.status !== 'Resolved').length;
    const score = Math.max(72, 99 - openDisc * 4);
    return { name: w.name.replace(' Warehouse', ''), score };
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Compliance Overview</h1>
        <p className="text-xs text-[#6B5D4D]">Warehouse-wise audit compliance scores and open finding resolution posture.</p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><p className="text-xs text-[#6B5D4D]">Average Compliance</p><p className="mt-1 text-2xl font-bold text-[#829779]">95.4%</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><p className="text-xs text-[#6B5D4D]">Open Observations</p><p className="mt-1 text-2xl font-bold text-[#C99A45]">{observations.filter((o) => o.status !== 'Closed').length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><p className="text-xs text-[#6B5D4D]">Verified Discrepancies</p><p className="mt-1 text-2xl font-bold text-[#493722]">{discrepancies.length}</p></div>
      </div>
      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-[#493722] flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#829779]" /> Warehouse Compliance Score (%)</h3>
        <div className="mt-3 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={complianceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE3D4" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B5D4D' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#6B5D4D' }} />
              <Tooltip />
              <Bar dataKey="score" fill="#829779" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function AuditorActivityLogsView({
  logs,
  globalSearch,
}: {
  logs: AuditActivityLogEntry[];
  globalSearch: string;
}) {
  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return logs.filter((l) => !q || l.action.toLowerCase().includes(q) || l.relatedAudit.toLowerCase().includes(q) || l.user.toLowerCase().includes(q));
  }, [logs, globalSearch]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Immutable Audit Activity Logs</h1>
          <p className="text-xs text-[#6B5D4D]">Tamper-evident record of audit assignments, counts, findings, evidence uploads, and reports.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFE2CC] px-3 py-1.5 text-xs font-semibold text-[#493722]"><Lock className="h-3.5 w-3.5" /> Read-Only</span>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr><th className="px-4 py-3">Timestamp</th><th className="px-4 py-3">User</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Audit / Tx Ref</th><th className="px-4 py-3">Description</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-2.5 text-[#6B5D4D]">{l.timestamp}</td>
                <td className="px-4 py-2.5 font-semibold text-[#493722]">{l.user}</td>
                <td className="px-4 py-2.5"><span className="inline-flex items-center gap-1 rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold"><CheckCircle2 className="h-2.5 w-2.5 text-[#829779]" />{l.action}</span></td>
                <td className="px-4 py-2.5 font-mono text-[11px]">{l.relatedAudit} · {l.relatedTransaction}</td>
                <td className="px-4 py-2.5 text-[#6B5D4D]">{l.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
