'use client';

import { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  CheckSquare,
  Download,
  FileBarChart,
  FileSearch,
  HelpCircle,
  Plus,
  RotateCcw,
  User,
} from 'lucide-react';
import { downloadAuditReportFile } from '../../services/auditorService';
import type {
  AuditObservation,
  AuditReportRecord,
  AuditorNotification,
  AuditorSupportTicket,
  CorrectiveActionRecord,
  CorrectiveActionStatus,
  DiscrepancyCategory,
  ObservationStatus,
  SeverityLevel,
} from '../../types/auditor';
import type { DemoSessionUser } from '../../types/auth';

export function AuditorObservationsView({
  observations,
  warehouses,
  onCreateObservation,
  onUpdateStatus,
}: {
  observations: AuditObservation[];
  warehouses: Array<{ id: string; name: string }>;
  onCreateObservation: (obs: AuditObservation) => void;
  onUpdateStatus: (id: string, status: ObservationStatus) => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [whName, setWhName] = useState(warehouses[0]?.name ?? 'Hyderabad Warehouse');
  const [severity, setSeverity] = useState<SeverityLevel>('High');
  const [category, setCategory] = useState<DiscrepancyCategory>('Damaged products');
  const [description, setDescription] = useState('');
  const [recommendation, setRecommendation] = useState('');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileSearch className="h-4 w-4 text-[#C99A45]" />
          <h2 className="text-sm font-bold text-[#493722]">
            Audit Observations ({observations.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Record Observation
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {observations.map((o) => (
          <div
            key={o.id}
            className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-2.5 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-[#493722]">{o.title}</p>
                <p className="text-[11px] text-[#887A68]">
                  {o.id} &middot; {o.warehouseName} &middot; {o.severity}
                </p>
              </div>
              <select
                value={o.status}
                onChange={(e) =>
                  onUpdateStatus(o.id, e.target.value as ObservationStatus)
                }
                className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-1 text-[11px] font-semibold"
              >
                <option value="Draft">Draft</option>
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Corrective Action Required">
                  Corrective Action Required
                </option>
                <option value="Verified">Verified</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <p className="text-[#493722]">{o.description}</p>
            <p className="rounded-lg bg-[#FBF6ED] p-2.5 text-[11px] text-[#6B5B4B]">
              <strong>Recommendation:</strong> {o.recommendation}
            </p>
          </div>
        ))}
      </div>

      {showAdd && (
        <div
          onClick={() => setShowAdd(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              onCreateObservation({
                id: `OBS-${703 + observations.length}`,
                title: title.trim(),
                category,
                severity,
                warehouseName: whName,
                sessionId: 'AUD-SES-101',
                relatedRef: 'AUDIT-OBS',
                description: description.trim() || 'Observation logged.',
                recommendation:
                  recommendation.trim() || 'Investigate and submit corrective proof.',
                status: 'Submitted',
                createdAt: new Date().toISOString().slice(0, 10),
              });
              setTitle('');
              setDescription('');
              setRecommendation('');
              setShowAdd(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs"
          >
            <h3 className="text-base font-bold text-[#493722]">
              New Audit Observation
            </h3>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Observation Title"
              className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={whName}
                onChange={(e) => setWhName(e.target.value)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value as DiscrepancyCategory)}
              className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed observation..."
              className="w-full rounded-lg border border-[#EDE3D4] p-2.5"
            />
            <textarea
              rows={2}
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              placeholder="Auditor recommendation..."
              className="w-full rounded-lg border border-[#EDE3D4] p-2.5"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-lg border border-[#EDE3D4] px-3.5 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#C99A45] px-3.5 py-2 font-semibold text-white cursor-pointer"
              >
                Submit Observation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AuditorCorrectiveActionsView({
  actions,
  onUpdateAction,
}: {
  actions: CorrectiveActionRecord[];
  onUpdateAction: (id: string, status: CorrectiveActionStatus) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CheckSquare className="h-4 w-4 text-[#C99A45]" />
        <h2 className="text-sm font-bold text-[#493722]">
          Corrective Action Verification ({actions.length})
        </h2>
      </div>
      <div className="space-y-3">
        {actions.map((act) => (
          <div
            key={act.id}
            className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-2.5 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold text-[#493722]">{act.title}</p>
                <p className="text-[11px] text-[#887A68]">
                  {act.id} &middot; {act.warehouseName} &middot; Owner:{' '}
                  {act.assignedOwner} &middot; Due: {act.dueDate}
                </p>
              </div>
              <span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 font-semibold text-[#493722]">
                {act.status}
              </span>
            </div>
            <p className="text-[#493722]">{act.submittedExplanation}</p>
            <p className="font-mono text-[11px] text-[#887A68]">
              Evidence: {act.evidenceRef}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onUpdateAction(act.id, 'Verified')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#829779] px-3 py-1.5 font-semibold text-white cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Verify Correction
              </button>
              <button
                type="button"
                onClick={() => onUpdateAction(act.id, 'Reopened')}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 font-semibold text-amber-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reopen
              </button>
              <button
                type="button"
                onClick={() => onUpdateAction(act.id, 'Closed')}
                className="rounded-lg bg-[#C99A45] px-3 py-1.5 font-semibold text-white cursor-pointer"
              >
                Close Finding
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuditorReportsView({
  reports,
  warehouses,
  auditorName,
  findingsCount,
  discrepanciesCount,
  onGenerateReport,
}: {
  reports: AuditReportRecord[];
  warehouses: Array<{ id: string; name: string }>;
  auditorName: string;
  findingsCount: number;
  discrepanciesCount: number;
  onGenerateReport: (r: AuditReportRecord) => void;
}) {
  const [category, setCategory] =
    useState<AuditReportRecord['category']>('Inventory');
  const [whName, setWhName] = useState(warehouses[0]?.name ?? 'Hyderabad Warehouse');

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs flex flex-wrap items-end justify-between gap-3 text-xs">
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="block font-semibold mb-1">Report Category</label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as AuditReportRecord['category'])
              }
              className="h-9 rounded-lg border border-[#EDE3D4] px-3"
            >
              <option value="Inventory">Inventory Reports</option>
              <option value="Operational">Operational Reports</option>
              <option value="Audit Performance">Audit Performance</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Warehouse</label>
            <select
              value={whName}
              onChange={(e) => setWhName(e.target.value)}
              className="h-9 rounded-lg border border-[#EDE3D4] px-3"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onGenerateReport({
              id: `RPT-2026-${100 + reports.length}`,
              title: `${category} Audit Report — ${whName}`,
              category,
              warehouseName: whName,
              auditType: `${category} Audit`,
              generatedDate: new Date().toISOString().slice(0, 10),
              auditorName,
              scope: `Verified warehouse balances, movements, and compliance in ${whName}.`,
              findingsCount,
              discrepanciesCount,
              recommendation: 'Continue cycle-count verification and dual-approval checks.',
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#C99A45] px-4 py-2 font-semibold text-white cursor-pointer"
        >
          <FileBarChart className="h-3.5 w-3.5" /> Generate Report
        </button>
      </section>

      <div className="space-y-3">
        {reports.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs text-xs"
          >
            <div>
              <p className="font-bold text-[#493722]">{r.title}</p>
              <p className="text-[11px] text-[#887A68]">
                {r.id} &middot; {r.generatedDate} &middot; Findings:{' '}
                {r.findingsCount} &middot; Discrepancies: {r.discrepanciesCount}
              </p>
            </div>
            <div className="flex gap-2">
              {(['csv', 'excel', 'pdf'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => downloadAuditReportFile(r, fmt)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5 py-1.5 text-[11px] font-semibold text-[#493722] uppercase hover:bg-[#EFE2CC] cursor-pointer"
                >
                  <Download className="h-3 w-3 text-[#C99A45]" />
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuditorAccountAndSupportView({
  mode,
  currentUser,
  notifications,
  tickets,
  onMarkRead,
  onMarkAllRead,
  onCreateTicket,
}: {
  mode: 'notifications' | 'profile' | 'settings' | 'support';
  currentUser: DemoSessionUser;
  notifications: AuditorNotification[];
  tickets: AuditorSupportTicket[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onCreateTicket: (t: AuditorSupportTicket) => void;
}) {
  const [subject, setSubject] = useState('');
  const [desc, setDesc] = useState('');

  if (mode === 'notifications') {
    return (
      <section className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3 text-xs">
        <div className="flex items-center justify-between border-b border-[#EDE3D4] pb-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#C99A45]" />
            <h2 className="text-sm font-bold text-[#493722]">
              Auditor Notifications
            </h2>
          </div>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="font-semibold text-[#C99A45] hover:underline cursor-pointer"
          >
            Mark all as read
          </button>
        </div>
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => onMarkRead(n.id)}
            className={`flex items-center justify-between gap-3 rounded-xl border p-3 cursor-pointer ${
              n.read
                ? 'border-[#EDE3D4] bg-white'
                : 'border-[#E5C98E] bg-[#FBF0D9]/50'
            }`}
          >
            <div>
              <p className="font-bold text-[#493722]">{n.title}</p>
              <p className="text-[#6B5B4B]">{n.message}</p>
            </div>
            <span className="text-[10px] text-[#887A68] shrink-0">
              {n.timestamp}
            </span>
          </div>
        ))}
      </section>
    );
  }

  if (mode === 'profile' || mode === 'settings') {
    return (
      <section className="max-w-2xl rounded-2xl border border-[#EDE3D4] bg-white p-6 shadow-2xs space-y-4 text-xs">
        <div className="flex items-center gap-2.5 border-b border-[#EDE3D4] pb-3">
          <User className="h-4 w-4 text-[#C99A45]" />
          <h2 className="text-sm font-bold text-[#493722]">
            {mode === 'profile' ? 'Auditor Profile' : 'Account Settings & Security'}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-[#887A68]">Name</span>
            <p className="font-bold text-[#493722]">{currentUser.name}</p>
          </div>
          <div>
            <span className="text-[#887A68]">Email</span>
            <p className="font-semibold text-[#493722]">{currentUser.email}</p>
          </div>
          <div>
            <span className="text-[#887A68]">Organization</span>
            <p className="font-semibold text-[#493722]">
              {currentUser.tenantName ?? 'WareFlow Enterprise'}
            </p>
          </div>
          <div>
            <span className="text-[#887A68]">Role &amp; Access</span>
            <p className="font-semibold text-[#5D7A54]">
              Auditor (Read-Only Operational Scope)
            </p>
          </div>
        </div>
        <p className="rounded-xl bg-[#FBF6ED] p-3 text-[11px] text-[#6B5B4B]">
          Role permissions are enforced by the tenant owner and platform policy.
          Auditors cannot elevate or modify their own permissions.
        </p>
      </section>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12 text-xs">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!subject.trim()) return;
          onCreateTicket({
            id: `ATKT-${102 + tickets.length}`,
            subject: subject.trim(),
            category: 'Audit Support',
            status: 'Open',
            createdAt: new Date().toISOString().slice(0, 10),
            description: desc.trim() || 'Auditor technical inquiry.',
            responses: [],
          });
          setSubject('');
          setDesc('');
        }}
        className="lg:col-span-5 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[#C99A45]" />
          <h2 className="text-sm font-bold text-[#493722]">
            Create Support Ticket
          </h2>
        </div>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Issue subject..."
          className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
        />
        <textarea
          rows={3}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Describe technical or access issue..."
          className="w-full rounded-lg border border-[#EDE3D4] p-2.5"
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-[#C99A45] py-2 font-semibold text-white cursor-pointer"
        >
          Submit Ticket
        </button>
      </form>

      <section className="lg:col-span-7 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
        <h2 className="text-sm font-bold text-[#493722]">My Support Tickets</h2>
        {tickets.map((t) => (
          <div
            key={t.id}
            className="rounded-xl border border-[#EDE3D4] p-3.5 space-y-1.5"
          >
            <div className="flex justify-between">
              <span className="font-bold text-[#493722]">{t.subject}</span>
              <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold">
                {t.status}
              </span>
            </div>
            <p className="text-[#6B5B4B]">{t.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
