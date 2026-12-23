'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type {
  AuditSession,
  AuditSessionStatus,
  AuditType,
  DiscrepancyRecord,
  SeverityLevel,
} from '../../types/auditor';

interface AuditorSessionsViewProps {
  sessions: AuditSession[];
  discrepancies: DiscrepancyRecord[];
  assignedWarehouses: Array<{ id: string; name: string }>;
  globalSearch: string;
  onCreateSession: (session: AuditSession) => void;
  onUpdateSession: (session: AuditSession) => void;
}

const AUDIT_TYPES: AuditType[] = [
  'Full Inventory Audit',
  'Cycle Count Audit',
  'Warehouse Inspection',
  'Stock Movement Audit',
  'Purchase Audit',
  'Damaged Goods Audit',
  'Expiry Audit',
  'Employee Activity Audit',
];

function StatusPill({ status }: { status: AuditSessionStatus }) {
  const cls =
    status === 'Completed'
      ? 'bg-[#E7F0E4] text-[#5D7A54]'
      : status === 'In Progress' || status === 'Pending Review'
        ? 'bg-amber-50 text-amber-800'
        : status === 'Cancelled'
          ? 'bg-rose-50 text-rose-700'
          : 'bg-[#EFE2CC] text-[#493722]';
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>
      {status}
    </span>
  );
}

export function AuditorSessionsView({
  sessions,
  discrepancies,
  assignedWarehouses,
  globalSearch,
  onCreateSession,
  onUpdateSession,
}: AuditorSessionsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AuditSessionStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<
    'overview' | 'scope' | 'checklist' | 'findings' | 'evidence' | 'history'
  >('overview');
  const [showCreate, setShowCreate] = useState(false);

  // Create form
  const [title, setTitle] = useState('');
  const [whId, setWhId] = useState(assignedWarehouses[0]?.id ?? '');
  const [auditType, setAuditType] = useState<AuditType>('Cycle Count Audit');
  const [priority, setPriority] = useState<SeverityLevel>('High');
  const [startDate, setStartDate] = useState('2026-12-20');
  const [endDate, setEndDate] = useState('2026-12-23');
  const [scopeSummary, setScopeSummary] = useState('');
  const [instructions, setInstructions] = useState('');
  const [newNote, setNewNote] = useState('');

  const q = (search || globalSearch).trim().toLowerCase();
  const filtered = useMemo(
    () =>
      sessions.filter((s) => {
        if (statusFilter !== 'All' && s.status !== statusFilter) return false;
        if (!q) return true;
        return (
          s.id.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q) ||
          s.warehouseName.toLowerCase().includes(q) ||
          s.auditType.toLowerCase().includes(q)
        );
      }),
    [sessions, statusFilter, q]
  );

  const selected = sessions.find((s) => s.id === selectedId) ?? null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const wh =
      assignedWarehouses.find((w) => w.id === whId) ?? assignedWarehouses[0];
    if (!wh) return;
    onCreateSession({
      id: `AUD-SES-${105 + sessions.length}`,
      title: title.trim(),
      warehouseId: wh.id,
      warehouseName: wh.name,
      auditType,
      priority,
      status: 'Scheduled',
      startDate,
      endDate,
      progress: 0,
      scopeSummary: scopeSummary.trim() || 'Assigned warehouse bin verification.',
      instructions:
        instructions.trim() ||
        'Verify physical counts against system stock and attach evidence.',
      checklist: [
        { id: `chk-${Date.now()}-1`, label: 'Review system stock snapshot', done: false },
        { id: `chk-${Date.now()}-2`, label: 'Complete physical bin counts', done: false },
      ],
      evidenceRefs: [],
      notes: [],
      history: [
        {
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actor: 'Auditor',
          event: 'Audit session scheduled',
        },
      ],
    });
    setTitle('');
    setScopeSummary('');
    setInstructions('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D4] px-5 py-4">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[#C99A45]" />
            <h2 className="text-sm font-bold text-[#493722]">
              Assigned Audit Sessions ({filtered.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-52">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#887A68]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sessions..."
                className="h-8 w-full rounded-lg border border-[#EDE3D4] pl-8 pr-3 text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | AuditSessionStatus)
              }
              className="h-8 rounded-lg border border-[#EDE3D4] px-2.5 text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Completed">Completed</option>
            </select>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B38635] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Schedule Audit</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#887A68]">
              <tr>
                <th className="px-4 py-3">Session</th>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]/70">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-[#FBF6ED]/50">
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#493722]">{s.title}</p>
                    <p className="font-mono text-[10px] text-[#887A68]">
                      {s.id} &middot; {s.startDate} to {s.endDate}
                    </p>
                  </td>
                  <td className="px-4 py-3">{s.warehouseName}</td>
                  <td className="px-4 py-3">{s.auditType}</td>
                  <td className="px-4 py-3 font-semibold">{s.priority}</td>
                  <td className="px-4 py-3 tabular-nums">{s.progress}%</td>
                  <td className="px-4 py-3">
                    <StatusPill status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(s.id);
                        setDetailTab('overview');
                      }}
                      className="rounded-lg border border-[#EDE3D4] px-2.5 py-1 text-[11px] font-semibold text-[#493722] hover:bg-[#EFE2CC] cursor-pointer"
                    >
                      Open Session
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Session Details Modal with 6 Tabs */}
      {selected && (
        <div
          onClick={() => setSelectedId(null)}
          className="wf-scroll fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-start justify-between border-b border-[#EDE3D4] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#493722]">
                  {selected.title}
                </h3>
                <p className="text-[#887A68]">
                  {selected.id} &middot; {selected.warehouseName} &middot;{' '}
                  {selected.auditType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="rounded-lg p-1 text-[#887A68] hover:text-[#493722]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-[#EDE3D4] pb-2">
              {(
                [
                  'overview',
                  'scope',
                  'checklist',
                  'findings',
                  'evidence',
                  'history',
                ] as const
              ).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDetailTab(tab)}
                  className={`rounded-lg px-3 py-1.5 font-semibold capitalize cursor-pointer ${
                    detailTab === tab
                      ? 'bg-[#C99A45] text-white'
                      : 'bg-[#FBF6ED] text-[#493722]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {detailTab === 'overview' && (
              <div className="space-y-3">
                <p>
                  <strong>Instructions:</strong> {selected.instructions}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {selected.status === 'Scheduled' && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSession({
                          ...selected,
                          status: 'In Progress',
                          progress: 25,
                          history: [
                            ...selected.history,
                            {
                              timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                              actor: 'Auditor',
                              event: 'Started audit verification',
                            },
                          ],
                        })
                      }
                      className="rounded-lg bg-[#C99A45] px-3 py-1.5 font-semibold text-white cursor-pointer"
                    >
                      Start Audit
                    </button>
                  )}
                  {selected.status === 'In Progress' && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSession({
                          ...selected,
                          status: 'Pending Review',
                          progress: 85,
                          history: [
                            ...selected.history,
                            {
                              timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                              actor: 'Auditor',
                              event: 'Submitted findings for review',
                            },
                          ],
                        })
                      }
                      className="rounded-lg bg-[#C99A45] px-3 py-1.5 font-semibold text-white cursor-pointer"
                    >
                      Submit Findings
                    </button>
                  )}
                  {selected.status === 'Pending Review' && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSession({
                          ...selected,
                          status: 'Completed',
                          progress: 100,
                          history: [
                            ...selected.history,
                            {
                              timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                              actor: 'Auditor',
                              event: 'Audit session completed',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#829779] px-3 py-1.5 font-semibold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Complete Audit</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {detailTab === 'scope' && (
              <div className="space-y-2 rounded-xl bg-[#FBF6ED] p-4">
                <p>
                  <strong>Scope Summary:</strong> {selected.scopeSummary}
                </p>
                <p>
                  <strong>Dates:</strong> {selected.startDate} to {selected.endDate}
                </p>
              </div>
            )}

            {detailTab === 'checklist' && (
              <div className="space-y-2">
                {selected.checklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-2.5 rounded-lg border border-[#EDE3D4] p-2.5 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={(e) => {
                        const updated = selected.checklist.map((c) =>
                          c.id === item.id ? { ...c, done: e.target.checked } : c
                        );
                        const doneCount = updated.filter((c) => c.done).length;
                        const pct = Math.round((doneCount / updated.length) * 100);
                        onUpdateSession({
                          ...selected,
                          checklist: updated,
                          progress: pct,
                        });
                      }}
                      className="h-4 w-4 accent-[#C99A45]"
                    />
                    <span className={item.done ? 'line-through text-[#887A68]' : ''}>
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            )}

            {detailTab === 'findings' && (
              <div className="space-y-2">
                {discrepancies
                  .filter((d) => d.sessionId === selected.id)
                  .map((d) => (
                    <div
                      key={d.id}
                      className="rounded-lg border border-[#EDE3D4] p-3"
                    >
                      <p className="font-bold text-[#493722]">{d.title}</p>
                      <p className="text-[#887A68]">
                        {d.category} &middot; {d.severity} &middot; {d.status}
                      </p>
                    </div>
                  ))}
              </div>
            )}

            {detailTab === 'evidence' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {selected.evidenceRefs.map((ref) => (
                    <span
                      key={ref}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FBF6ED] px-3 py-1.5 font-mono text-[11px]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#C99A45]" />
                      {ref}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add evidence filename or audit note..."
                    className="h-9 flex-1 rounded-lg border border-[#EDE3D4] px-3"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newNote.trim()) return;
                      onUpdateSession({
                        ...selected,
                        evidenceRefs: [...selected.evidenceRefs, newNote.trim()],
                      });
                      setNewNote('');
                    }}
                    className="rounded-lg bg-[#C99A45] px-3 font-semibold text-white cursor-pointer"
                  >
                    Attach
                  </button>
                </div>
              </div>
            )}

            {detailTab === 'history' && (
              <ul className="divide-y divide-[#EDE3D4]/70">
                {selected.history.map((h, i) => (
                  <li key={i} className="py-2 flex justify-between">
                    <span>{h.event} ({h.actor})</span>
                    <span className="text-[#887A68] tabular-nums">{h.timestamp}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Schedule Audit Modal */}
      {showCreate && (
        <div
          onClick={() => setShowCreate(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs"
          >
            <h3 className="text-base font-bold text-[#493722]">
              Schedule New Audit Session
            </h3>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Audit Session Title"
              className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={whId}
                onChange={(e) => setWhId(e.target.value)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2.5"
              >
                {assignedWarehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
              <select
                value={auditType}
                onChange={(e) => setAuditType(e.target.value as AuditType)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2.5"
              >
                {AUDIT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as SeverityLevel)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2"
              />
            </div>
            <input
              type="text"
              value={scopeSummary}
              onChange={(e) => setScopeSummary(e.target.value)}
              placeholder="Audit Scope (products / categories / zones)"
              className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
            />
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Verification instructions..."
              className="w-full rounded-lg border border-[#EDE3D4] p-2.5"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg border border-[#EDE3D4] px-3.5 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#C99A45] px-3.5 py-2 font-semibold text-white cursor-pointer"
              >
                Create Session
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
