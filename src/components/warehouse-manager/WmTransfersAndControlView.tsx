'use client';

import React, { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, ClipboardCheck, ShieldAlert, XCircle } from 'lucide-react';
import type { TenantInventoryItem, TenantWarehouse } from '../../types/saas';
import type { WmDamageRecord, WmTransferRequest, WmVerificationSession } from '../../types/warehouseManager';
import { computeWmAvailable } from '../../services/warehouseManagerService';

export function WmTransfersView({
  transfers,
  warehouses,
  inventory,
  activeWarehouseId,
  canApprove,
  onCreateTransfer,
  onAdvanceTransfer,
}: {
  transfers: WmTransferRequest[];
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  activeWarehouseId: string;
  canApprove: boolean;
  onCreateTransfer: (destWhId: string, sku: string, qty: number, reason: string) => string | null;
  onAdvanceTransfer: (id: string, next: WmTransferRequest['status']) => void;
}) {
  const destOptions = warehouses.filter((w) => w.id !== activeWarehouseId);
  const [destWhId, setDestWhId] = useState(destOptions[0]?.id ?? '');
  const [sku, setSku] = useState(inventory[0]?.sku ?? '');
  const [qty, setQty] = useState(5);
  const [reason, setReason] = useState('Hub stock balancing');
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Stock Transfer Management</h1>
        <p className="text-xs text-[#887A68]">Workflow: Requested → Approved → In Transit → Completed without duplicating stock.</p>
      </div>
      {canApprove && destOptions.length > 0 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(onCreateTransfer(destWhId, sku, qty, reason));
          }}
          className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs md:grid-cols-5 text-xs"
        >
          <select value={destWhId} onChange={(e) => setDestWhId(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            {destOptions.map((w) => <option key={w.id} value={w.id}>To: {w.name}</option>)}
          </select>
          <select value={sku} onChange={(e) => setSku(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            {inventory.map((i) => <option key={i.id} value={i.sku}>{i.name} (Avail: {computeWmAvailable(i)})</option>)}
          </select>
          <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Transfer reason" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C99A45] px-3 py-2 font-semibold text-white">
            <ArrowLeftRight className="h-3.5 w-3.5" /> Request Transfer
          </button>
          {error && <p className="md:col-span-5 font-medium text-rose-600">{error}</p>}
        </form>
      )}
      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Route</th><th className="px-4 py-3">Product</th><th className="px-4 py-3 text-right">Qty</th><th className="px-4 py-3">Reason</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {transfers.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-mono font-bold text-[#493722]">{t.id}</td>
                <td className="px-4 py-3">{t.sourceWarehouseName} → {t.destWarehouseName}</td>
                <td className="px-4 py-3 font-medium">{t.productName} ({t.sku})</td>
                <td className="px-4 py-3 text-right font-semibold">{t.qty}</td>
                <td className="px-4 py-3 text-[#887A68]">{t.reason}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[10px] font-semibold">{t.status}</span></td>
                <td className="px-4 py-3 text-right">
                  {canApprove && t.status === 'Requested' && (
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => onAdvanceTransfer(t.id, 'In Transit')} className="rounded-lg bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white">Approve &amp; Dispatch</button>
                      <button type="button" onClick={() => onAdvanceTransfer(t.id, 'Rejected')} className="rounded-lg bg-rose-600 p-1 text-white"><XCircle className="h-3.5 w-3.5" /></button>
                    </div>
                  )}
                  {canApprove && t.status === 'In Transit' && (
                    <button type="button" onClick={() => onAdvanceTransfer(t.id, 'Completed')} className="rounded-lg bg-[#829779] px-2.5 py-1 text-[11px] font-semibold text-white">Confirm Receipt</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function WmStockVerificationView({
  sessions,
  inventory,
  canApprove,
  onCreateSession,
  onUpdateCount,
  onDecideSession,
}: {
  sessions: WmVerificationSession[];
  inventory: TenantInventoryItem[];
  canApprove: boolean;
  onCreateSession: (title: string, type: 'Physical Count' | 'Cycle Count', sku: string) => void;
  onUpdateCount: (id: string, countedQty: number, reason: string) => void;
  onDecideSession: (id: string, decision: 'Approved' | 'Rejected') => void;
}) {
  const [title, setTitle] = useState('Spot Verification Count');
  const [type, setType] = useState<'Physical Count' | 'Cycle Count'>('Cycle Count');
  const [sku, setSku] = useState(inventory[0]?.sku ?? '');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Stock Verification &amp; Cycle Counts</h1>
        <p className="text-xs text-[#887A68]">Compare counted vs system stock. Approved variances create ledger &amp; audit entries rather than silent overwrites.</p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onCreateSession(title, type, sku);
        }}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs md:grid-cols-4 text-xs"
      >
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Count Title" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
        <select value={type} onChange={(e) => setType(e.target.value as 'Physical Count' | 'Cycle Count')} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
          <option value="Cycle Count">Cycle Count</option><option value="Physical Count">Physical Count</option>
        </select>
        <select value={sku} onChange={(e) => setSku(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
          {inventory.map((i) => <option key={i.id} value={i.sku}>{i.name} ({i.sku})</option>)}
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C99A45] px-3 py-2 font-semibold text-white">
          <ClipboardCheck className="h-3.5 w-3.5" /> Initiate Count
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">Session</th><th className="px-4 py-3">Product</th><th className="px-4 py-3 text-right">System</th><th className="px-4 py-3 text-right">Counted</th><th className="px-4 py-3 text-right">Variance</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Decision</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {sessions.map((s) => {
              const variance = s.countedQty === null ? null : s.countedQty - s.systemQty;
              return (
                <tr key={s.id}>
                  <td className="px-4 py-3"><p className="font-semibold text-[#493722]">{s.title}</p><p className="text-[10px] text-[#887A68]">{s.locationCode} · {s.assignedTo}</p></td>
                  <td className="px-4 py-3">{s.productName} ({s.sku})</td>
                  <td className="px-4 py-3 text-right font-semibold">{s.systemQty}</td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      min={0}
                      disabled={s.status === 'Approved' || s.status === 'Rejected'}
                      value={s.countedQty ?? ''}
                      onChange={(e) => onUpdateCount(s.id, Number(e.target.value), s.reason)}
                      className="w-20 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-1 text-right text-xs"
                    />
                  </td>
                  <td className={`px-4 py-3 text-right font-bold ${variance === null ? 'text-[#887A68]' : variance === 0 ? 'text-[#829779]' : 'text-rose-600'}`}>
                    {variance === null ? '—' : variance > 0 ? `+${variance}` : variance}
                  </td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold">{s.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    {canApprove && s.status === 'Pending Approval' && (
                      <div className="inline-flex gap-1">
                        <button type="button" onClick={() => onDecideSession(s.id, 'Approved')} className="rounded-lg bg-[#829779] px-2 py-1 text-[11px] font-semibold text-white"><CheckCircle2 className="inline h-3 w-3 mr-0.5" />Approve</button>
                        <button type="button" onClick={() => onDecideSession(s.id, 'Rejected')} className="rounded-lg bg-rose-600 p-1 text-white"><XCircle className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function WmQualityDamageView({
  records,
  inventory,
  canApprove,
  onReportDamage,
  onAdvanceDamage,
}: {
  records: WmDamageRecord[];
  inventory: TenantInventoryItem[];
  canApprove: boolean;
  onReportDamage: (sku: string, productName: string, qty: number, category: WmDamageRecord['category'], remarks: string) => void;
  onAdvanceDamage: (id: string, next: WmDamageRecord['status']) => void;
}) {
  const [sku, setSku] = useState(inventory[0]?.sku ?? '');
  const [qty, setQty] = useState(1);
  const [category, setCategory] = useState<WmDamageRecord['category']>('Damaged');
  const [remarks, setRemarks] = useState('');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Quality &amp; Damage Management</h1>
        <p className="text-xs text-[#887A68]">Quarantine damaged, defective, expired, or missing inventory and track supplier returns or disposal.</p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const prod = inventory.find((i) => i.sku === sku);
          if (!prod || !remarks.trim()) return;
          onReportDamage(prod.sku, prod.name, qty, category, remarks.trim());
          setRemarks('');
        }}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs md:grid-cols-5 text-xs"
      >
        <select value={sku} onChange={(e) => setSku(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
          {inventory.map((i) => <option key={i.id} value={i.sku}>{i.name}</option>)}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value as WmDamageRecord['category'])} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
          <option value="Damaged">Damaged</option><option value="Defective">Defective</option><option value="Expired">Expired</option><option value="Missing">Missing</option>
        </select>
        <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
        <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Inspection remarks *" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C99A45] px-3 py-2 font-semibold text-white">
          <ShieldAlert className="h-3.5 w-3.5" /> Report Issue
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th><th className="px-4 py-3 text-right">Qty</th><th className="px-4 py-3">Remarks</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Resolution</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {records.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-mono font-bold text-[#493722]">{r.id}</td>
                <td className="px-4 py-3">{r.productName} ({r.sku})</td>
                <td className="px-4 py-3">{r.category}</td>
                <td className="px-4 py-3 text-right font-semibold">{r.qty}</td>
                <td className="px-4 py-3 text-[#887A68]">{r.remarks}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold">{r.status}</span></td>
                <td className="px-4 py-3 text-right">
                  {canApprove && r.status === 'Under Inspection' && (
                    <button type="button" onClick={() => onAdvanceDamage(r.id, 'Quarantined')} className="rounded-lg bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white">Quarantine</button>
                  )}
                  {canApprove && r.status === 'Quarantined' && (
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => onAdvanceDamage(r.id, 'Returned')} className="rounded-lg bg-[#829779] px-2 py-1 text-[11px] font-semibold text-white">Return</button>
                      <button type="button" onClick={() => onAdvanceDamage(r.id, 'Disposed')} className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white">Dispose</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
