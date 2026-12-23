'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Boxes,
  FileSearch,
  PackageCheck,
  Plus,
  ShieldAlert,
  Users,
} from 'lucide-react';
import type { SharedWorkspaceData } from '../../hooks/useSharedWorkspace';
import type {
  AuditObservation,
  CorrectiveActionRecord,
  DiscrepancyRecord,
  InventoryAuditItem,
} from '../../types/auditor';
import type { TenantEmployee } from '../../types/saas';

type ModuleTabId =
  | 'inventory'
  | 'receiving-dispatch'
  | 'employee-task'
  | 'bin-rack'
  | 'findings';

interface AuditorModuleTabsProps {
  workspaceData?: SharedWorkspaceData;
  employees: TenantEmployee[];
  inventoryAudits: InventoryAuditItem[];
  discrepancies: DiscrepancyRecord[];
  observations: AuditObservation[];
  correctiveActions: CorrectiveActionRecord[];
  isMutating?: boolean;
  onCreateFinding: (payload: {
    title: string;
    category: string;
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
    description: string;
    evidenceNote?: string;
    recommendation?: string;
  }) => Promise<void>;
}

const TABS: Array<{
  id: ModuleTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'inventory', label: 'Inventory Audit', icon: Boxes },
  { id: 'receiving-dispatch', label: 'Receiving & Dispatch', icon: PackageCheck },
  { id: 'employee-task', label: 'Employee & Task Audit', icon: Users },
  { id: 'bin-rack', label: 'Bin & Rack Audit', icon: ArrowLeftRight },
  { id: 'findings', label: 'Audit Findings', icon: FileSearch },
];

export function AuditorModuleTabs({
  workspaceData,
  employees,
  inventoryAudits,
  discrepancies,
  observations,
  correctiveActions,
  isMutating = false,
  onCreateFinding,
}: AuditorModuleTabsProps) {
  const [tab, setTab] = useState<ModuleTabId>('inventory');
  const [showFindingForm, setShowFindingForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Inventory Control');
  const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [description, setDescription] = useState('');
  const [evidenceNote, setEvidenceNote] = useState('');

  const products = workspaceData?.products ?? [];
  const transactions = workspaceData?.transactions ?? [];
  const inbound = workspaceData?.inboundDeliveries ?? [];
  const outbound = workspaceData?.outboundOrders ?? [];
  const tasks = workspaceData?.tasks ?? [];
  const audits = workspaceData?.audits ?? [];
  const bins = workspaceData?.bins ?? [];
  const transfers = workspaceData?.transfers ?? [];

  const handleFindingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    await onCreateFinding({
      title: title.trim(),
      category,
      severity,
      description: description.trim(),
      evidenceNote: evidenceNote.trim() || undefined,
    });
    setTitle('');
    setDescription('');
    setEvidenceNote('');
    setShowFindingForm(false);
  };

  return (
    <section className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3EDE2] pb-3">
        <div>
          <h2 className="text-base font-bold text-[#2B1E12]">
            Audit Verification Modules
          </h2>
          <p className="text-xs text-[#7A634A]">
            Read-only cross-module inspection across inventory, receiving, dispatch, tasks, bins, and findings.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-1">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#493722] text-[#FCE8B3] shadow-2xs'
                    : 'text-[#6B5D4D] hover:bg-white hover:text-[#2B1E12]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'inventory' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6ED] p-3">
              <p className="text-[#7A634A]">Catalog SKUs</p>
              <p className="mt-1 text-lg font-extrabold text-[#2B1E12]">{inventoryAudits.length}</p>
            </div>
            <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6ED] p-3">
              <p className="text-[#7A634A]">Stock Mismatches</p>
              <p className="mt-1 text-lg font-extrabold text-rose-700">{discrepancies.length}</p>
            </div>
            <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6ED] p-3">
              <p className="text-[#7A634A]">Expiry-Tracked SKUs</p>
              <p className="mt-1 text-lg font-extrabold text-amber-800">
                {products.filter((p) => p.expiryTracked).length}
              </p>
            </div>
            <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6ED] p-3">
              <p className="text-[#7A634A]">Stock Adjustments</p>
              <p className="mt-1 text-lg font-extrabold text-[#8A611E]">
                {transactions.filter((t) => t.type.toLowerCase().includes('adjust')).length}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#EDE3D4]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#7A634A]">
                <tr>
                  <th className="px-3.5 py-2.5">SKU &amp; Product</th>
                  <th className="px-3.5 py-2.5">Location</th>
                  <th className="px-3.5 py-2.5 text-right">System</th>
                  <th className="px-3.5 py-2.5 text-right">Physical</th>
                  <th className="px-3.5 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EDE2]">
                {inventoryAudits.slice(0, 6).map((item) => (
                  <tr key={item.id} className="hover:bg-[#FBF6ED]/50">
                    <td className="px-3.5 py-2.5">
                      <p className="font-semibold text-[#2B1E12]">{item.productName}</p>
                      <p className="font-mono text-[10px] text-[#8A611E]">{item.sku}</p>
                    </td>
                    <td className="px-3.5 py-2.5 text-[#6B5D4D]">{item.location}</td>
                    <td className="px-3.5 py-2.5 text-right font-bold tabular-nums">{item.systemQty}</td>
                    <td className="px-3.5 py-2.5 text-right font-bold tabular-nums">{item.physicalQty ?? item.systemQty}</td>
                    <td className="px-3.5 py-2.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.status === 'Matched' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'receiving-dispatch' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-[#EDE3D4] p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#7A634A]">
              Goods Receiving vs Purchase Orders ({inbound.length})
            </h3>
            {inbound.slice(0, 5).map((d) => {
              const expected = d.lines.reduce((s, l) => s + l.expectedQty, 0);
              const received = d.lines.reduce((s, l) => s + l.receivedQty, 0);
              const damaged = d.lines.reduce((s, l) => s + l.damagedQty, 0);
              return (
                <div key={d.id} className="flex items-center justify-between rounded-xl border border-[#F3EDE2] bg-[#FBF6ED]/60 px-3 py-2 text-xs">
                  <div>
                    <p className="font-bold text-[#2B1E12]">{d.poNumber} · {d.supplierName}</p>
                    <p className="text-[11px] text-[#6B5D4D]">
                      Ordered: {expected} · Received: {received} · Damaged: <strong className={damaged > 0 ? 'text-rose-700' : ''}>{damaged}</strong>
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#493722] ring-1 ring-[#DECBB0]">
                    {d.status}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#EDE3D4] p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#7A634A]">
              Dispatch &amp; Order Fulfilment ({outbound.length})
            </h3>
            {outbound.slice(0, 5).map((o) => {
              const req = o.lines.reduce((s, l) => s + l.requiredQty, 0);
              const picked = o.lines.reduce((s, l) => s + l.pickedQty, 0);
              return (
                <div key={o.id} className="flex items-center justify-between rounded-xl border border-[#F3EDE2] bg-[#FBF6ED]/60 px-3 py-2 text-xs">
                  <div>
                    <p className="font-bold text-[#2B1E12]">{o.orderNumber} · {o.customerName}</p>
                    <p className="text-[11px] text-[#6B5D4D]">
                      Required: {req} · Picked: {picked} · Due: {o.dueDate}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${o.status === 'Ready for Dispatch' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                    {o.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'employee-task' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-[#EDE3D4] p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#7A634A]">
              Operator Task Completion ({tasks.length})
            </h3>
            {tasks.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl border border-[#F3EDE2] bg-[#FBF6ED]/60 px-3 py-2 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#2B1E12]">{t.title}</p>
                  <p className="text-[11px] text-[#6B5D4D]">{t.assignedToName} · Due {t.dueDate}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${t.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                  {t.status}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#EDE3D4] p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#7A634A]">
              Employee Activity Trail ({employees.length} Staff)
            </h3>
            {audits.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-[#F3EDE2] bg-[#FBF6ED]/60 px-3 py-2 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#2B1E12]">{a.action}</p>
                  <p className="truncate text-[11px] text-[#6B5D4D]">{a.actorName} ({a.actorRole}) · {a.details}</p>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-[#8A7055]">{a.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'bin-rack' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-[#EDE3D4] p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#7A634A]">
              Bin &amp; Rack Storage Verification ({bins.length} Bins)
            </h3>
            {bins.slice(0, 6).map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-xl border border-[#F3EDE2] bg-[#FBF6ED]/60 px-3 py-2 text-xs">
                <div>
                  <p className="font-bold text-[#2B1E12]">{b.binCode} · {b.rackCode} ({b.zone})</p>
                  <p className="text-[11px] text-[#6B5D4D]">
                    {b.items.map((it) => `${it.sku}: ${it.qty}`).join(', ') || 'Empty bin'}
                  </p>
                </div>
                <span className="font-mono text-[11px] font-bold text-[#8A611E]">
                  {b.occupied}/{b.capacity}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#EDE3D4] p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#7A634A]">
              Stock Transfers Audit ({transfers.length})
            </h3>
            {transfers.slice(0, 6).map((tr) => (
              <div key={tr.id} className="flex items-center justify-between rounded-xl border border-[#F3EDE2] bg-[#FBF6ED]/60 px-3 py-2 text-xs">
                <div>
                  <p className="font-bold text-[#2B1E12]">{tr.productName} ({tr.sku})</p>
                  <p className="text-[11px] text-[#6B5D4D]">{tr.sourceLocation} → {tr.destinationLocation} · Qty {tr.requestedQty}</p>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#493722] ring-1 ring-[#DECBB0]">
                  {tr.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'findings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#6B5D4D]">
              {observations.length} audit findings · {correctiveActions.length} tracked corrective actions
            </p>
            <button
              type="button"
              onClick={() => setShowFindingForm((p) => !p)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C99A45] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B48534]"
            >
              <Plus className="h-3.5 w-3.5" /> Record Audit Finding
            </button>
          </div>

          {showFindingForm && (
            <form onSubmit={handleFindingSubmit} className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5D4B8] bg-[#FBF6ED] p-4 text-xs sm:grid-cols-3">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Finding title (e.g. Damaged carton in Rack B2)"
                className="rounded-xl border border-[#DECBB0] bg-white px-3 py-2 outline-none"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-[#DECBB0] bg-white px-3 py-2 outline-none"
              >
                <option value="Inventory Control">Inventory Control</option>
                <option value="Receiving & Dispatch">Receiving &amp; Dispatch</option>
                <option value="Bin & Rack">Bin &amp; Rack</option>
                <option value="Employee & Task">Employee &amp; Task</option>
              </select>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as 'Low' | 'Medium' | 'High' | 'Critical')}
                className="rounded-xl border border-[#DECBB0] bg-white px-3 py-2 outline-none"
              >
                <option value="Low">Low Severity</option>
                <option value="Medium">Medium Severity</option>
                <option value="High">High Severity</option>
                <option value="Critical">Critical Severity</option>
              </select>
              <input
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Discrepancy description & corrective action recommendation..."
                className="sm:col-span-2 rounded-xl border border-[#DECBB0] bg-white px-3 py-2 outline-none"
              />
              <div className="flex gap-2">
                <input
                  value={evidenceNote}
                  onChange={(e) => setEvidenceNote(e.target.value)}
                  placeholder="Evidence ref (optional)"
                  className="flex-1 rounded-xl border border-[#DECBB0] bg-white px-3 py-2 outline-none"
                />
                <button
                  type="submit"
                  disabled={isMutating}
                  className="cursor-pointer rounded-xl bg-[#493722] px-4 py-2 font-bold text-[#FCE8B3] disabled:opacity-60"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {observations.map((obs) => (
              <div key={obs.id} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED]/70 p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold text-[#8A611E]">{obs.id}</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${obs.severity === 'Critical' || obs.severity === 'High' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>
                      {obs.severity === 'Critical' ? <ShieldAlert className="mr-1 inline h-3 w-3" /> : <AlertTriangle className="mr-1 inline h-3 w-3" />}
                      {obs.severity}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#493722] ring-1 ring-[#DECBB0]">
                      {obs.status === 'Submitted' ? 'Open' : obs.status === 'Verified' ? 'Resolved' : obs.status}
                    </span>
                  </div>
                </div>
                <p className="font-bold text-[#2B1E12]">{obs.title}</p>
                <p className="text-[#6B5D4D]">{obs.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
