'use client';

import React, { useState } from 'react';
import { ArrowDownToLine, CheckCircle2, Truck, XCircle } from 'lucide-react';
import type { WmInwardShipment, WmOutwardOrder } from '../../types/warehouseManager';

export function WmInwardManagementView({
  shipments,
  canApprove,
  onAdvanceInward,
  onCreateInward,
}: {
  shipments: WmInwardShipment[];
  canApprove: boolean;
  onAdvanceInward: (id: string, next: WmInwardShipment['status']) => void;
  onCreateInward: (poNumber: string, supplier: string, sku: string, productName: string, expectedQty: number, bin: string) => void;
}) {
  const [poNumber, setPoNumber] = useState('PO-2026-892');
  const [supplier, setSupplier] = useState('Honeywell Safety Systems');
  const [sku, setSku] = useState('ABC-ELC-101');
  const [productName, setProductName] = useState('Industrial Barcode Scanner');
  const [expectedQty, setExpectedQty] = useState(30);
  const [assignedBin, setAssignedBin] = useState('Zone A / R-01 / B-01');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Inward Management (GRN &amp; Putaway)</h1>
        <p className="text-xs text-[#887A68]">Workflow: PO → Expected Shipment → Physical &amp; Quality Verification → GRN Creation → Storage Assignment → Inventory Update.</p>
      </div>

      {canApprove && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onCreateInward(poNumber, supplier, sku, productName, expectedQty, assignedBin);
          }}
          className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs md:grid-cols-6 text-xs"
        >
          <input value={poNumber} onChange={(e) => setPoNumber(e.target.value)} placeholder="PO Number" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Supplier" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="SKU" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          <input value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="Product Name" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          <input type="number" min={1} value={expectedQty} onChange={(e) => setExpectedQty(Number(e.target.value))} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C99A45] px-3 py-2 font-semibold text-white">
            <ArrowDownToLine className="h-3.5 w-3.5" /> Schedule PO
          </button>
          <input value={assignedBin} onChange={(e) => setAssignedBin(e.target.value)} placeholder="Target Bin" className="md:col-span-6 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5" />
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">PO / GRN</th><th className="px-4 py-3">Supplier &amp; Product</th><th className="px-4 py-3 text-right">Expected / Recv</th><th className="px-4 py-3">Batch &amp; Expiry</th><th className="px-4 py-3">Bin</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Workflow</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {shipments.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3"><p className="font-mono font-bold text-[#493722]">{s.poNumber}</p><p className="text-[10px] text-[#887A68]">{s.grnNumber ?? `ETA: ${s.eta}`}</p></td>
                <td className="px-4 py-3"><p className="font-semibold text-[#493722]">{s.productName}</p><p className="text-[11px] text-[#887A68]">{s.supplier} ({s.sku})</p></td>
                <td className="px-4 py-3 text-right font-semibold text-[#493722]">{s.expectedQty} / {s.receivedQty} {s.damagedQty > 0 && <span className="text-rose-600">({s.damagedQty} dmg)</span>}</td>
                <td className="px-4 py-3 text-[11px] text-[#887A68]">{s.batchNumber} · Exp {s.expiryDate}</td>
                <td className="px-4 py-3 text-[#493722]">{s.assignedBin}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[10px] font-semibold text-[#493722]">{s.status}</span></td>
                <td className="px-4 py-3 text-right">
                  {canApprove && s.status === 'Expected' && (
                    <button type="button" onClick={() => onAdvanceInward(s.id, 'Inspecting')} className="rounded-lg bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white">Start QC</button>
                  )}
                  {canApprove && s.status === 'Inspecting' && (
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => onAdvanceInward(s.id, 'Completed')} className="inline-flex items-center gap-1 rounded-lg bg-[#829779] px-2.5 py-1 text-[11px] font-semibold text-white"><CheckCircle2 className="h-3 w-3" /> Generate GRN &amp; Putaway</button>
                      <button type="button" onClick={() => onAdvanceInward(s.id, 'Rejected')} className="rounded-lg bg-rose-600 p-1 text-white" title="Reject"><XCircle className="h-3.5 w-3.5" /></button>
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

export function WmOutwardManagementView({
  orders,
  canApprove,
  onAdvanceOutward,
}: {
  orders: WmOutwardOrder[];
  canApprove: boolean;
  onAdvanceOutward: (id: string, next: WmOutwardOrder['status']) => void;
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const filtered = orders.filter((o) => statusFilter === 'All' || o.status === statusFilter);

  const nextStep = (status: WmOutwardOrder['status']): { label: string; next: WmOutwardOrder['status'] } | null => {
    if (status === 'Pending') return { label: 'Approve', next: 'Approved' };
    if (status === 'Approved') return { label: 'Start Picking', next: 'Picking' };
    if (status === 'Picking') return { label: 'Move to Packing', next: 'Packing' };
    if (status === 'Packing') return { label: 'Verify & Ready', next: 'Ready for Dispatch' };
    if (status === 'Ready for Dispatch') return { label: 'Dispatch Now', next: 'Dispatched' };
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Outward Management &amp; Dispatch</h1>
          <p className="text-xs text-[#887A68]">Workflow: Pending → Approved → Picking → Packing → Ready for Dispatch → Dispatched.</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-white px-3 py-1.5 text-xs">
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Picking">Picking</option>
          <option value="Packing">Packing</option>
          <option value="Ready for Dispatch">Ready for Dispatch</option>
          <option value="Dispatched">Dispatched</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer &amp; Product</th><th className="px-4 py-3 text-right">Qty (Pick / Pack)</th><th className="px-4 py-3">Carrier</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((o) => {
              const step = nextStep(o.status);
              return (
                <tr key={o.id}>
                  <td className="px-4 py-3"><p className="font-mono font-bold text-[#493722]">{o.orderNumber}</p><p className="text-[10px] text-[#887A68]">Due {o.dueDate}</p></td>
                  <td className="px-4 py-3"><p className="font-semibold text-[#493722]">{o.customer}</p><p className="text-[11px] text-[#887A68]">{o.productName} ({o.sku})</p></td>
                  <td className="px-4 py-3 text-right font-semibold">{o.orderedQty} ({o.pickedQty} / {o.packedQty})</td>
                  <td className="px-4 py-3 text-[#887A68]"><Truck className="mr-1 inline h-3.5 w-3.5 text-[#C99A45]" />{o.carrier}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${o.status === 'Dispatched' ? 'bg-[#829779]/15 text-[#5C6F54]' : o.status === 'Cancelled' ? 'bg-rose-100 text-rose-700' : 'bg-[#EFE2CC] text-[#493722]'}`}>{o.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {canApprove && step && (
                        <button type="button" onClick={() => onAdvanceOutward(o.id, step.next)} className="rounded-lg bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white">{step.label}</button>
                      )}
                      {canApprove && o.status === 'Pending' && (
                        <button type="button" onClick={() => onAdvanceOutward(o.id, 'Cancelled')} className="rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-700">Cancel</button>
                      )}
                    </div>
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
