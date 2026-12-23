'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Clock,
  Plus,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type {
  AuditObservation,
  CorrectiveActionRecord,
  CorrectiveActionStatus,
  SeverityLevel,
} from '../../types/auditor';
import type { TenantEmployee } from '../../types/saas';

const STATUS_STYLE: Record<CorrectiveActionStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800',
  'In Progress': 'bg-[#FBF0D9] text-[#8A611E]',
  Completed: 'bg-[#E7F0E4] text-[#5D7A54]',
  Overdue: 'bg-rose-100 text-rose-700',
};

export function AuditorCorrectiveActionsView({
  actions,
  observations,
  employees,
  tenantId,
  defaultFinding,
  globalSearch,
  onCreateAction,
  onUpdateAction,
  onProofUploaded,
}: {
  actions: CorrectiveActionRecord[];
  observations: AuditObservation[];
  employees: TenantEmployee[];
  tenantId: string;
  defaultFinding?: AuditObservation | null;
  globalSearch: string;
  onCreateAction: (payload: {
    findingId: string;
    warehouseId: string;
    title: string;
    description: string;
    department: string;
    assignedToId: string;
    assignedOwner: string;
    priority: SeverityLevel;
    dueDate: string;
  }) => Promise<void>;
  onUpdateAction: (payload: {
    actionId: string;
    status?: CorrectiveActionStatus;
    submittedExplanation?: string;
    completionProofName?: string;
    completionProofEvidenceId?: string;
    reviewDecision?: 'Approved' | 'Rejected';
    reviewComment?: string;
  }) => Promise<void>;
  onProofUploaded: () => Promise<void>;
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [showCreate, setShowCreate] = useState(Boolean(defaultFinding));
  const [proofModalAction, setProofModalAction] =
    useState<CorrectiveActionRecord | null>(null);
  const [reviewModal, setReviewModal] = useState<{
    action: CorrectiveActionRecord;
    decision: 'Approved' | 'Rejected';
  } | null>(null);

  const assignees = useMemo(
    () =>
      employees.filter((e) =>
        [
          'Warehouse Manager',
          'Inventory Manager',
          'Warehouse Operator',
          'Warehouse Owner',
        ].includes(e.roleName)
      ),
    [employees]
  );

  const [createForm, setCreateForm] = useState({
    findingId: defaultFinding?.id ?? observations[0]?.id ?? '',
    title: defaultFinding ? `Resolve: ${defaultFinding.title}` : '',
    description: defaultFinding?.recommendation ?? '',
    department: 'Warehouse Operations',
    assignedToId: defaultFinding?.assignedToId ?? assignees[0]?.id ?? '',
    priority: (defaultFinding?.severity ?? 'High') as SeverityLevel,
    dueDate: new Date(Date.now() + 3 * 86400_000).toISOString().slice(0, 10),
  });

  const proofFileRef = useRef<HTMLInputElement | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofNotes, setProofNotes] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const counts = useMemo(
    () => ({
      total: actions.length,
      pending: actions.filter((a) => a.status === 'Pending').length,
      inProgress: actions.filter((a) => a.status === 'In Progress').length,
      completed: actions.filter((a) => a.status === 'Completed').length,
      overdue: actions.filter((a) => a.status === 'Overdue').length,
    }),
    [actions]
  );

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return actions.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && a.priority !== priorityFilter) return false;
      if (
        q &&
        !`${a.id} ${a.title} ${a.findingId} ${a.assignedOwner} ${a.warehouseName}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [actions, statusFilter, priorityFilter, globalSearch]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.title.trim()) return;
    const finding = observations.find((o) => o.id === createForm.findingId);
    const emp = assignees.find((a) => a.id === createForm.assignedToId);
    await onCreateAction({
      findingId: createForm.findingId,
      warehouseId: finding?.warehouseId ?? '',
      title: createForm.title.trim(),
      description:
        createForm.description.trim() ||
        'Execute corrective measures and upload verification proof.',
      department: createForm.department,
      assignedToId: createForm.assignedToId,
      assignedOwner: emp?.fullName ?? 'Warehouse Manager',
      priority: createForm.priority,
      dueDate: createForm.dueDate,
    });
    setShowCreate(false);
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofModalAction) return;
    setSubmitting(true);
    try {
      let evidenceId: string | undefined;
      let proofName = proofModalAction.completionProofName;
      if (proofFile) {
        const fd = new FormData();
        fd.append('tenantId', tenantId);
        fd.append('warehouseId', proofModalAction.warehouseId);
        fd.append('category', 'Corrective Proof');
        fd.append('linkedFindingId', proofModalAction.findingId);
        fd.append('linkedActionId', proofModalAction.id);
        fd.append('transactionRef', proofModalAction.id);
        fd.append('description', proofNotes.trim() || `Completion proof for ${proofModalAction.id}`);
        fd.append('file', proofFile);
        const res = await fetch('/api/saas/auditor/evidence', {
          method: 'POST',
          credentials: 'include',
          body: fd,
        });
        if (res.ok) {
          const json = (await res.json()) as { evidence?: { id: string; fileName: string } };
          evidenceId = json.evidence?.id;
          proofName = json.evidence?.fileName ?? proofFile.name;
          await onProofUploaded();
        }
      }
      await onUpdateAction({
        actionId: proofModalAction.id,
        status: 'Completed',
        submittedExplanation: proofNotes.trim() || 'Resolution completed and proof submitted.',
        completionProofName: proofName,
        completionProofEvidenceId: evidenceId,
      });
      setProofModalAction(null);
      setProofFile(null);
      setProofNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModal) return;
    await onUpdateAction({
      actionId: reviewModal.action.id,
      reviewDecision: reviewModal.decision,
      reviewComment:
        reviewComment.trim() ||
        (reviewModal.decision === 'Approved'
          ? 'Verified and approved by Auditor.'
          : 'Insufficient proof; please rework and resubmit.'),
    });
    setReviewModal(null);
    setReviewComment('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722] flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-[#C99A45]" /> Corrective Actions ({counts.total})
          </h1>
          <p className="text-xs text-[#6B5D4D]">
            Assign remediation from audit findings, track deadlines, upload completion proof, and approve resolutions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> New Corrective Action
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5 text-xs">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><span className="text-[#6B5D4D]">Total</span><p className="mt-1 text-xl font-bold text-[#493722]">{counts.total}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><span className="text-[#6B5D4D]">Pending</span><p className="mt-1 text-xl font-bold text-amber-700">{counts.pending}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><span className="text-[#6B5D4D]">In Progress</span><p className="mt-1 text-xl font-bold text-[#C99A45]">{counts.inProgress}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><span className="text-[#6B5D4D]">Completed</span><p className="mt-1 text-xl font-bold text-[#5D7A54]">{counts.completed}</p></div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5"><span className="text-rose-700 font-semibold flex items-center gap-1"><AlertTriangle className="h-3.5 w-3.5" /> Overdue</span><p className="mt-1 text-xl font-bold text-rose-700">{counts.overdue}</p></div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 text-xs">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 rounded-lg border border-[#EDE3D4] bg-white px-2.5">
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Overdue">Overdue</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="h-8 rounded-lg border border-[#EDE3D4] bg-white px-2.5">
          <option value="All">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Actions List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#EDE3D4] bg-white p-8 text-center text-xs text-[#887A68]">
            No corrective actions match the selected filters.
          </div>
        ) : (
          filtered.map((act) => (
            <div key={act.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-2.5 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#C99A45]">{act.id}</span>
                    <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">{act.priority}</span>
                    {act.reviewStatus && (
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${act.reviewStatus === 'Approved' ? 'bg-[#E7F0E4] text-[#5D7A54]' : act.reviewStatus === 'Rejected' ? 'bg-rose-100 text-rose-700' : 'bg-[#FBF6ED] text-[#6B5D4D]'}`}>
                        Review: {act.reviewStatus}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#493722]">{act.title}</p>
                  <p className="text-[11px] text-[#887A68]">
                    Finding: <strong>{act.findingId}</strong> &middot; {act.warehouseName} &middot; Owner: <strong>{act.assignedOwner}</strong> &middot; Due: <strong>{act.dueDate}</strong>
                  </p>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${STATUS_STYLE[act.status]}`}>
                  {act.status === 'Overdue' && <Clock className="h-3 w-3" />}
                  {act.status}
                </span>
              </div>

              {act.description && <p className="text-[#493722]">{act.description}</p>}

              {act.submittedExplanation && (
                <div className="rounded-xl bg-[#FAF5EC] p-3 text-[#493722]">
                  <p className="font-semibold text-[11px] text-[#887A68]">Submitted Resolution ({act.submittedBy ?? act.assignedOwner} · {act.submittedAt ?? ''})</p>
                  <p className="mt-0.5">{act.submittedExplanation}</p>
                  {act.completionProofName && (
                    <p className="mt-1 font-mono text-[11px] text-[#C99A45]">Proof Attached: {act.completionProofName}</p>
                  )}
                </div>
              )}

              {act.auditorComments.length > 0 && (
                <div className="space-y-1 border-l-2 border-[#E5C98E] pl-3 text-[11px] text-[#6B5D4D]">
                  {act.auditorComments.map((c, i) => <p key={i}>{c}</p>)}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {act.status === 'Pending' && (
                  <button type="button" onClick={() => void onUpdateAction({ actionId: act.id, status: 'In Progress' })} className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 font-semibold text-[#493722] hover:bg-[#EFE2CC] cursor-pointer">
                    Start Action
                  </button>
                )}
                {act.reviewStatus !== 'Approved' && (
                  <button type="button" onClick={() => setProofModalAction(act)} className="inline-flex items-center gap-1 rounded-lg border border-[#EDE3D4] bg-white px-3 py-1.5 font-semibold text-[#493722] hover:bg-[#FAF3E6] cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-[#C99A45]" /> Upload Completion Proof
                  </button>
                )}
                {act.reviewStatus !== 'Approved' && (
                  <>
                    <button type="button" onClick={() => setReviewModal({ action: act, decision: 'Approved' })} className="inline-flex items-center gap-1 rounded-lg bg-[#829779] px-3 py-1.5 font-semibold text-white hover:bg-[#6E8366] cursor-pointer">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Resolve Finding
                    </button>
                    <button type="button" onClick={() => setReviewModal({ action: act, decision: 'Rejected' })} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer">
                      <RotateCcw className="h-3.5 w-3.5" /> Reject Resolution
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div onClick={() => setShowCreate(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={handleCreate} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#493722]">Create Corrective Action</h3>
              <button type="button" onClick={() => setShowCreate(false)}><X className="h-4 w-4 text-[#887A68]" /></button>
            </div>
            <select value={createForm.findingId} onChange={(e) => setCreateForm({ ...createForm, findingId: e.target.value })} className="h-9 w-full rounded-lg border border-[#EDE3D4] px-2.5" required>
              {observations.map((o) => <option key={o.id} value={o.id}>{o.id} — {o.title} ({o.warehouseName})</option>)}
            </select>
            <input type="text" required value={createForm.title} onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })} placeholder="Corrective Action Title *" className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3" />
            <div className="grid grid-cols-2 gap-2.5">
              <select value={createForm.assignedToId} onChange={(e) => setCreateForm({ ...createForm, assignedToId: e.target.value })} className="h-9 rounded-lg border border-[#EDE3D4] px-2">
                {assignees.map((a) => <option key={a.id} value={a.id}>{a.fullName} ({a.roleName})</option>)}
              </select>
              <select value={createForm.priority} onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value as SeverityLevel })} className="h-9 rounded-lg border border-[#EDE3D4] px-2">
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <input type="text" value={createForm.department} onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })} placeholder="Department" className="h-9 rounded-lg border border-[#EDE3D4] px-3" />
              <input type="date" required value={createForm.dueDate} onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })} className="h-9 rounded-lg border border-[#EDE3D4] px-3" />
            </div>
            <textarea rows={3} value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} placeholder="Detailed corrective action instructions..." className="w-full rounded-lg border border-[#EDE3D4] p-2.5" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCreate(false)} className="rounded-lg border border-[#EDE3D4] px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#C99A45] px-4 py-2 font-semibold text-white cursor-pointer">Assign Corrective Action</button>
            </div>
          </form>
        </div>
      )}

      {/* Upload Proof Modal */}
      {proofModalAction && (
        <div onClick={() => setProofModalAction(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={handleProofSubmit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs">
            <h3 className="text-base font-bold text-[#493722]">Submit Completion Proof ({proofModalAction.id})</h3>
            <input ref={proofFileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.xlsx,.docx" onChange={(e) => setProofFile(e.target.files?.[0] ?? null)} className="w-full rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] p-2" />
            <textarea rows={3} required value={proofNotes} onChange={(e) => setProofNotes(e.target.value)} placeholder="Describe the completed resolution..." className="w-full rounded-lg border border-[#EDE3D4] p-2.5" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setProofModalAction(null)} className="rounded-lg border border-[#EDE3D4] px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" disabled={submitting} className="rounded-lg bg-[#C99A45] px-4 py-2 font-semibold text-white cursor-pointer">
                {submitting ? 'Submitting...' : 'Submit Proof'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Auditor Review Modal */}
      {reviewModal && (
        <div onClick={() => setReviewModal(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={handleReviewSubmit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs">
            <h3 className="text-base font-bold text-[#493722]">
              {reviewModal.decision === 'Approved' ? 'Approve Resolution & Resolve Finding' : 'Reject Resolution'} ({reviewModal.action.id})
            </h3>
            <textarea rows={3} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="Auditor review comments..." className="w-full rounded-lg border border-[#EDE3D4] p-2.5" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReviewModal(null)} className="rounded-lg border border-[#EDE3D4] px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className={`rounded-lg px-4 py-2 font-semibold text-white cursor-pointer ${reviewModal.decision === 'Approved' ? 'bg-[#829779]' : 'bg-rose-600'}`}>
                Confirm {reviewModal.decision}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
