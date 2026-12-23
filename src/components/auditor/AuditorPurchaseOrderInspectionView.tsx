'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Flag,
  PackageCheck,
  ShoppingBag,
  Warehouse,
} from 'lucide-react';
import type {
  OrderAuditRecord,
  PurchaseAuditRecord,
  WarehouseInspectionRecord,
} from '../../types/auditor';

interface PurchaseOrderAuditViewProps {
  purchases: PurchaseAuditRecord[];
  orders: OrderAuditRecord[];
  lockedTab?: 'purchase' | 'order';
  onFlagPurchase: (id: string) => void;
  onVerifyOrder: (id: string) => void;
}

export function AuditorPurchaseOrderAuditView({
  purchases,
  orders,
  lockedTab,
  onFlagPurchase,
  onVerifyOrder,
}: PurchaseOrderAuditViewProps) {
  const [tab, setTab] = useState<'purchase' | 'order'>(lockedTab ?? 'purchase');
  const activeTab = lockedTab ?? tab;

  return (
    <div className="space-y-4">
      {!lockedTab && (
        <div className="inline-flex rounded-xl border border-[#EDE3D4] bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('purchase')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 cursor-pointer ${
              activeTab === 'purchase'
                ? 'bg-[#C99A45] text-white'
                : 'text-[#493722] hover:bg-[#FBF6ED]'
            }`}
          >
            <PackageCheck className="h-3.5 w-3.5" />
            <span>Purchase &amp; GRN Audits ({purchases.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('order')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 cursor-pointer ${
              activeTab === 'order'
                ? 'bg-[#C99A45] text-white'
                : 'text-[#493722] hover:bg-[#FBF6ED]'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Customer Order &amp; Shipment Audits ({orders.length})</span>
          </button>
        </div>
      )}

      {activeTab === 'purchase' ? (
        <section className="rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#887A68]">
                <tr>
                  <th className="px-4 py-3">PO / GRN</th>
                  <th className="px-4 py-3">Supplier &amp; Warehouse</th>
                  <th className="px-4 py-3">Ordered vs Received</th>
                  <th className="px-4 py-3">Invoice Ref</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Audit Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D4]/70">
                {purchases.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold text-[#493722]">{p.poNumber}</p>
                      <p className="font-mono text-[10px] text-[#887A68]">
                        {p.grnNumber} &middot; {p.date}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{p.supplierName}</p>
                      <p className="text-[11px] text-[#887A68]">{p.warehouseName}</p>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {p.orderedQty} / <strong>{p.receivedQty}</strong>
                      {p.damagedQty > 0 && (
                        <span className="ml-1.5 text-rose-600">
                          ({p.damagedQty} damaged)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono">{p.invoiceRef}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          p.status === 'Matched'
                            ? 'bg-[#E7F0E4] text-[#5D7A54]'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.status !== 'Flagged' && (
                        <button
                          type="button"
                          onClick={() => onFlagPurchase(p.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 cursor-pointer"
                        >
                          <Flag className="h-3 w-3" /> Flag
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#887A68]">
                <tr>
                  <th className="px-4 py-3">Order / Shipment</th>
                  <th className="px-4 py-3">Customer &amp; Warehouse</th>
                  <th className="px-4 py-3">Ordered / Reserved / Dispatched</th>
                  <th className="px-4 py-3">Audit Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D4]/70">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold text-[#493722]">{o.orderNumber}</p>
                      <p className="font-mono text-[10px] text-[#887A68]">
                        {o.shipmentRef} &middot; {o.orderStatus}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{o.customerName}</p>
                      <p className="text-[11px] text-[#887A68]">{o.warehouseName}</p>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {o.orderedQty} / {o.reservedQty} / <strong>{o.dispatchedQty}</strong>
                      {o.returnedQty > 0 && (
                        <span className="ml-1.5 text-amber-700">
                          ({o.returnedQty} returned)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          o.auditStatus === 'Verified'
                            ? 'bg-[#E7F0E4] text-[#5D7A54]'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {o.auditStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {o.auditStatus !== 'Verified' && (
                        <button
                          type="button"
                          onClick={() => onVerifyOrder(o.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#829779] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Verify
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

interface InspectionsViewProps {
  inspections: WarehouseInspectionRecord[];
  onUpdateInspection: (insp: WarehouseInspectionRecord) => void;
}

export function AuditorInspectionsView({
  inspections,
  onUpdateInspection,
}: InspectionsViewProps) {
  const [selectedId, setSelectedId] = useState(inspections[0]?.id ?? '');
  const [obsInput, setObsInput] = useState('');
  const [evidenceInput, setEvidenceInput] = useState('');

  const active =
    inspections.find((i) => i.id === selectedId) ?? inspections[0];

  if (!active) return null;

  const passedCount = active.checklist.filter((c) => c.passed).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <Warehouse className="h-4 w-4 text-[#C99A45]" />
          <div>
            <h2 className="text-sm font-bold text-[#493722]">
              {active.warehouseName} — Inspection ({active.id})
            </h2>
            <p className="text-[11px] text-[#887A68]">
              Utilization: {active.utilizationPct}% &middot; Checklist Score:{' '}
              {passedCount}/{active.checklist.length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={active.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="h-8 rounded-lg border border-[#EDE3D4] px-2.5 text-xs"
          >
            {inspections.map((i) => (
              <option key={i.id} value={i.id}>
                {i.warehouseName} ({i.status})
              </option>
            ))}
          </select>
          {active.status !== 'Completed' && (
            <button
              type="button"
              onClick={() =>
                onUpdateInspection({ ...active, status: 'Completed' })
              }
              className="rounded-lg bg-[#829779] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Complete Inspection
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-2.5">
          <h3 className="text-sm font-bold text-[#493722]">
            Configurable Inspection Checklist
          </h3>
          {active.checklist.map((chk) => (
            <label
              key={chk.id}
              className="flex items-center justify-between rounded-xl border border-[#EDE3D4] bg-[#FBF6ED]/50 px-3.5 py-2.5 text-xs cursor-pointer"
            >
              <span>{chk.item}</span>
              <input
                type="checkbox"
                checked={chk.passed}
                onChange={(e) =>
                  onUpdateInspection({
                    ...active,
                    checklist: active.checklist.map((c) =>
                      c.id === chk.id ? { ...c, passed: e.target.checked } : c
                    ),
                  })
                }
                className="h-4 w-4 accent-[#829779]"
              />
            </label>
          ))}
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4 text-xs">
          <h3 className="text-sm font-bold text-[#493722]">
            Observations &amp; Photo Evidence
          </h3>
          <p className="rounded-xl bg-[#FBF6ED] p-3 text-[#493722]">
            {active.observations}
          </p>
          <div className="space-y-2">
            <input
              type="text"
              value={obsInput}
              onChange={(e) => setObsInput(e.target.value)}
              placeholder="Update inspection observation..."
              className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={evidenceInput}
                onChange={(e) => setEvidenceInput(e.target.value)}
                placeholder="Photo filename (e.g. rack-a4.jpg)"
                className="h-9 flex-1 rounded-lg border border-[#EDE3D4] px-3"
              />
              <button
                type="button"
                onClick={() => {
                  onUpdateInspection({
                    ...active,
                    observations: obsInput.trim() || active.observations,
                    evidenceFiles: evidenceInput.trim()
                      ? [...active.evidenceFiles, evidenceInput.trim()]
                      : active.evidenceFiles,
                  });
                  setObsInput('');
                  setEvidenceInput('');
                }}
                className="rounded-lg bg-[#C99A45] px-3.5 font-semibold text-white cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {active.evidenceFiles.map((f) => (
              <span
                key={f}
                className="rounded-md bg-[#EFE2CC] px-2.5 py-1 font-mono text-[10px]"
              >
                {f}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
