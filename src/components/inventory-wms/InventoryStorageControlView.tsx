'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardCheck, Layers, MapPin, Plus, ShieldAlert } from 'lucide-react';
import type {
  InvBatchRecord,
  InvCountSession,
  InvDamagedExpiredRecord,
  InvLocationNode,
  InvProduct,
  InvSerialRecord,
  InvStockBalance,
} from '../../types/inventoryModule';
import { computeAvailableStock } from '../../services/inventoryModuleService';
import {
  AddStorageBinModal,
  LogQuarantineModal,
  RegisterSerialModal,
  StartStockCountModal,
} from './InventoryStorageModals';

export function InventoryLocationsView({
  locations,
  canEdit,
  onAddLocation,
}: {
  locations: InvLocationNode[];
  canEdit: boolean;
  onAddLocation: (node: Omit<InvLocationNode, 'id'>) => void;
}) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Storage Locations &amp; Bins</h1>
          <p className="text-xs text-[#887A68]">Hierarchy: Warehouse → Zone → Rack → Shelf → Bin with capacity utilization.</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => setShowModal(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105">
            <Plus className="h-3.5 w-3.5" /> Add Bin
          </button>
        )}
      </div>
      <AddStorageBinModal open={showModal} onClose={() => setShowModal(false)} onSubmit={onAddLocation} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {locations.map((loc) => {
          const pct = Math.min(100, Math.round((loc.occupied / Math.max(1, loc.capacity)) * 100));
          return (
            <div key={loc.id} className="rounded-xl border border-[#EDE3D4] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#493722]">
                  <MapPin className="h-3.5 w-3.5 text-[#C99A45]" /> {loc.warehouseName}
                </span>
                <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">{pct}% Full</span>
              </div>
              <p className="mt-2 font-mono text-xs text-[#887A68]">{loc.zone} → {loc.rack} → {loc.shelf} → {loc.bin}</p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EFE2CC]">
                <div className="h-full bg-[#C99A45]" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-[#887A68]">
                <span>Occupied: {loc.occupied} / {loc.capacity}</span>
                <span>{loc.assignedSku ?? 'Unassigned'}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InventoryBatchesSerialsView({
  batches,
  serials,
  products,
  canEdit,
  onAddSerial,
}: {
  batches: InvBatchRecord[];
  serials: InvSerialRecord[];
  products: InvProduct[];
  canEdit: boolean;
  onAddSerial: (serial: Omit<InvSerialRecord, 'id' | 'updatedAt'>) => string | null;
}) {
  const [tab, setTab] = useState<'batches' | 'serials'>('batches');
  const [showSerialModal, setShowSerialModal] = useState(false);
  const [referenceMs] = useState(() => Date.now());

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Batch, Expiry (FEFO) &amp; Serial Tracking</h1>
          <p className="text-xs text-[#887A68]">Monitor near-expiry lots and enforce unique serial number registration.</p>
        </div>
        <div className="flex rounded-lg border border-[#EDE3D4] bg-white p-1">
          <button type="button" onClick={() => setTab('batches')} className={`rounded-md px-3 py-1 text-xs font-semibold ${tab === 'batches' ? 'bg-[#C99A45] text-white' : 'text-[#887A68]'}`}>Batches &amp; FEFO ({batches.length})</button>
          <button type="button" onClick={() => setTab('serials')} className={`rounded-md px-3 py-1 text-xs font-semibold ${tab === 'serials' ? 'bg-[#C99A45] text-white' : 'text-[#887A68]'}`}>Serial Registry ({serials.length})</button>
        </div>
      </div>

      {tab === 'batches' ? (
        <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
              <tr><th className="px-3 py-2.5">Batch #</th><th className="px-3 py-2.5">Product</th><th className="px-3 py-2.5">Warehouse</th><th className="px-3 py-2.5">Mfg Date</th><th className="px-3 py-2.5">Expiry Date</th><th className="px-3 py-2.5 text-right">Qty</th></tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]">
              {batches.map((b) => {
                const nearExpiry = new Date(b.expiryDate).getTime() - referenceMs < 1000 * 60 * 60 * 24 * 60;
                return (
                  <tr key={b.id}>
                    <td className="px-3 py-2.5 font-mono font-semibold text-[#493722]">{b.batchNumber}</td>
                    <td className="px-3 py-2.5 text-[#493722]">{b.productName} <span className="text-[#887A68]">({b.sku})</span></td>
                    <td className="px-3 py-2.5 text-[#887A68]">{b.warehouseName}</td>
                    <td className="px-3 py-2.5 text-[#887A68]">{b.mfgDate}</td>
                    <td className="px-3 py-2.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${nearExpiry ? 'bg-amber-100 text-amber-800' : 'bg-[#829779]/15 text-[#5C6F54]'}`}>
                        {b.expiryDate} {nearExpiry ? '• FEFO Priority' : ''}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-[#493722]">{b.qty}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-3">
          {canEdit && (
            <div className="flex justify-end">
              <button type="button" onClick={() => setShowSerialModal(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105">
                <Plus className="h-3.5 w-3.5" /> Register Serial
              </button>
            </div>
          )}
          <RegisterSerialModal open={showSerialModal} products={products} onClose={() => setShowSerialModal(false)} onSubmit={onAddSerial} />
          <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
                <tr><th className="px-3 py-2.5">Serial #</th><th className="px-3 py-2.5">Product</th><th className="px-3 py-2.5">Warehouse</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5">Updated</th></tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D4]">
                {serials.map((s) => (
                  <tr key={s.id}>
                    <td className="px-3 py-2.5 font-mono font-semibold text-[#493722]">{s.serialNumber}</td>
                    <td className="px-3 py-2.5 text-[#493722]">{s.productName}</td>
                    <td className="px-3 py-2.5 text-[#887A68]">{s.warehouseName}</td>
                    <td className="px-3 py-2.5"><span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">{s.status}</span></td>
                    <td className="px-3 py-2.5 text-[#887A68]">{s.updatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function InventoryCountingView({
  sessions,
  balances,
  canCreate,
  canApprove,
  onCreateSession,
  onUpdateCount,
  onApproveSession,
}: {
  sessions: InvCountSession[];
  balances: InvStockBalance[];
  canCreate: boolean;
  canApprove: boolean;
  onCreateSession: (name: string, warehouseName: string, blindCount: boolean) => void;
  onUpdateCount: (sessionId: string, sku: string, countedQty: number) => void;
  onApproveSession: (sessionId: string) => void;
}) {
  const [showCountModal, setShowCountModal] = useState(false);
  const [activeId, setActiveId] = useState(sessions[0]?.id ?? '');

  const activeSession = sessions.find((s) => s.id === activeId) ?? sessions[0];
  const warehouseOptions = Array.from(new Set(balances.map((b) => b.warehouseName)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Physical Stock Counting &amp; Reconciliation</h1>
          <p className="text-xs text-[#887A68]">
            Variance = Counted Quantity − System Quantity. Employees submit counts; managers reconcile balances.
          </p>
        </div>
        {canCreate && (
          <button type="button" onClick={() => setShowCountModal(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105">
            <ClipboardCheck className="h-3.5 w-3.5" /> Start Session
          </button>
        )}
      </div>
      <StartStockCountModal open={showCountModal} warehouseOptions={warehouseOptions} onClose={() => setShowCountModal(false)} onSubmit={onCreateSession} />
      <div className="flex flex-wrap gap-2">
        {sessions.map((s) => (
          <button key={s.id} type="button" onClick={() => setActiveId(s.id)} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${activeSession?.id === s.id ? 'border-[#C99A45] bg-[#EFE2CC] text-[#493722]' : 'border-[#EDE3D4] bg-white text-[#887A68]'}`}>
            {s.name} ({s.status})
          </button>
        ))}
      </div>
      {activeSession && (
        <div className="rounded-xl border border-[#EDE3D4] bg-white p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#493722]">{activeSession.name} — {activeSession.warehouseName}</h3>
              <p className="text-[11px] text-[#887A68]">Counter: {activeSession.counterName} · {activeSession.blindCount ? 'Blind Mode On' : 'System Qty Visible'}</p>
            </div>
            {canApprove && activeSession.status !== 'Approved' && (
              <button type="button" onClick={() => onApproveSession(activeSession.id)} className="inline-flex items-center gap-1 rounded-lg bg-[#829779] px-3 py-1.5 text-xs font-semibold text-white">
                <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Reconcile
              </button>
            )}
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
              <tr><th className="px-3 py-2">SKU</th><th className="px-3 py-2">Product</th><th className="px-3 py-2 text-right">System</th><th className="px-3 py-2 text-right">Counted</th><th className="px-3 py-2 text-right">Variance</th></tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]">
              {activeSession.items.map((item) => {
                const variance = item.countedQty === null ? null : item.countedQty - item.systemQty;
                return (
                  <tr key={item.sku}>
                    <td className="px-3 py-2 font-mono text-[#887A68]">{item.sku}</td>
                    <td className="px-3 py-2 font-medium text-[#493722]">{item.productName}</td>
                    <td className="px-3 py-2 text-right text-[#887A68]">{activeSession.blindCount && activeSession.status !== 'Approved' ? 'Hidden' : item.systemQty}</td>
                    <td className="px-3 py-2 text-right">
                      <input
                        type="number"
                        min={0}
                        disabled={activeSession.status === 'Approved'}
                        value={item.countedQty ?? ''}
                        onChange={(e) => onUpdateCount(activeSession.id, item.sku, Number(e.target.value))}
                        className="w-20 rounded border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-1 text-right text-xs text-[#493722]"
                      />
                    </td>
                    <td className={`px-3 py-2 text-right font-semibold ${variance === null ? 'text-[#887A68]' : variance === 0 ? 'text-[#829779]' : 'text-rose-600'}`}>
                      {variance === null ? '—' : variance > 0 ? `+${variance}` : variance}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function InventoryLowStockView({
  balances,
  products,
  canEdit,
  onCreatePoRequest,
}: {
  balances: InvStockBalance[];
  products: InvProduct[];
  canEdit: boolean;
  onCreatePoRequest: (sku: string, productName: string, qty: number) => void;
}) {
  const lowItems = useMemo(() => {
    const prodMap = new Map(products.map((p) => [p.sku, p]));
    return balances
      .map((b) => {
        const prod = prodMap.get(b.sku);
        const avail = computeAvailableStock(b);
        const reorder = prod?.reorderLevel ?? 20;
        const maxStock = prod?.maxStock ?? 100;
        return { balance: b, avail, reorder, suggestedQty: Math.max(10, maxStock - avail) };
      })
      .filter((x) => x.avail <= x.reorder);
  }, [balances, products]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Low Stock &amp; Reorder Suggestions</h1>
        <p className="text-xs text-[#887A68]">Automated replenishment alerts when available stock drops below reorder thresholds.</p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-3 py-2.5">Product</th><th className="px-3 py-2.5">Warehouse</th><th className="px-3 py-2.5 text-right">Available</th><th className="px-3 py-2.5 text-right">Reorder Level</th><th className="px-3 py-2.5 text-right">Suggested PO</th><th className="px-3 py-2.5 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {lowItems.map(({ balance, avail, reorder, suggestedQty }) => (
              <tr key={balance.id}>
                <td className="px-3 py-2.5 font-medium text-[#493722]"><AlertTriangle className="mr-1.5 inline h-3.5 w-3.5 text-amber-600" />{balance.productName} ({balance.sku})</td>
                <td className="px-3 py-2.5 text-[#887A68]">{balance.warehouseName}</td>
                <td className="px-3 py-2.5 text-right font-bold text-rose-600">{avail}</td>
                <td className="px-3 py-2.5 text-right text-[#887A68]">{reorder}</td>
                <td className="px-3 py-2.5 text-right font-semibold text-[#493722]">{suggestedQty} units</td>
                <td className="px-3 py-2.5 text-right">
                  {canEdit && (
                    <button type="button" onClick={() => onCreatePoRequest(balance.sku, balance.productName, suggestedQty)} className="rounded-lg bg-[#C99A45] px-3 py-1 text-[11px] font-semibold text-white">Create PO Request</button>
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

export function InventoryDamagedExpiredView({
  records,
  balances,
  canEdit,
  onRecordIssue,
}: {
  records: InvDamagedExpiredRecord[];
  balances: InvStockBalance[];
  canEdit: boolean;
  onRecordIssue: (rec: Omit<InvDamagedExpiredRecord, 'id' | 'date'>) => void;
}) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Damaged &amp; Expired Stock Quarantine</h1>
          <p className="text-xs text-[#887A68]">Exclude damaged/expired inventory from sellable stock and track disposal or supplier returns.</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => setShowModal(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105">
            <ShieldAlert className="h-3.5 w-3.5" /> Log Quarantine
          </button>
        )}
      </div>
      <LogQuarantineModal open={showModal} balances={balances} onClose={() => setShowModal(false)} onSubmit={onRecordIssue} />
      <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-3 py-2.5">Type</th><th className="px-3 py-2.5">Product</th><th className="px-3 py-2.5">Warehouse</th><th className="px-3 py-2.5 text-right">Qty</th><th className="px-3 py-2.5">Reason</th><th className="px-3 py-2.5">Resolution</th><th className="px-3 py-2.5">Date</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {records.map((r) => (
              <tr key={r.id}>
                <td className="px-3 py-2.5"><span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${r.type === 'Damaged' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700'}`}><Layers className="mr-1 inline h-3 w-3" />{r.type}</span></td>
                <td className="px-3 py-2.5 font-medium text-[#493722]">{r.productName} ({r.sku})</td>
                <td className="px-3 py-2.5 text-[#887A68]">{r.warehouseName}</td>
                <td className="px-3 py-2.5 text-right font-semibold text-[#493722]">{r.qty}</td>
                <td className="px-3 py-2.5 text-[#887A68]">{r.reason}</td>
                <td className="px-3 py-2.5 text-[#493722]">{r.resolution}</td>
                <td className="px-3 py-2.5 text-[#887A68]">{r.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
