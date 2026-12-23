'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Boxes,
  CheckCircle2,
  Flag,
  Search,
  X,
} from 'lucide-react';
import type {
  InventoryAuditItem,
  InventoryAuditStatus,
  StockMovementAuditRecord,
} from '../../types/auditor';

interface InventoryAuditViewProps {
  items: InventoryAuditItem[];
  globalSearch: string;
  onSubmitCount: (
    itemId: string,
    physicalQty: number,
    status: InventoryAuditStatus,
    reason?: string,
    evidenceName?: string
  ) => void;
}

export function AuditorInventoryAuditView({
  items,
  globalSearch,
  onSubmitCount,
}: InventoryAuditViewProps) {
  const [search, setSearch] = useState('');
  const [whFilter, setWhFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeItem, setActiveItem] = useState<InventoryAuditItem | null>(null);
  const [countInput, setCountInput] = useState('');
  const [damagedFlag, setDamagedFlag] = useState(false);
  const [reason, setReason] = useState('');
  const [evidence, setEvidence] = useState('');

  const q = (search || globalSearch).trim().toLowerCase();
  const warehouses = Array.from(new Set(items.map((i) => i.warehouseName)));

  const filtered = useMemo(
    () =>
      items.filter((i) => {
        if (whFilter !== 'All' && i.warehouseName !== whFilter) return false;
        if (statusFilter !== 'All' && i.status !== statusFilter) return false;
        if (!q) return true;
        return (
          i.productName.toLowerCase().includes(q) ||
          i.sku.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
        );
      }),
    [items, whFilter, statusFilter, q]
  );

  const handleSaveCount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    const num = Number(countInput);
    if (!Number.isFinite(num) || num < 0) return;
    const diff = num - activeItem.systemQty;
    const nextStatus: InventoryAuditStatus = damagedFlag
      ? 'Damaged'
      : diff === 0
        ? 'Matched'
        : diff < 0
          ? 'Shortage'
          : 'Excess';
    onSubmitCount(
      activeItem.id,
      num,
      nextStatus,
      reason.trim() || undefined,
      evidence.trim() || undefined
    );
    setActiveItem(null);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#E5C98E] bg-[#FBF0D9]/60 px-4 py-2.5 text-xs text-[#493722]">
        <strong>Audit Integrity Rule:</strong> Physical count entries create
        isolated audit verification records and never directly modify
        operational stock balances.
      </div>

      <section className="rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D4] px-5 py-4">
          <div className="flex items-center gap-2">
            <Boxes className="h-4 w-4 text-[#C99A45]" />
            <h2 className="text-sm font-bold text-[#493722]">
              Physical Inventory Verification ({filtered.length} SKUs)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-48">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#887A68]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU or name..."
                className="h-8 w-full rounded-lg border border-[#EDE3D4] pl-8 pr-2 text-xs"
              />
            </div>
            <select
              value={whFilter}
              onChange={(e) => setWhFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#EDE3D4] px-2 text-xs"
            >
              <option value="All">All Warehouses</option>
              {warehouses.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#EDE3D4] px-2 text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Matched">Matched</option>
              <option value="Shortage">Shortage</option>
              <option value="Excess">Excess</option>
              <option value="Damaged">Damaged</option>
              <option value="Pending Verification">Pending Verification</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#887A68]">
              <tr>
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">System Qty</th>
                <th className="px-4 py-3">Physical Qty</th>
                <th className="px-4 py-3">Difference</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]/70">
              {filtered.map((item) => {
                const diff =
                  item.physicalQty !== null
                    ? item.physicalQty - item.systemQty
                    : null;
                return (
                  <tr key={item.id} className="hover:bg-[#FBF6ED]/40">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#493722]">
                        {item.productName}
                      </p>
                      <p className="text-[10px] text-[#887A68]">
                        {item.warehouseName} &middot; {item.location}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono">{item.sku}</td>
                    <td className="px-4 py-3">{item.category}</td>
                    <td className="px-4 py-3 tabular-nums font-semibold">
                      {item.systemQty}
                    </td>
                    <td className="px-4 py-3 tabular-nums font-semibold">
                      {item.physicalQty ?? '—'}
                    </td>
                    <td className="px-4 py-3 tabular-nums font-bold">
                      {diff === null ? (
                        '—'
                      ) : diff === 0 ? (
                        <span className="text-[#5D7A54]">0</span>
                      ) : diff > 0 ? (
                        <span className="text-amber-700">+{diff}</span>
                      ) : (
                        <span className="text-rose-600">{diff}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.status === 'Matched'
                            ? 'bg-[#E7F0E4] text-[#5D7A54]'
                            : item.status === 'Pending Verification'
                              ? 'bg-[#EFE2CC] text-[#493722]'
                              : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveItem(item);
                          setCountInput(
                            item.physicalQty !== null
                              ? String(item.physicalQty)
                              : String(item.systemQty)
                          );
                          setDamagedFlag(item.status === 'Damaged');
                          setReason(item.reason ?? '');
                          setEvidence(item.evidenceName ?? '');
                        }}
                        className="rounded-lg bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#B38635] cursor-pointer"
                      >
                        Record Count
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {activeItem && (
        <div
          onClick={() => setActiveItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <form
            onSubmit={handleSaveCount}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs"
          >
            <h3 className="text-base font-bold text-[#493722]">
              Verify Physical Count — {activeItem.sku}
            </h3>
            <p className="text-[#887A68]">
              System On-Hand Quantity: <strong>{activeItem.systemQty}</strong>
            </p>
            <div>
              <label className="block font-semibold mb-1">
                Physical Quantity Counted *
              </label>
              <input
                type="number"
                min={0}
                required
                value={countInput}
                onChange={(e) => setCountInput(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
              />
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={damagedFlag}
                onChange={(e) => setDamagedFlag(e.target.checked)}
                className="h-4 w-4 accent-[#C99A45]"
              />
              <span>Mark as Damaged / Quarantine Finding</span>
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Discrepancy reason / remarks"
              className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
            />
            <input
              type="text"
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              placeholder="Photo / evidence filename (e.g. bin-photo.jpg)"
              className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="rounded-lg border border-[#EDE3D4] px-3.5 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#C99A45] px-3.5 py-2 font-semibold text-white cursor-pointer"
              >
                Submit Audit Count
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

interface MovementAuditViewProps {
  movements: StockMovementAuditRecord[];
  globalSearch: string;
  onUpdateStatus: (
    id: string,
    status: StockMovementAuditRecord['status'],
    remark?: string
  ) => void;
}

export function AuditorMovementAuditView({
  movements,
  globalSearch,
  onUpdateStatus,
}: MovementAuditViewProps) {
  const [typeFilter, setTypeFilter] = useState('All');
  const [selected, setSelected] = useState<StockMovementAuditRecord | null>(
    null
  );

  const q = globalSearch.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      movements.filter((m) => {
        if (typeFilter !== 'All' && m.movementType !== typeFilter) return false;
        if (!q) return true;
        return (
          m.id.toLowerCase().includes(q) ||
          m.sku.toLowerCase().includes(q) ||
          m.performedBy.toLowerCase().includes(q)
        );
      }),
    [movements, typeFilter, q]
  );

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D4] px-5 py-4">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-[#C99A45]" />
            <h2 className="text-sm font-bold text-[#493722]">
              Stock Movement Verification ({filtered.length})
            </h2>
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-8 rounded-lg border border-[#EDE3D4] px-2.5 text-xs"
          >
            <option value="All">All Movement Types</option>
            <option value="Stock In">Stock In</option>
            <option value="Stock Out">Stock Out</option>
            <option value="Transfer">Transfer</option>
            <option value="Manual Adjustment">Manual Adjustment</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#887A68]">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Product / SKU</th>
                <th className="px-4 py-3">Movement Type</th>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Performed By</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]/70">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-[#FBF6ED]/40">
                  <td className="px-4 py-3 font-mono font-semibold">{m.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#493722]">{m.productName}</p>
                    <p className="font-mono text-[10px] text-[#887A68]">{m.sku}</p>
                  </td>
                  <td className="px-4 py-3">{m.movementType}</td>
                  <td className="px-4 py-3">{m.warehouseName}</td>
                  <td className="px-4 py-3 tabular-nums font-bold">
                    {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                  </td>
                  <td className="px-4 py-3">{m.performedBy}</td>
                  <td className="px-4 py-3 text-[#887A68] tabular-nums">{m.date}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        m.status === 'Verified'
                          ? 'bg-[#E7F0E4] text-[#5D7A54]'
                          : m.status === 'Flagged'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(m)}
                      className="rounded-lg border border-[#EDE3D4] px-2.5 py-1 text-[11px] font-semibold text-[#493722] cursor-pointer"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs"
          >
            <div className="flex items-start justify-between">
              <h3 className="text-base font-bold text-[#493722]">
                Transaction Audit — {selected.id}
              </h3>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-4 w-4 text-[#887A68]" />
              </button>
            </div>
            <div className="rounded-xl bg-[#FBF6ED] p-3.5 space-y-1">
              <p><strong>Product:</strong> {selected.productName} ({selected.sku})</p>
              <p><strong>Balances:</strong> {selected.prevBalance} &rarr; {selected.newBalance}</p>
              <p><strong>Performed By:</strong> {selected.performedBy}</p>
              <p><strong>Approved By:</strong> {selected.approvedBy}</p>
              <p><strong>Reference Doc:</strong> {selected.referenceDoc}</p>
              {selected.auditRemark && (
                <p className="text-rose-700"><strong>Remark:</strong> {selected.auditRemark}</p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onUpdateStatus(selected.id, 'Flagged', 'Flagged for missing sign-off');
                  setSelected(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" /> Flag
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateStatus(selected.id, 'Verified');
                  setSelected(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#829779] px-3 py-1.5 font-semibold text-white cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Mark Verified
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
