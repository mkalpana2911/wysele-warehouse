'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  CheckCircle2,
  Download,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import type {
  InvAdjustmentRecord,
  InvInwardRecord,
  InvOutwardRecord,
  InvProduct,
  InvStockBalance,
  InvTransferRecord,
} from '../../types/inventoryModule';
import { computeAvailableStock, exportInventoryCsv } from '../../services/inventoryModuleService';
import {
  InwardGrnModal,
  OutwardDispatchModal,
  StockAdjustmentModal,
  StockTransferModal,
} from './InventoryStockOpModals';

const WAREHOUSES = [
  { id: 'wh-hyd-01', name: 'Hyderabad Central' },
  { id: 'wh-blr-02', name: 'Bangalore Hub' },
  { id: 'wh-che-03', name: 'Chennai Depot' },
];

export function InventoryStockOverviewView({
  balances,
  products,
  globalSearch,
  onQuickNavigate,
}: {
  balances: InvStockBalance[];
  products: InvProduct[];
  globalSearch: string;
  onQuickNavigate: (nav: 'stock-inward' | 'stock-outward' | 'stock-transfers' | 'stock-adjustments') => void;
}) {
  const [whFilter, setWhFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const productMap = useMemo(() => new Map(products.map((p) => [p.sku, p])), [products]);

  const rows = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return balances.filter((b) => {
      if (whFilter !== 'All' && b.warehouseName !== whFilter) return false;
      const avail = computeAvailableStock(b);
      const prod = productMap.get(b.sku);
      const reorder = prod?.reorderLevel ?? 20;
      const status = avail === 0 ? 'Out of Stock' : avail <= reorder ? 'Low Stock' : 'Healthy';
      if (statusFilter !== 'All' && status !== statusFilter) return false;
      if (!q) return true;
      return b.productName.toLowerCase().includes(q) || b.sku.toLowerCase().includes(q) || b.locationCode.toLowerCase().includes(q);
    });
  }, [balances, whFilter, statusFilter, search, globalSearch, productMap]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Stock Overview</h1>
          <p className="text-xs text-[#887A68]">
            Formula enforced: Available Stock = On-Hand Stock − Reserved Stock (excluding damaged &amp; expired).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onQuickNavigate('stock-inward')}
            className="rounded-lg border border-[#EDE3D4] bg-white px-3 py-1.5 text-xs font-semibold text-[#493722] hover:bg-[#FAF3E6]"
          >
            + Inward
          </button>
          <button
            type="button"
            onClick={() => onQuickNavigate('stock-outward')}
            className="rounded-lg border border-[#EDE3D4] bg-white px-3 py-1.5 text-xs font-semibold text-[#493722] hover:bg-[#FAF3E6]"
          >
            + Outward
          </button>
          <button
            type="button"
            onClick={() =>
              exportInventoryCsv(
                'stock-overview.csv',
                ['Product', 'SKU', 'Category', 'Warehouse', 'Location', 'OnHand', 'Reserved', 'Available', 'Damaged', 'Expired'],
                rows.map((r) => [
                  r.productName,
                  r.sku,
                  r.category,
                  r.warehouseName,
                  r.locationCode,
                  r.onHand,
                  r.reserved,
                  computeAvailableStock(r),
                  r.damaged,
                  r.expired,
                ])
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B48534]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5 rounded-xl border border-[#EDE3D4] bg-white p-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product, SKU, bin..."
          className="flex-1 min-w-[200px] rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs text-[#493722] focus:border-[#C99A45] focus:outline-none"
        />
        <select
          value={whFilter}
          onChange={(e) => setWhFilter(e.target.value)}
          className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs text-[#493722]"
        >
          <option value="All">All Warehouses</option>
          {WAREHOUSES.map((w) => (
            <option key={w.id} value={w.name}>
              {w.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs text-[#493722]"
        >
          <option value="All">All Status</option>
          <option value="Healthy">Healthy</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr>
              <th className="px-3 py-2.5">Product</th>
              <th className="px-3 py-2.5">SKU</th>
              <th className="px-3 py-2.5">Category</th>
              <th className="px-3 py-2.5">Warehouse</th>
              <th className="px-3 py-2.5 text-right">On-Hand</th>
              <th className="px-3 py-2.5 text-right">Reserved</th>
              <th className="px-3 py-2.5 text-right">Available</th>
              <th className="px-3 py-2.5 text-right">Damaged</th>
              <th className="px-3 py-2.5 text-right">Expired</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {rows.map((r) => {
              const avail = computeAvailableStock(r);
              const reorder = productMap.get(r.sku)?.reorderLevel ?? 20;
              const status = avail === 0 ? 'Out of Stock' : avail <= reorder ? 'Low Stock' : 'Healthy';
              return (
                <tr key={r.id} className="hover:bg-[#FBF6ED]/60">
                  <td className="px-3 py-2.5 font-medium text-[#493722]">{r.productName}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-[#887A68]">{r.sku}</td>
                  <td className="px-3 py-2.5 text-[#887A68]">{r.category}</td>
                  <td className="px-3 py-2.5 text-[#493722]">{r.warehouseName}</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-[#493722]">{r.onHand}</td>
                  <td className="px-3 py-2.5 text-right text-[#887A68]">{r.reserved}</td>
                  <td className="px-3 py-2.5 text-right font-bold text-[#829779]">{avail}</td>
                  <td className="px-3 py-2.5 text-right text-amber-700">{r.damaged}</td>
                  <td className="px-3 py-2.5 text-right text-rose-700">{r.expired}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        status === 'Healthy'
                          ? 'bg-[#829779]/15 text-[#5C6F54]'
                          : status === 'Low Stock'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {status}
                    </span>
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

export function InventoryInwardView({
  records,
  products,
  canEdit,
  onReceiveInward,
}: {
  records: InvInwardRecord[];
  products: InvProduct[];
  canEdit: boolean;
  onReceiveInward: (rec: Omit<InvInwardRecord, 'id' | 'grnNumber' | 'date'>) => void;
}) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Stock Inward &amp; GRN Receiving</h1>
          <p className="text-xs text-[#887A68]">Receive purchase orders, inspect QC condition, and generate GRNs.</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => setShowModal(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105">
            <ArrowDownToLine className="h-3.5 w-3.5" /> Receive Stock / GRN
          </button>
        )}
      </div>

      <InwardGrnModal open={showModal} products={products} onClose={() => setShowModal(false)} onSubmit={onReceiveInward} />

      <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr>
              <th className="px-3 py-2.5">GRN</th><th className="px-3 py-2.5">PO</th><th className="px-3 py-2.5">Product</th>
              <th className="px-3 py-2.5">Warehouse</th><th className="px-3 py-2.5 text-right">Received</th>
              <th className="px-3 py-2.5 text-right">Damaged</th><th className="px-3 py-2.5">QC</th><th className="px-3 py-2.5">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {records.map((r) => (
              <tr key={r.id}>
                <td className="px-3 py-2.5 font-mono font-semibold text-[#493722]">{r.grnNumber}</td>
                <td className="px-3 py-2.5 text-[#887A68]">{r.poNumber}</td>
                <td className="px-3 py-2.5 text-[#493722]">{r.productName} <span className="text-[#887A68]">({r.sku})</span></td>
                <td className="px-3 py-2.5 text-[#887A68]">{r.warehouseName}</td>
                <td className="px-3 py-2.5 text-right font-semibold text-[#829779]">+{r.qtyReceived}</td>
                <td className="px-3 py-2.5 text-right text-amber-700">{r.damagedQty}</td>
                <td className="px-3 py-2.5"><span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">{r.qcStatus}</span></td>
                <td className="px-3 py-2.5 text-[#887A68]">{r.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InventoryOutwardView({
  records,
  balances,
  canEdit,
  onDispatchOutward,
}: {
  records: InvOutwardRecord[];
  balances: InvStockBalance[];
  canEdit: boolean;
  onDispatchOutward: (rec: Omit<InvOutwardRecord, 'id' | 'docNumber' | 'date'>) => string | null;
}) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Stock Outward &amp; Dispatch</h1>
          <p className="text-xs text-[#887A68]">Validates available stock before deducting balances and logging outward docs.</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => setShowModal(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105">
            <ArrowUpFromLine className="h-3.5 w-3.5" /> Create Outward Dispatch
          </button>
        )}
      </div>
      <OutwardDispatchModal open={showModal} balances={balances} onClose={() => setShowModal(false)} onSubmit={onDispatchOutward} />
      <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-3 py-2.5">Doc #</th><th className="px-3 py-2.5">Order Ref</th><th className="px-3 py-2.5">Product</th><th className="px-3 py-2.5">Warehouse</th><th className="px-3 py-2.5 text-right">Qty</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5">Date</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {records.map((r) => (
              <tr key={r.id}>
                <td className="px-3 py-2.5 font-mono font-semibold text-[#493722]">{r.docNumber}</td>
                <td className="px-3 py-2.5 text-[#887A68]">{r.orderRef}</td>
                <td className="px-3 py-2.5 text-[#493722]">{r.productName}</td>
                <td className="px-3 py-2.5 text-[#887A68]">{r.warehouseName}</td>
                <td className="px-3 py-2.5 text-right font-semibold text-rose-700">-{r.qty}</td>
                <td className="px-3 py-2.5"><span className="rounded-full bg-[#829779]/15 px-2 py-0.5 text-[10px] font-semibold text-[#5C6F54]">{r.status}</span></td>
                <td className="px-3 py-2.5 text-[#887A68]">{r.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InventoryTransfersView({
  transfers,
  balances,
  canEdit,
  canApprove,
  onCreateTransfer,
  onAdvanceTransfer,
}: {
  transfers: InvTransferRecord[];
  balances: InvStockBalance[];
  canEdit: boolean;
  canApprove: boolean;
  onCreateTransfer: (sourceWhId: string, destWhId: string, sku: string, qty: number) => string | null;
  onAdvanceTransfer: (id: string, nextStatus: 'In Transit' | 'Completed') => void;
}) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Inter-Warehouse Stock Transfers</h1>
          <p className="text-xs text-[#887A68]">Pending Approval → In Transit → Completed without duplicating stock.</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => setShowModal(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105">
            <ArrowLeftRight className="h-3.5 w-3.5" /> Request Transfer
          </button>
        )}
      </div>
      <StockTransferModal open={showModal} balances={balances} onClose={() => setShowModal(false)} onSubmit={onCreateTransfer} />
      <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-3 py-2.5">Transfer ID</th><th className="px-3 py-2.5">Route</th><th className="px-3 py-2.5">Product</th><th className="px-3 py-2.5 text-right">Qty</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5 text-right">Workflow</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {transfers.map((t) => (
              <tr key={t.id}>
                <td className="px-3 py-2.5 font-mono font-semibold text-[#493722]">{t.id}</td>
                <td className="px-3 py-2.5 text-[#493722]">{t.sourceWarehouseName} → {t.destWarehouseName}</td>
                <td className="px-3 py-2.5 text-[#887A68]">{t.productName} ({t.sku})</td>
                <td className="px-3 py-2.5 text-right font-semibold text-[#493722]">{t.qty}</td>
                <td className="px-3 py-2.5"><span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">{t.status}</span></td>
                <td className="px-3 py-2.5 text-right">
                  {canApprove && t.status === 'Pending Approval' && (
                    <button type="button" onClick={() => onAdvanceTransfer(t.id, 'In Transit')} className="rounded bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white">Approve &amp; Dispatch</button>
                  )}
                  {canEdit && t.status === 'In Transit' && (
                    <button type="button" onClick={() => onAdvanceTransfer(t.id, 'Completed')} className="rounded bg-[#829779] px-2.5 py-1 text-[11px] font-semibold text-white">Confirm Receipt</button>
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

export function InventoryAdjustmentsView({
  adjustments,
  balances,
  canRequest,
  canApprove,
  onRequestAdjustment,
  onDecideAdjustment,
}: {
  adjustments: InvAdjustmentRecord[];
  balances: InvStockBalance[];
  canRequest: boolean;
  canApprove: boolean;
  onRequestAdjustment: (balanceId: string, type: 'Increase' | 'Decrease', qty: number, reason: InvAdjustmentRecord['reason']) => void;
  onDecideAdjustment: (id: string, decision: 'Approved' | 'Rejected') => void;
}) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Stock Adjustments</h1>
          <p className="text-xs text-[#887A68]">Controlled increase/decrease requests requiring manager approval before updating balances.</p>
        </div>
        {canRequest && (
          <button type="button" onClick={() => setShowModal(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Request Adjustment
          </button>
        )}
      </div>
      <StockAdjustmentModal open={showModal} balances={balances} onClose={() => setShowModal(false)} onSubmit={onRequestAdjustment} />
      <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-3 py-2.5">ID</th><th className="px-3 py-2.5">Product</th><th className="px-3 py-2.5">Warehouse</th><th className="px-3 py-2.5">Delta</th><th className="px-3 py-2.5">Reason</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5 text-right">Approval</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {adjustments.map((a) => (
              <tr key={a.id}>
                <td className="px-3 py-2.5 font-mono font-semibold text-[#493722]">{a.id}</td>
                <td className="px-3 py-2.5 text-[#493722]">{a.productName}</td>
                <td className="px-3 py-2.5 text-[#887A68]">{a.warehouseName}</td>
                <td className="px-3 py-2.5 font-semibold text-[#493722]">{a.type === 'Increase' ? `+${a.qty}` : `-${a.qty}`} ({a.beforeQty} → {a.afterQty})</td>
                <td className="px-3 py-2.5 text-[#887A68]">{a.reason}</td>
                <td className="px-3 py-2.5"><span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">{a.status}</span></td>
                <td className="px-3 py-2.5 text-right">
                  {canApprove && a.status === 'Pending Approval' && (
                    <div className="inline-flex gap-1.5">
                      <button type="button" onClick={() => onDecideAdjustment(a.id, 'Approved')} className="inline-flex items-center gap-1 rounded bg-[#829779] px-2 py-1 text-[11px] font-semibold text-white"><CheckCircle2 className="h-3 w-3" /> Approve</button>
                      <button type="button" onClick={() => onDecideAdjustment(a.id, 'Rejected')} className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white"><XCircle className="h-3 w-3" /> Reject</button>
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
