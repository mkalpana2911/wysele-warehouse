'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Edit3,
  Eye,
  FileSearch,
  Filter,
  History,
  Link2,
  Plus,
  X,
} from 'lucide-react';
import type {
  AuditEvidenceItem,
  AuditObservation,
  AuditSession,
  CorrectiveActionRecord,
  DiscrepancyRecord,
  ObservationStatus,
  SeverityLevel,
  StockMovementAuditRecord,
} from '../../types/auditor';
import type { TenantEmployee } from '../../types/saas';

const SEVERITY_BADGE: Record<SeverityLevel, string> = {
  Critical: 'bg-rose-100 text-rose-800 border-rose-200',
  High: 'bg-amber-100 text-amber-800 border-amber-200',
  Medium: 'bg-[#FBF0D9] text-[#8A611E] border-[#E5C98E]',
  Low: 'bg-[#E7F0E4] text-[#5D7A54] border-[#C9DEC2]',
};

const STATUS_BADGE: Record<ObservationStatus, string> = {
  Open: 'bg-rose-100 text-rose-700',
  'Under Review': 'bg-amber-100 text-amber-800',
  Resolved: 'bg-[#E7F0E4] text-[#5D7A54]',
  Closed: 'bg-[#EFE2CC] text-[#493722]',
};

export function AuditorFindingsView({
  observations,
  warehouses,
  employees,
  sessions,
  discrepancies,
  movements,
  evidence,
  correctiveActions,
  globalSearch,
  onCreateFinding,
  onUpdateFinding,
  onCreateActionFromFinding,
}: {
  observations: AuditObservation[];
  warehouses: Array<{ id: string; name: string }>;
  employees: TenantEmployee[];
  sessions: AuditSession[];
  discrepancies: DiscrepancyRecord[];
  movements: StockMovementAuditRecord[];
  evidence: AuditEvidenceItem[];
  correctiveActions: CorrectiveActionRecord[];
  globalSearch: string;
  onCreateFinding: (payload: {
    warehouseId: string;
    warehouseName: string;
    sessionId: string;
    title: string;
    category: string;
    severity: SeverityLevel;
    linkedType: AuditObservation['linkedType'];
    linkedRef: string;
    assignedToId: string;
    assignedToName: string;
    description: string;
    recommendation: string;
  }) => Promise<void>;
  onUpdateFinding: (payload: {
    findingId: string;
    title?: string;
    category?: string;
    severity?: SeverityLevel;
    status?: ObservationStatus;
    assignedToId?: string;
    assignedToName?: string;
    linkedType?: AuditObservation['linkedType'];
    linkedRef?: string;
    description?: string;
    recommendation?: string;
    note?: string;
  }) => Promise<void>;
  onCreateActionFromFinding: (finding: AuditObservation) => void;
}) {
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [warehouseFilter, setWarehouseFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [showModal, setShowModal] = useState<'create' | 'edit' | null>(null);
  const [detailFinding, setDetailFinding] = useState<AuditObservation | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const managers = useMemo(
    () =>
      employees.filter((e) =>
        ['Warehouse Manager', 'Inventory Manager', 'Warehouse Owner'].includes(
          e.roleName
        )
      ),
    [employees]
  );

  const [form, setForm] = useState({
    title: '',
    warehouseId: warehouses[0]?.id ?? '',
    sessionId: sessions[0]?.id ?? '',
    category: 'Inventory Control',
    severity: 'High' as SeverityLevel,
    linkedType: 'Inventory Discrepancy' as AuditObservation['linkedType'],
    linkedRef: discrepancies[0]?.id ?? '',
    assignedToId: managers[0]?.id ?? '',
    description: '',
    recommendation: '',
  });

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return observations.filter((o) => {
      if (severityFilter !== 'All' && o.severity !== severityFilter) return false;
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (warehouseFilter !== 'All' && o.warehouseName !== warehouseFilter) return false;
      const d = o.createdAt.slice(0, 10);
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      if (
        q &&
        !`${o.id} ${o.title} ${o.category} ${o.description} ${o.relatedRef} ${o.assignedToName ?? ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [observations, severityFilter, statusFilter, warehouseFilter, fromDate, toDate, globalSearch]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      title: '',
      warehouseId: warehouses[0]?.id ?? '',
      sessionId: sessions[0]?.id ?? '',
      category: 'Inventory Control',
      severity: 'High',
      linkedType: 'Inventory Discrepancy',
      linkedRef: discrepancies[0]?.id ?? '',
      assignedToId: managers[0]?.id ?? '',
      description: '',
      recommendation: '',
    });
    setShowModal('create');
  };

  const openEdit = (o: AuditObservation) => {
    setEditingId(o.id);
    setForm({
      title: o.title,
      warehouseId: o.warehouseId,
      sessionId: o.sessionId,
      category: o.category,
      severity: o.severity,
      linkedType: o.linkedType,
      linkedRef: o.relatedRef,
      assignedToId: o.assignedToId ?? '',
      description: o.description,
      recommendation: o.recommendation,
    });
    setShowModal('edit');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const wh = warehouses.find((w) => w.id === form.warehouseId);
    const mgr = managers.find((m) => m.id === form.assignedToId);
    if (showModal === 'edit' && editingId) {
      await onUpdateFinding({
        findingId: editingId,
        title: form.title.trim(),
        category: form.category,
        severity: form.severity,
        assignedToId: form.assignedToId,
        assignedToName: mgr?.fullName ?? 'Warehouse Manager',
        linkedType: form.linkedType,
        linkedRef: form.linkedRef,
        description: form.description.trim(),
        recommendation: form.recommendation.trim(),
      });
    } else {
      await onCreateFinding({
        warehouseId: form.warehouseId,
        warehouseName: wh?.name ?? 'Assigned Warehouse',
        sessionId: form.sessionId,
        title: form.title.trim(),
        category: form.category,
        severity: form.severity,
        linkedType: form.linkedType,
        linkedRef: form.linkedRef.trim() || 'GENERAL',
        assignedToId: form.assignedToId,
        assignedToName: mgr?.fullName ?? 'Warehouse Manager',
        description: form.description.trim() || 'Audit observation recorded.',
        recommendation:
          form.recommendation.trim() || 'Investigate and resolve via corrective action.',
      });
    }
    setShowModal(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722] flex items-center gap-2">
            <FileSearch className="h-5 w-5 text-[#C99A45]" /> Audit Findings ({filtered.length})
          </h1>
          <p className="text-xs text-[#6B5D4D]">
            Track audit observations, assign responsible managers, link discrepancies, and monitor resolution.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Record Finding
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#EDE3D4] bg-white p-3.5 shadow-2xs md:grid-cols-5 text-xs">
        <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5">
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5">
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Under Review">Under Review</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
        <select value={warehouseFilter} onChange={(e) => setWarehouseFilter(e.target.value)} className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5">
          <option value="All">All Warehouses</option>
          {warehouses.map((w) => (
            <option key={w.id} value={w.name}>{w.name}</option>
          ))}
        </select>
        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5" title="From Date" />
        <div className="flex items-center gap-1.5">
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="h-9 w-full rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5" title="To Date" />
          {(severityFilter !== 'All' || statusFilter !== 'All' || warehouseFilter !== 'All' || fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setSeverityFilter('All');
                setStatusFilter('All');
                setWarehouseFilter('All');
                setFromDate('');
                setToDate('');
              }}
              className="h-9 rounded-lg border border-[#EDE3D4] px-2.5 text-[11px] font-semibold text-[#6B5D4D] hover:bg-[#FAF3E6] cursor-pointer"
              title="Reset filters"
            >
              <Filter className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Findings Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr>
              <th className="px-4 py-3">Finding ID</th>
              <th className="px-4 py-3">Title &amp; Description</th>
              <th className="px-4 py-3">Warehouse / Date</th>
              <th className="px-4 py-3">Category &amp; Link</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Assigned Manager</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[#887A68]">
                  No audit findings match the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF5EC]/60">
                  <td className="px-4 py-3 font-mono font-bold text-[#493722]">{o.id}</td>
                  <td className="px-4 py-3 max-w-xs">
                    <p className="font-bold text-[#493722]">{o.title}</p>
                    <p className="text-[11px] text-[#6B5D4D] line-clamp-2">{o.description}</p>
                  </td>
                  <td className="px-4 py-3 text-[#6B5D4D]">
                    <p className="font-semibold text-[#493722]">{o.warehouseName}</p>
                    <p className="text-[11px]">{o.createdAt}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#493722]">{o.category}</p>
                    <p className="text-[11px] text-[#887A68] inline-flex items-center gap-1">
                      <Link2 className="h-3 w-3 text-[#C99A45]" /> {o.linkedType} ({o.relatedRef})
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${SEVERITY_BADGE[o.severity]}`}>
                      {o.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#493722] font-medium">
                    {o.assignedToName ?? 'Unassigned'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) =>
                        void onUpdateFinding({
                          findingId: o.id,
                          status: e.target.value as ObservationStatus,
                        })
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${STATUS_BADGE[o.status]}`}
                    >
                      <option value="Open">Open</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => setDetailFinding(o)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#FAF3E6] cursor-pointer" title="View Details">
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => openEdit(o)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#FAF3E6] cursor-pointer" title="Edit Finding">
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => onCreateActionFromFinding(o)} className="rounded-lg bg-[#EFE2CC] p-1.5 text-[#493722] hover:bg-[#E5C98E] cursor-pointer" title="Create Corrective Action">
                        <CheckSquare className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div onClick={() => setShowModal(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#493722]">
                {showModal === 'edit' ? `Edit Finding ${editingId}` : 'Record New Audit Finding'}
              </h3>
              <button type="button" onClick={() => setShowModal(null)} className="text-[#887A68] hover:text-[#493722]"><X className="h-4 w-4" /></button>
            </div>
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Finding Title *" className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3" />
            <div className="grid grid-cols-2 gap-2.5">
              <select value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })} disabled={showModal === 'edit'} className="h-9 rounded-lg border border-[#EDE3D4] px-2">
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
              <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value as SeverityLevel })} className="h-9 rounded-lg border border-[#EDE3D4] px-2">
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="h-9 rounded-lg border border-[#EDE3D4] px-2">
                <option value="Inventory Control">Inventory Control</option>
                <option value="Stock Discrepancy">Stock Discrepancy</option>
                <option value="Damaged & Expired">Damaged &amp; Expired</option>
                <option value="Stock Movement">Stock Movement</option>
                <option value="Compliance Violation">Compliance Violation</option>
                <option value="Documentation">Documentation</option>
              </select>
              <select value={form.assignedToId} onChange={(e) => setForm({ ...form, assignedToId: e.target.value })} className="h-9 rounded-lg border border-[#EDE3D4] px-2">
                <option value="">Assign Warehouse Manager...</option>
                {managers.map((m) => <option key={m.id} value={m.id}>{m.fullName} ({m.roleName})</option>)}
              </select>
              <select value={form.linkedType} onChange={(e) => setForm({ ...form, linkedType: e.target.value as AuditObservation['linkedType'] })} className="h-9 rounded-lg border border-[#EDE3D4] px-2">
                <option value="Inventory Discrepancy">Inventory Discrepancy</option>
                <option value="Stock Movement">Stock Movement</option>
                <option value="Damaged Product">Damaged Product</option>
                <option value="Compliance Violation">Compliance Violation</option>
                <option value="Purchase Order">Purchase Order</option>
                <option value="General">General</option>
              </select>
              <input
                type="text"
                list="auditor-ref-suggestions"
                value={form.linkedRef}
                onChange={(e) => setForm({ ...form, linkedRef: e.target.value })}
                placeholder="Linked Ref (e.g. DISC-01, TX-01)"
                className="h-9 rounded-lg border border-[#EDE3D4] px-3"
              />
              <datalist id="auditor-ref-suggestions">
                {discrepancies.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
                {movements.slice(0, 10).map((m) => <option key={m.id} value={m.id}>{m.sku} {m.movementType}</option>)}
              </datalist>
            </div>
            <textarea rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Detailed observation & impact *" className="w-full rounded-lg border border-[#EDE3D4] p-2.5" />
            <textarea rows={2} value={form.recommendation} onChange={(e) => setForm({ ...form, recommendation: e.target.value })} placeholder="Recommended corrective action..." className="w-full rounded-lg border border-[#EDE3D4] p-2.5" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(null)} className="rounded-lg border border-[#EDE3D4] px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#C99A45] px-4 py-2 font-semibold text-white cursor-pointer">
                {showModal === 'edit' ? 'Save Changes' : 'Create Finding'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Detail Modal */}
      {detailFinding && (
        <div onClick={() => setDetailFinding(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono font-bold text-[#C99A45]">{detailFinding.id}</span>
                <h3 className="text-base font-bold text-[#493722]">{detailFinding.title}</h3>
                <p className="text-[#6B5D4D]">{detailFinding.warehouseName} · Reported by {detailFinding.reportedBy} on {detailFinding.createdAt}</p>
              </div>
              <button type="button" onClick={() => setDetailFinding(null)}><X className="h-4 w-4 text-[#887A68]" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#FAF5EC] p-3">
              <div><span className="text-[#887A68]">Category:</span> <strong>{detailFinding.category}</strong></div>
              <div><span className="text-[#887A68]">Severity:</span> <strong>{detailFinding.severity}</strong></div>
              <div><span className="text-[#887A68]">Linked To:</span> <strong>{detailFinding.linkedType} ({detailFinding.relatedRef})</strong></div>
              <div><span className="text-[#887A68]">Assigned Manager:</span> <strong>{detailFinding.assignedToName ?? 'Unassigned'}</strong></div>
            </div>
            <div>
              <p className="font-semibold text-[#493722] mb-1">Description</p>
              <p className="text-[#6B5D4D]">{detailFinding.description}</p>
            </div>
            <div>
              <p className="font-semibold text-[#493722] mb-1">Recommendation</p>
              <p className="rounded-lg bg-[#FBF6ED] p-2.5 text-[#493722]">{detailFinding.recommendation}</p>
            </div>
            <div>
              <p className="font-semibold text-[#493722] mb-1">Linked Evidence ({evidence.filter((e) => e.linkedFindingId === detailFinding.id).length}) &amp; Corrective Actions ({correctiveActions.filter((c) => c.findingId === detailFinding.id).length})</p>
              <div className="space-y-1">
                {evidence.filter((e) => e.linkedFindingId === detailFinding.id).map((e) => (
                  <p key={e.id} className="text-[11px] text-[#6B5D4D]">• Evidence {e.id}: {e.fileName} ({e.category})</p>
                ))}
                {correctiveActions.filter((c) => c.findingId === detailFinding.id).map((c) => (
                  <p key={c.id} className="text-[11px] text-[#6B5D4D]">• Action {c.id}: {c.title} — <strong>{c.status}</strong></p>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold text-[#493722] mb-1 flex items-center gap-1"><History className="h-3.5 w-3.5 text-[#C99A45]" /> Finding History</p>
              <div className="space-y-1.5 border-l-2 border-[#EDE3D4] pl-3">
                {detailFinding.history.map((h, idx) => (
                  <div key={idx} className="text-[11px]">
                    <span className="font-semibold text-[#493722]">{h.event}</span> · <span className="text-[#887A68]">{h.actor} ({h.timestamp})</span>
                    {h.note && <p className="text-[#6B5D4D]">{h.note}</p>}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => { onCreateActionFromFinding(detailFinding); setDetailFinding(null); }} className="rounded-lg bg-[#C99A45] px-4 py-2 font-semibold text-white cursor-pointer">
                Create Corrective Action
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
