'use client';

import React, { useState } from 'react';
import {
  ArrowRightLeft,
  Boxes,
  Lock,
  MapPin,
  Search,
} from 'lucide-react';
import { InteractiveCard } from '../landing/SubpageMotion';
import type { OperatorBinLocation } from '../../types/operator';
import type { TenantInventoryItem } from '../../types/saas';

export function OperatorInventoryView({
  inventory,
}: {
  inventory: TenantInventoryItem[];
}) {
  const [query, setQuery] = useState('');
  const filtered = inventory.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      (item.barcode ?? '').toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B1E12]">
            Warehouse Inventory Lookup
          </h1>
          <p className="text-xs text-[#7A634A]">
            Read-only lookup by product name, SKU, or barcode. Master edits require Inventory Manager access.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF3E6] px-3 py-1 text-[11px] font-semibold text-[#8A611E] ring-1 ring-[#E5C98E]">
            <Lock className="h-3 w-3" /> Read-Only Access
          </span>
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A8A76]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, SKU or barcode..."
              className="w-full rounded-xl border border-[#EDE3D4] bg-white py-2 pl-8 pr-3 text-xs outline-none focus:border-[#C99A45]"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#7A634A]">
            <tr>
              <th className="px-4 py-3">SKU / Barcode</th>
              <th className="px-4 py-3">Product &amp; Description</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Batch &amp; Expiry</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3 text-right">Available</th>
              <th className="px-4 py-3 text-right">Reserved</th>
              <th className="px-4 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EDE2]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[#7A634A]">
                  <Boxes className="mx-auto mb-2 h-7 w-7 text-[#C99A45]/60" />
                  No matching inventory items found.
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const available = Math.max(0, item.onHand - item.reserved);
                return (
                  <tr key={item.id} className="hover:bg-[#FBF6ED]/60">
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold text-[#8A611E]">{item.sku}</p>
                      <p className="font-mono text-[10px] text-[#7A634A]">
                        {item.barcode ?? '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#2B1E12]">{item.name}</p>
                      <p className="max-w-xs truncate text-[11px] text-[#7A634A]">
                        {item.description ?? 'Standard SKU'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#6B5D4D]">{item.category}</td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-[11px] text-[#493722]">
                        {item.batchNumber ?? 'BATCH-01'}
                      </p>
                      <p className="text-[10px] text-[#7A634A]">
                        Exp: {item.expiryDate ?? 'N/A'}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#493722]">
                      {item.rackCode ? `${item.rackCode} / ${item.binCode}` : item.location}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-700 tabular-nums">
                      {available}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-amber-700 tabular-nums">
                      {item.reserved}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#2B1E12] tabular-nums">
                      {item.onHand}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function OperatorBinsView({
  bins,
  isMutating,
  onMoveBinStock,
}: {
  bins: OperatorBinLocation[];
  isMutating: boolean;
  onMoveBinStock: (payload: {
    sourceBinCode: string;
    targetBinCode: string;
    sku: string;
    qty: number;
  }) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [selectedBinId, setSelectedBinId] = useState<string | null>(null);
  const [sourceBinCode, setSourceBinCode] = useState(bins[0]?.binCode ?? '');
  const [targetBinCode, setTargetBinCode] = useState(bins[1]?.binCode ?? '');
  const [sku, setSku] = useState(bins[0]?.items[0]?.sku ?? '');
  const [qty, setQty] = useState(5);

  const filtered = bins.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.binCode.toLowerCase().includes(q) ||
      b.rackCode.toLowerCase().includes(q) ||
      b.zone.toLowerCase().includes(q) ||
      b.items.some((it) => it.sku.toLowerCase().includes(q) || it.productName.toLowerCase().includes(q))
    );
  });

  const handleMove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceBinCode || !targetBinCode || !sku || qty <= 0) return;
    await onMoveBinStock({ sourceBinCode, targetBinCode, sku, qty });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B1E12]">
            Bin &amp; Rack Management
          </h1>
          <p className="text-xs text-[#7A634A]">
            Inspect rack capacity, stored SKUs, and record product movements between bins.
          </p>
        </div>
        <div className="relative w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A8A76]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rack, bin, zone or SKU..."
            className="w-full rounded-xl border border-[#EDE3D4] bg-white py-2 pl-8 pr-3 text-xs outline-none focus:border-[#C99A45]"
          />
        </div>
      </div>

      {/* Move Stock Form */}
      <form
        onSubmit={handleMove}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-4 text-xs shadow-xs sm:grid-cols-5"
      >
        <div>
          <label className="block text-[10px] font-semibold text-[#6B5D4D]">Source Bin</label>
          <select
            value={sourceBinCode}
            onChange={(e) => {
              const code = e.target.value;
              setSourceBinCode(code);
              const found = bins.find((b) => b.binCode === code);
              if (found?.items[0]) setSku(found.items[0].sku);
            }}
            className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          >
            {bins.map((b) => (
              <option key={b.id} value={b.binCode}>{b.binCode} ({b.rackCode})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-semibold text-[#6B5D4D]">Destination Bin</label>
          <select
            value={targetBinCode}
            onChange={(e) => setTargetBinCode(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          >
            {bins.map((b) => (
              <option key={b.id} value={b.binCode}>{b.binCode} ({b.rackCode})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-semibold text-[#6B5D4D]">Product SKU</label>
          <input
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="SKU"
            required
            className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-[10px] font-semibold text-[#6B5D4D]">Move Qty</label>
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            required
            className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={isMutating}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 font-bold text-white shadow-xs hover:brightness-105 disabled:opacity-60"
          >
            <ArrowRightLeft className="h-3.5 w-3.5" /> Move Between Bins
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {filtered.map((bin) => {
          const pct = bin.capacity > 0 ? Math.round((bin.occupied / bin.capacity) * 100) : 0;
          return (
            <InteractiveCard
              key={bin.id}
              selected={selectedBinId === bin.id}
              onClick={() => setSelectedBinId(bin.id)}
              className="space-y-3 p-4 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="inline-flex items-center gap-1 font-bold text-[#2B1E12]">
                    <MapPin className="h-3.5 w-3.5 text-[#C99A45]" />
                    {bin.binCode} · {bin.rackCode}
                  </p>
                  <p className="text-[11px] text-[#7A634A]">{bin.zone}</p>
                </div>
                <span className="rounded-full bg-[#FAF3E6] px-2.5 py-0.5 text-[10px] font-bold text-[#8A611E]">
                  {bin.status}
                </span>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#6B5D4D]">
                  <span>Occupied: {bin.occupied}/{bin.capacity}</span>
                  <span>Available: {Math.max(0, bin.capacity - bin.occupied)}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#F3E9D8]">
                  <div
                    className="h-full rounded-full bg-[#C99A45]"
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1 border-t border-[#F3EDE2] pt-2">
                <p className="text-[10px] font-bold uppercase text-[#8A7055]">
                  Stored Products
                </p>
                {bin.items.length === 0 ? (
                  <p className="text-[11px] text-[#8A7055]">Empty bin ready for putaway</p>
                ) : (
                  bin.items.map((it) => (
                    <div key={it.sku} className="flex justify-between text-[11px]">
                      <span className="font-medium text-[#493722]">
                        {it.productName} ({it.sku})
                      </span>
                      <span className="font-bold text-[#8A611E]">{it.qty}</span>
                    </div>
                  ))
                )}
              </div>
            </InteractiveCard>
          );
        })}
      </div>
    </div>
  );
}
