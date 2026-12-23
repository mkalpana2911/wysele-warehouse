'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Download,
  Lock,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  TenantAuditRecord,
  TenantInventoryItem,
} from '../../types/saas';
import { exportErpCsv } from '../../services/erpModulesService';

export function OwnerInventoryOverviewView({
  inventory,
  globalSearch,
  onRequestAdjustment,
}: {
  inventory: TenantInventoryItem[];
  globalSearch: string;
  onRequestAdjustment: (itemId: string, delta: number, reason: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'All' | 'Low' | 'Out'>('All');
  const [targetItem, setTargetItem] = useState<TenantInventoryItem | null>(null);
  const [delta, setDelta] = useState('5');
  const [reason, setReason] = useState('');

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return inventory.filter((i) => {
      const avail = Math.max(0, i.onHand - i.reserved);
      if (stockFilter === 'Out' && avail > 0) return false;
      if (stockFilter === 'Low' && (avail === 0 || avail > i.reorderLevel)) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.sku.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
      );
    });
  }, [inventory, search, globalSearch, stockFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#493722]">Inventory Overview</h1>
          <p className="text-sm text-[#6B5D4D]">
            Consolidated stock visibility across warehouses. Adjustments flow through the stock ledger.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            exportErpCsv(
              'owner-inventory-overview.csv',
              ['SKU', 'Product', 'Category', 'Location', 'OnHand', 'Reserved', 'Available', 'Valuation'],
              filtered.map((i) => [
                i.sku,
                i.name,
                i.category,
                i.location,
                i.onHand,
                i.reserved,
                Math.max(0, i.onHand - i.reserved),
                i.onHand * i.unitPrice,
              ])
            )
          }
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white"
        >
          <Download className="h-3.5 w-3.5" /> Export Inventory
        </button>
      </div>

      <div className="flex flex-wrap gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product, SKU, or category..."
          className="min-w-[200px] flex-1 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs"
        />
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as 'All' | 'Low' | 'Out')}
          className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs"
        >
          <option value="All">All Stock Levels</option>
          <option value="Low">Low Stock Only</option>
          <option value="Out">Out of Stock Only</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr>
              <th className="px-4 py-3">Product &amp; SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3 text-right">On-Hand</th>
              <th className="px-4 py-3 text-right">Reserved</th>
              <th className="px-4 py-3 text-right">Available</th>
              <th className="px-4 py-3 text-right">Valuation</th>
              <th className="px-4 py-3 text-right">Ledger Adj.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((i) => {
              const avail = Math.max(0, i.onHand - i.reserved);
              return (
                <tr key={i.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#493722]">{i.name}</p>
                    <p className="font-mono text-[10px] text-[#6B5D4D]">{i.sku}</p>
                  </td>
                  <td className="px-4 py-3 text-[#6B5D4D]">{i.category}</td>
                  <td className="px-4 py-3">{i.location}</td>
                  <td className="px-4 py-3 text-right font-semibold">{i.onHand}</td>
                  <td className="px-4 py-3 text-right text-[#6B5D4D]">{i.reserved}</td>
                  <td
                    className={`px-4 py-3 text-right font-bold ${
                      avail === 0
                        ? 'text-rose-600'
                        : avail <= i.reorderLevel
                          ? 'text-amber-700'
                          : 'text-[#829779]'
                    }`}
                  >
                    {avail}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    ₹{(i.onHand * i.unitPrice).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setTargetItem(i)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5 py-1 text-[11px] font-semibold text-[#493722] hover:bg-[#EFE2CC]"
                    >
                      <SlidersHorizontal className="h-3 w-3 text-[#C99A45]" /> Adjust
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {targetItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const num = Number(delta);
              if (!Number.isFinite(num) || num === 0 || !reason.trim()) return;
              onRequestAdjustment(targetItem.id, num, reason.trim());
              setTargetItem(null);
              setReason('');
            }}
            className="w-full max-w-md space-y-3 rounded-2xl border border-[#EDE3D4] bg-white p-5 text-xs shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#493722]">
                Authorized Ledger Adjustment — {targetItem.sku}
              </h3>
              <button type="button" onClick={() => setTargetItem(null)}>
                <X className="h-4 w-4 text-[#6B5D4D]" />
              </button>
            </div>
            <label className="block font-semibold text-[#493722]">
              Quantity Delta (+ or −)
              <input
                type="number"
                value={delta}
                onChange={(e) => setDelta(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2"
                required
              />
            </label>
            <label className="block font-semibold text-[#493722]">
              Mandatory Audit Reason *
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Approved cycle count reconciliation"
                className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2"
                required
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTargetItem(null)}
                className="rounded-xl border border-[#EDE3D4] px-4 py-2 font-semibold text-[#6B5D4D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#C99A45] px-4 py-2 font-semibold text-white"
              >
                Post Ledger Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function OwnerActivityLogsView({
  audits,
  globalSearch,
}: {
  audits: TenantAuditRecord[];
  globalSearch: string;
}) {
  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return audits.filter(
      (a) =>
        !q ||
        a.action.toLowerCase().includes(q) ||
        a.actorName.toLowerCase().includes(q) ||
        a.module.toLowerCase().includes(q)
    );
  }, [audits, globalSearch]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#493722]">
            Business Activity Logs
          </h1>
          <p className="text-sm text-[#6B5D4D]">
            Immutable tenant-scoped record of warehouse, employee, stock, and approval events.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFE2CC] px-3 py-1.5 text-xs font-semibold text-[#493722]">
          <Lock className="h-3.5 w-3.5" /> Read-Only
        </span>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Module</th>
              <th className="px-4 py-3">Action &amp; Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-2.5 text-[#6B5D4D]">{a.timestamp}</td>
                <td className="px-4 py-2.5 font-semibold text-[#493722]">
                  {a.actorName}{' '}
                  <span className="text-[10px] font-normal text-[#6B5D4D]">
                    ({a.actorRole})
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold">
                    <Activity className="h-2.5 w-2.5 text-[#C99A45]" />
                    {a.module}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <strong>{a.action}:</strong> {a.details}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
