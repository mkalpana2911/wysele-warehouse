'use client';

import React, { useMemo, useState } from 'react';
import { Eye, Lock, MapPin, Plus, X } from 'lucide-react';
import type { TenantInventoryItem } from '../../types/saas';
import type { WmStorageBin } from '../../types/warehouseManager';
import { computeWmAvailable } from '../../services/warehouseManagerService';

export function WmInventoryMonitoringView({
  inventory,
  globalSearch,
}: {
  inventory: TenantInventoryItem[];
  globalSearch: string;
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [detailItem, setDetailItem] = useState<TenantInventoryItem | null>(null);

  const categories = useMemo(() => Array.from(new Set(inventory.map((i) => i.category))), [inventory]);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return inventory.filter((i) => {
      if (catFilter !== 'All' && i.category !== catFilter) return false;
      const avail = computeWmAvailable(i);
      const st = avail === 0 ? 'Out of Stock' : avail <= i.reorderLevel ? 'Low Stock' : 'Healthy';
      if (statusFilter !== 'All' && st !== statusFilter) return false;
      if (!q) return true;
      return i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q) || i.location.toLowerCase().includes(q);
    });
  }, [inventory, search, globalSearch, catFilter, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Inventory Monitoring</h1>
          <p className="text-xs text-[#887A68]">Read-only live stock visibility. Direct balance overwrites are disabled; use Inward, Outward, or Verification workflows.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFE2CC] px-3 py-1.5 text-xs font-semibold text-[#493722]"><Lock className="h-3.5 w-3.5" /> Protected Balances</span>
      </div>

      <div className="flex flex-wrap gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product, SKU, or location..." className="flex-1 min-w-[200px] rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs" />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs">
          <option value="All">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs">
          <option value="All">All Stock Statuses</option>
          <option value="Healthy">Healthy</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Location</th><th className="px-4 py-3 text-right">On-Hand</th><th className="px-4 py-3 text-right">Reserved</th><th className="px-4 py-3 text-right">Available</th><th className="px-4 py-3 text-right">Valuation</th><th className="px-4 py-3 text-right">Inspect</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((i) => {
              const avail = computeWmAvailable(i);
              return (
                <tr key={i.id} className="hover:bg-[#FBF6ED]/60">
                  <td className="px-4 py-3"><p className="font-semibold text-[#493722]">{i.name}</p><p className="font-mono text-[10px] text-[#887A68]">{i.sku}</p></td>
                  <td className="px-4 py-3 text-[#887A68]">{i.category}</td>
                  <td className="px-4 py-3 text-[#493722]">{i.location}</td>
                  <td className="px-4 py-3 text-right font-semibold">{i.onHand}</td>
                  <td className="px-4 py-3 text-right text-[#887A68]">{i.reserved}</td>
                  <td className="px-4 py-3 text-right font-bold text-[#829779]">{avail}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#493722]">₹{(i.onHand * i.unitPrice).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => setDetailItem(i)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#EFE2CC]"><Eye className="h-3.5 w-3.5" /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xl space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-[#EDE3D4] pb-2">
              <h3 className="text-sm font-bold text-[#493722]">{detailItem.name}</h3>
              <button type="button" onClick={() => setDetailItem(null)}><X className="h-4 w-4 text-[#887A68]" /></button>
            </div>
            <p><strong>SKU:</strong> {detailItem.sku} · <strong>Category:</strong> {detailItem.category}</p>
            <p><strong>Storage Location:</strong> {detailItem.location}</p>
            <p><strong>Stock:</strong> On-Hand {detailItem.onHand} | Reserved {detailItem.reserved} | Available {computeWmAvailable(detailItem)}</p>
            <p><strong>Reorder Level:</strong> {detailItem.reorderLevel} · <strong>Unit Price:</strong> ₹{detailItem.unitPrice.toLocaleString('en-IN')}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function WmStorageLocationsView({
  bins,
  canManage,
  onAssignBin,
  onAddBin,
}: {
  bins: WmStorageBin[];
  canManage: boolean;
  onAssignBin: (binId: string, sku: string, productName: string, addQty: number) => string | null;
  onAddBin: (zone: string, rack: string, shelf: string, bin: string, capacity: number) => void;
}) {
  const [availFilter, setAvailFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [zone, setZone] = useState('Zone C');
  const [rack, setRack] = useState('R-03');
  const [shelf, setShelf] = useState('S-01');
  const [binCode, setBinCode] = useState('B-05');
  const [capacity, setCapacity] = useState(150);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bins.filter((b) => {
      if (availFilter !== 'All' && b.status !== availFilter) return false;
      if (!q) return true;
      return `${b.zone} ${b.rack} ${b.shelf} ${b.bin} ${b.sku ?? ''}`.toLowerCase().includes(q);
    });
  }, [bins, availFilter, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#2B1E12]">Storage Location Management</h1>
          <p className="text-xs text-[#7A634A]">Interactive Zone → Rack → Shelf → Bin map. Prevents storage beyond configured bin capacity.</p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setShowAddModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Storage Bin
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5 rounded-2xl border border-[#EFE3CF] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search zone, rack, bin, or SKU..." className="flex-1 min-w-[180px] rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] px-3 py-1.5 text-xs text-[#2B1E12]" />
        <select value={availFilter} onChange={(e) => setAvailFilter(e.target.value)} className="rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] px-3 py-1.5 text-xs text-[#2B1E12]">
          <option value="All">All Bin States</option>
          <option value="Available">Unused / Available</option>
          <option value="Occupied">Occupied</option>
          <option value="Full">Full</option>
          <option value="Quarantine">Quarantine</option>
        </select>
      </div>

      {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}

      {/* Add Storage Bin Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!zone.trim() || !rack.trim() || !shelf.trim() || !binCode.trim()) return;
              onAddBin(zone.trim(), rack.trim(), shelf.trim(), binCode.trim(), capacity);
              setShowAddModal(false);
            }}
            className="w-full max-w-md rounded-2xl border border-[#E5D4B8] bg-white shadow-2xl overflow-hidden text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#EFE3CF] bg-[#FBF6EC] px-5 py-3.5">
              <div>
                <h3 className="text-base font-bold text-[#2B1E12]">Add Storage Bin</h3>
                <p className="text-[11px] text-[#7A634A]">Configure Zone → Rack → Shelf → Bin &amp; max unit capacity.</p>
              </div>
              <button type="button" onClick={() => setShowAddModal(false)} className="rounded-lg p-1 text-[#7A634A] hover:bg-[#EFE3CF] cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-5">
              <div className="rounded-xl border border-[#EFE0C6] bg-[#FBF6EC] px-3.5 py-2.5 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A611E]">Location Code Preview</span>
                <span className="font-mono text-xs font-bold text-[#2B1E12]">
                  {zone || 'Zone'} · {rack || 'Rack'} · {shelf || 'Shelf'} · {binCode || 'Bin'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="font-semibold text-[#4A321F]">
                  Zone *
                  <input value={zone} onChange={(e) => setZone(e.target.value)} placeholder="e.g. Zone C" className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12]" required />
                </label>
                <label className="font-semibold text-[#4A321F]">
                  Rack *
                  <input value={rack} onChange={(e) => setRack(e.target.value)} placeholder="e.g. R-03" className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-mono font-normal text-[#2B1E12]" required />
                </label>
                <label className="font-semibold text-[#4A321F]">
                  Shelf *
                  <input value={shelf} onChange={(e) => setShelf(e.target.value)} placeholder="e.g. S-01" className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-mono font-normal text-[#2B1E12]" required />
                </label>
                <label className="font-semibold text-[#4A321F]">
                  Bin Code *
                  <input value={binCode} onChange={(e) => setBinCode(e.target.value)} placeholder="e.g. B-05" className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-mono font-normal text-[#2B1E12]" required />
                </label>
                <label className="col-span-2 font-semibold text-[#4A321F]">
                  Maximum Capacity (Units) *
                  <input type="number" min={10} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} placeholder="150" className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal tabular-nums text-[#2B1E12]" required />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#EFE3CF] bg-[#FBF6EC] px-5 py-3">
              <button type="button" onClick={() => setShowAddModal(false)} className="rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105 cursor-pointer">
                <Plus className="h-3.5 w-3.5" /> Add Bin
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {filtered.map((b) => {
          const pct = Math.min(100, Math.round((b.occupied / Math.max(1, b.capacity)) * 100));
          return (
            <div key={b.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#493722]"><MapPin className="h-3.5 w-3.5 text-[#C99A45]" /> {b.zone} · {b.rack} · {b.bin}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${b.status === 'Available' ? 'bg-[#829779]/15 text-[#5C6F54]' : b.status === 'Quarantine' ? 'bg-rose-100 text-rose-700' : 'bg-[#EFE2CC] text-[#493722]'}`}>{b.status}</span>
              </div>
              <p className="text-[#887A68]">{b.productName ? `${b.productName} (${b.sku})` : 'Empty / Ready for Putaway'}</p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE2CC]">
                <div className="h-full bg-[#C99A45]" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#887A68]">
                <span>Occupied: {b.occupied} / {b.capacity}</span>
                {canManage && b.status !== 'Full' && b.status !== 'Quarantine' && (
                  <button
                    type="button"
                    onClick={() => setError(onAssignBin(b.id, b.sku ?? 'ABC-ELC-101', b.productName ?? 'Industrial Barcode Scanner', 15))}
                    className="font-semibold text-[#C99A45] hover:underline"
                  >
                    + Putaway 15
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
