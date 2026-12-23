'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Plus, RotateCcw, Send, Truck, X, XCircle } from 'lucide-react';
import type { TenantInventoryItem, TenantWarehouse } from '../../types/saas';
import type {
  ErpPurchaseOrder,
  ErpPurchaseRequest,
  ErpPurchaseReturn,
  ErpSupplier,
} from '../../types/erpModules';
import { exportErpCsv } from '../../services/erpModulesService';

import {
  CreatePurchaseOrderModal,
  type CreatePoExtras,
} from './CreatePurchaseOrderModal';
import { RegisterSupplierModal } from './RegisterSupplierModal';

export function ErpSuppliersView({
  suppliers,
  canEdit,
  onAddSupplier,
  onToggleSupplierStatus,
  onAddNote,
}: {
  suppliers: ErpSupplier[];
  canEdit: boolean;
  onAddSupplier: (s: Omit<ErpSupplier, 'id' | 'onTimeRate' | 'qualityRating' | 'outstandingPayable' | 'notes'>) => void;
  onToggleSupplierStatus: (id: string, next: ErpSupplier['status']) => void;
  onAddNote: (id: string, note: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [noteTarget, setNoteTarget] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (!q) return true;
      return s.companyName.toLowerCase().includes(q) || s.contactPerson.toLowerCase().includes(q) || s.gstNumber.toLowerCase().includes(q);
    });
  }, [suppliers, search, statusFilter]);

  const totalPayables = suppliers.reduce((s, x) => s + x.outstandingPayable, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Total Suppliers</p><p className="mt-1 text-lg font-bold text-[#2B1E12]">{suppliers.length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Active Suppliers</p><p className="mt-1 text-lg font-bold text-emerald-700">{suppliers.filter((s) => s.status === 'Active').length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Pending Approvals</p><p className="mt-1 text-lg font-bold text-[#C85A32]">{suppliers.filter((s) => s.status === 'Pending Approval').length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Outstanding Payables</p><p className="mt-1 text-lg font-bold text-[#2B1E12]">₹{totalPayables.toLocaleString('en-IN')}</p></div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EFE3CF] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search supplier, contact, or GST..." className="flex-1 min-w-[200px] rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] px-3 py-1.5 text-xs text-[#2B1E12]" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] px-3 py-1.5 text-xs text-[#2B1E12]">
          <option value="All">All Statuses</option><option value="Active">Active</option><option value="Pending Approval">Pending Approval</option><option value="Inactive">Inactive</option><option value="Archived">Archived</option>
        </select>
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:brightness-105 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Register Supplier
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase text-[#7A634A]">
            <tr><th className="px-4 py-3">Supplier</th><th className="px-4 py-3">Category &amp; GST</th><th className="px-4 py-3 text-right">On-Time</th><th className="px-4 py-3 text-right">Rating</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#F3EDE2]">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-[#FBF6EC]/60">
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#2B1E12]">{s.companyName}</p>
                  <p className="text-[11px] text-[#7A634A]">{s.contactPerson} · {s.email}</p>
                  {(s.city || s.state) && (
                    <p className="text-[10px] text-[#9A8A76]">{[s.city, s.state].filter(Boolean).join(', ')}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-[#7A634A]">
                  <p>{s.category} · <span className="font-mono">{s.gstNumber || 'N/A'}</span></p>
                  {(s.paymentTerms || s.leadTimeDays) && (
                    <p className="text-[10px] text-[#9A8A76]">
                      {[s.paymentTerms, s.leadTimeDays ? `${s.leadTimeDays}d lead` : null].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-emerald-700">{s.onTimeRate}%</td>
                <td className="px-4 py-3 text-right font-semibold">{s.qualityRating} / 5</td>
                <td className="px-4 py-3"><span className="rounded-full bg-[#FBF2DF] px-2.5 py-0.5 text-[10px] font-semibold text-[#8A611E]">{s.status}</span></td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1">
                    {canEdit && s.status === 'Pending Approval' && (
                      <button type="button" onClick={() => onToggleSupplierStatus(s.id, 'Active')} className="rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white cursor-pointer">Approve</button>
                    )}
                    {canEdit && s.status === 'Active' && (
                      <button type="button" onClick={() => onToggleSupplierStatus(s.id, 'Inactive')} className="rounded-lg border border-[#E5D4B8] px-2 py-1 text-[11px] text-[#7A634A] cursor-pointer">Deactivate</button>
                    )}
                    <button type="button" onClick={() => setNoteTarget(s.id)} className="rounded-lg border border-[#E5D4B8] px-2 py-1 text-[11px] text-[#2B1E12] cursor-pointer">Log Note</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <RegisterSupplierModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onSubmit={onAddSupplier}
      />

      {noteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!noteText.trim()) return;
              onAddNote(noteTarget, noteText.trim());
              setNoteText('');
              setNoteTarget(null);
            }}
            className="w-full max-w-md rounded-2xl border border-[#E5D4B8] bg-white p-5 shadow-2xl space-y-3 text-xs"
          >
            <div className="flex items-center justify-between"><h3 className="text-sm font-bold text-[#2B1E12]">Log Supplier Note</h3><button type="button" onClick={() => setNoteTarget(null)}><X className="h-4 w-4 text-[#7A634A]" /></button></div>
            <textarea rows={3} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Record supplier communication or issue note..." className="w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] p-3" required />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNoteTarget(null)} className="rounded-xl border border-[#DECBB0] px-4 py-1.5 font-semibold text-[#7A634A]">Cancel</button>
              <button type="submit" className="rounded-xl bg-[#C89238] px-4 py-1.5 font-bold text-white">Save Note</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function ErpPurchaseView({
  suppliers,
  warehouses,
  inventory,
  requests,
  orders,
  returns,
  canApprove,
  onCreateRequest,
  onDecideRequest,
  onCreatePo,
  onAdvancePo,
  onCreateReturn,
}: {
  suppliers: ErpSupplier[];
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  requests: ErpPurchaseRequest[];
  orders: ErpPurchaseOrder[];
  returns: ErpPurchaseReturn[];
  canApprove: boolean;
  onCreateRequest: (sku: string, productName: string, qty: number, reason: string, priority: ErpPurchaseRequest['priority']) => void;
  onDecideRequest: (id: string, decision: 'Approved' | 'Rejected') => void;
  onCreatePo: (
    supplierId: string,
    warehouseId: string,
    sku: string,
    qty: number,
    unitPrice: number,
    extras?: CreatePoExtras
  ) => void;
  onAdvancePo: (poId: string, next: ErpPurchaseOrder['status']) => void;
  onCreateReturn: (poNumber: string, supplierName: string, sku: string, productName: string, qty: number, reason: string) => void;
}) {
  const [tab, setTab] = useState<'requests' | 'orders' | 'returns'>('orders');
  const [showPoModal, setShowPoModal] = useState(false);
  const [showReqModal, setShowReqModal] = useState(false);
  const [sku, setSku] = useState(inventory[0]?.sku ?? '');
  const [qty, setQty] = useState(20);
  const [reason, setReason] = useState('Stock replenishment');
  const [priority, setPriority] = useState<ErpPurchaseRequest['priority']>('High');

  const totalPoVal = orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Total Purchase Orders</p><p className="mt-1 text-lg font-bold text-[#2B1E12]">{orders.length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Awaiting Delivery</p><p className="mt-1 text-lg font-bold text-[#C85A32]">{orders.filter((o) => o.status === 'Sent to Supplier' || o.status === 'In Transit').length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">GRN Completed</p><p className="mt-1 text-lg font-bold text-emerald-700">{orders.filter((o) => o.status === 'GRN Completed').length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Total Purchase Value</p><p className="mt-1 text-lg font-bold text-[#2B1E12]">₹{totalPoVal.toLocaleString('en-IN')}</p></div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 rounded-xl border border-[#EFE3CF] bg-white p-1 text-xs">
          <button type="button" onClick={() => setTab('orders')} className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${tab === 'orders' ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'}`}>Purchase Orders ({orders.length})</button>
          <button type="button" onClick={() => setTab('requests')} className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${tab === 'requests' ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'}`}>Purchase Requests ({requests.length})</button>
          <button type="button" onClick={() => setTab('returns')} className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${tab === 'returns' ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'}`}>Purchase Returns ({returns.length})</button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportErpCsv('purchase-orders.csv', ['PO#', 'Supplier', 'Warehouse', 'SKU', 'Qty', 'Total', 'Status'], orders.map((o) => [o.poNumber, o.supplierName, o.warehouseName, o.sku, o.qty, o.totalAmount, o.status]))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5D4B8] bg-white px-3 py-2 text-xs font-semibold text-[#2B1E12] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export Report
          </button>
          {canApprove && tab === 'orders' && (
            <button
              type="button"
              onClick={() => setShowPoModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Create PO
            </button>
          )}
          {tab === 'requests' && (
            <button
              type="button"
              onClick={() => setShowReqModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> New Request
            </button>
          )}
        </div>
      </div>

      {tab === 'orders' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase text-[#7A634A]">
              <tr><th className="px-4 py-3">PO #</th><th className="px-4 py-3">Supplier &amp; Warehouse</th><th className="px-4 py-3">Item</th><th className="px-4 py-3 text-right">Total (incl. Tax)</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Workflow</th></tr>
            </thead>
            <tbody className="divide-y divide-[#F3EDE2]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#FBF6EC]/60">
                  <td className="px-4 py-3 font-mono font-bold text-[#2B1E12]">{o.poNumber}</td>
                  <td className="px-4 py-3"><p className="font-semibold">{o.supplierName}</p><p className="text-[11px] text-[#7A634A]">{o.warehouseName} · ETA {o.expectedDelivery}</p></td>
                  <td className="px-4 py-3">{o.productName} × {o.qty}</td>
                  <td className="px-4 py-3 text-right font-semibold">₹{o.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#FBF2DF] px-2.5 py-0.5 text-[10px] font-semibold text-[#8A611E]">{o.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      {canApprove && o.status === 'Approved' && (
                        <button type="button" onClick={() => onAdvancePo(o.id, 'Sent to Supplier')} className="inline-flex items-center gap-1 rounded-lg bg-[#C89238] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"><Send className="h-3 w-3" /> Send</button>
                      )}
                      {canApprove && (o.status === 'Sent to Supplier' || o.status === 'In Transit') && (
                        <button type="button" onClick={() => onAdvancePo(o.id, 'GRN Completed')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"><Truck className="h-3 w-3" /> Receive GRN &amp; Stock</button>
                      )}
                      {canApprove && o.status === 'GRN Completed' && (
                        <button type="button" onClick={() => onCreateReturn(o.poNumber, o.supplierName, o.sku, o.productName, 1, 'Defective batch sample')} className="inline-flex items-center gap-1 rounded-lg border border-[#E5D4B8] px-2 py-1 text-[11px] text-[#2B1E12] cursor-pointer"><RotateCcw className="h-3 w-3" /> Return</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'requests' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase text-[#7A634A]">
              <tr><th className="px-4 py-3">PR #</th><th className="px-4 py-3">Product</th><th className="px-4 py-3 text-right">Qty</th><th className="px-4 py-3">Reason</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Approval</th></tr>
            </thead>
            <tbody className="divide-y divide-[#F3EDE2]">
              {requests.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono font-bold">{r.id}</td>
                  <td className="px-4 py-3">{r.productName} ({r.sku})</td>
                  <td className="px-4 py-3 text-right font-semibold">{r.qty}</td>
                  <td className="px-4 py-3 text-[#7A634A]">{r.reason}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#FBF2DF] px-2 py-0.5 text-[10px] font-semibold text-[#8A611E]">{r.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    {canApprove && r.status === 'Pending Approval' && (
                      <div className="inline-flex gap-1">
                        <button type="button" onClick={() => onDecideRequest(r.id, 'Approved')} className="rounded-lg bg-emerald-600 p-1 text-white cursor-pointer"><CheckCircle2 className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => onDecideRequest(r.id, 'Rejected')} className="rounded-lg bg-rose-600 p-1 text-white cursor-pointer"><XCircle className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'returns' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase text-[#7A634A]">
              <tr><th className="px-4 py-3">Return #</th><th className="px-4 py-3">PO &amp; Supplier</th><th className="px-4 py-3">Product</th><th className="px-4 py-3 text-right">Qty</th><th className="px-4 py-3">Reason</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[#F3EDE2]">
              {returns.map((ret) => (
                <tr key={ret.id}><td className="px-4 py-3 font-mono font-bold">{ret.id}</td><td className="px-4 py-3">{ret.poNumber} · {ret.supplierName}</td><td className="px-4 py-3">{ret.productName}</td><td className="px-4 py-3 text-right">{ret.qty}</td><td className="px-4 py-3 text-[#7A634A]">{ret.reason}</td><td className="px-4 py-3"><span className="rounded-full bg-[#FBF2DF] px-2 py-0.5 text-[10px] font-semibold text-[#8A611E]">{ret.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CreatePurchaseOrderModal
        open={showPoModal}
        suppliers={suppliers}
        warehouses={warehouses}
        inventory={inventory}
        onClose={() => setShowPoModal(false)}
        onSubmit={(sId, wId, sSku, sQty, sPrice, extras) =>
          onCreatePo(sId, wId, sSku, sQty, sPrice, extras)
        }
      />

      {/* Purchase Request Modal */}
      {showReqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const item = inventory.find((i) => i.sku === sku);
              if (!item) return;
              onCreateRequest(item.sku, item.name, qty, reason, priority);
              setShowReqModal(false);
            }}
            className="w-full max-w-md rounded-2xl border border-[#E5D4B8] bg-white shadow-2xl overflow-hidden text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#EFE3CF] bg-[#FBF6EC] px-5 py-3.5">
              <h3 className="text-base font-bold text-[#2B1E12]">New Purchase Request</h3>
              <button type="button" onClick={() => setShowReqModal(false)} className="text-[#7A634A] cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 p-5">
              <label className="block font-semibold text-[#4A321F]">Product / SKU *<select value={sku} onChange={(e) => setSku(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal">{inventory.map((i) => <option key={i.id} value={i.sku}>{i.name}</option>)}</select></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="font-semibold text-[#4A321F]">Quantity *<input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal" required /></label>
                <label className="font-semibold text-[#4A321F]">Priority<select value={priority} onChange={(e) => setPriority(e.target.value as ErpPurchaseRequest['priority'])} className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal"><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select></label>
              </div>
              <label className="block font-semibold text-[#4A321F]">Reason *<input value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal" required /></label>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#EFE3CF] bg-[#FBF6EC] px-5 py-3">
              <button type="button" onClick={() => setShowReqModal(false)} className="rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A] cursor-pointer">Cancel</button>
              <button type="submit" className="rounded-xl bg-[#C89238] px-5 py-2 font-bold text-white cursor-pointer">Submit Request</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
