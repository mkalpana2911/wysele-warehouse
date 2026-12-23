'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Bell, CheckCheck, Download, Eye, FileSpreadsheet, Info, Printer, Save, Search } from 'lucide-react';
import { ModalOverlay } from '../common/ModalOverlay';
import type {
  InvMovementEntry,
  InvNotification,
  InvProduct,
  InvSettings,
  InvStockBalance,
} from '../../types/inventoryModule';
import { computeAvailableStock, exportInventoryCsv } from '../../services/inventoryModuleService';

export function InventoryReportsView({
  products,
  balances,
  movements,
}: {
  products: InvProduct[];
  balances: InvStockBalance[];
  movements: InvMovementEntry[];
}) {
  const [reportType, setReportType] = useState<'valuation' | 'movement' | 'quality'>('valuation');

  const handleExport = () => {
    if (reportType === 'valuation') {
      const prodMap = new Map(products.map((p) => [p.sku, p]));
      exportInventoryCsv(
        'inventory-valuation-report.csv',
        ['SKU', 'Product', 'Warehouse', 'OnHand', 'Available', 'UnitCost', 'TotalValue'],
        balances.map((b) => {
          const cost = prodMap.get(b.sku)?.purchasePrice ?? 0;
          return [b.sku, b.productName, b.warehouseName, b.onHand, computeAvailableStock(b), cost, b.onHand * cost];
        })
      );
      return;
    }
    if (reportType === 'movement') {
      exportInventoryCsv(
        'stock-movement-report.csv',
        ['Timestamp', 'Type', 'SKU', 'Product', 'Delta', 'Warehouse', 'Employee', 'Ref'],
        movements.map((m) => [m.timestamp, m.movementType, m.sku, m.productName, m.deltaQty, m.warehouseName, m.employee, m.docRef])
      );
      return;
    }
    exportInventoryCsv(
      'damaged-expired-quality-report.csv',
      ['SKU', 'Product', 'Warehouse', 'Damaged', 'Expired'],
      balances.map((b) => [b.sku, b.productName, b.warehouseName, b.damaged, b.expired])
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Inventory Reports &amp; Exports</h1>
          <p className="text-xs text-[#887A68]">Generate stock valuation, movement summary, and quality audit exports.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white">
            <FileSpreadsheet className="h-3.5 w-3.5" /> Export CSV / Excel
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-[#EDE3D4] bg-white px-3 py-1.5 text-xs font-semibold text-[#493722]">
            <Printer className="h-3.5 w-3.5" /> Print PDF
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'valuation', label: 'Stock Valuation Report' },
          { id: 'movement', label: 'Stock Movement Report' },
          { id: 'quality', label: 'Damaged & Expired Report' },
        ].map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setReportType(r.id as typeof reportType)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              reportType === r.id ? 'border-[#C99A45] bg-[#EFE2CC] text-[#493722]' : 'border-[#EDE3D4] bg-white text-[#887A68]'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#EDE3D4] bg-white p-4 shadow-sm">
        <p className="mb-3 text-xs font-semibold text-[#493722]">
          Preview: {reportType === 'valuation' ? 'Warehouse Stock Valuation' : reportType === 'movement' ? 'Recent Stock Movements' : 'Quality & Shrinkage Summary'}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
              <tr><th className="px-3 py-2">SKU</th><th className="px-3 py-2">Product</th><th className="px-3 py-2">Warehouse</th><th className="px-3 py-2 text-right">On-Hand</th><th className="px-3 py-2 text-right">Available</th><th className="px-3 py-2 text-right">Damaged / Expired</th></tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]">
              {balances.map((b) => (
                <tr key={b.id}>
                  <td className="px-3 py-2 font-mono text-[#887A68]">{b.sku}</td>
                  <td className="px-3 py-2 font-medium text-[#493722]">{b.productName}</td>
                  <td className="px-3 py-2 text-[#887A68]">{b.warehouseName}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#493722]">{b.onHand}</td>
                  <td className="px-3 py-2 text-right text-[#829779]">{computeAvailableStock(b)}</td>
                  <td className="px-3 py-2 text-right text-amber-700">{b.damaged + b.expired}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function InventoryMovementHistoryView({
  movements,
  globalSearch,
}: {
  movements: InvMovementEntry[];
  globalSearch: string;
}) {
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return movements.filter((m) => {
      if (typeFilter !== 'All' && m.movementType !== typeFilter) return false;
      if (!q) return true;
      return m.productName.toLowerCase().includes(q) || m.sku.toLowerCase().includes(q) || m.docRef.toLowerCase().includes(q);
    });
  }, [movements, typeFilter, search, globalSearch]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Immutable Stock Movement Ledger</h1>
          <p className="text-xs text-[#887A68]">Append-only audit trail of every inward, outward, transfer, and reconciliation.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            exportInventoryCsv(
              'movement-ledger.csv',
              ['Timestamp', 'Type', 'SKU', 'Product', 'Prev', 'Delta', 'Result', 'Warehouse', 'Employee', 'DocRef'],
              filtered.map((m) => [m.timestamp, m.movementType, m.sku, m.productName, m.prevQty, m.deltaQty, m.resultQty, m.warehouseName, m.employee, m.docRef])
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white"
        >
          <Download className="h-3.5 w-3.5" /> Export Ledger
        </button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-xl border border-[#EDE3D4] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search SKU, product, reference..." className="flex-1 min-w-[200px] rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs text-[#493722]" />
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs text-[#493722]">
          <option value="All">All Movement Types</option>
          <option value="Inward">Inward</option>
          <option value="Outward">Outward</option>
          <option value="Transfer">Transfer</option>
          <option value="Adjustment">Adjustment</option>
          <option value="Count Reconciliation">Count Reconciliation</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-3 py-2.5">Timestamp</th><th className="px-3 py-2.5">Type</th><th className="px-3 py-2.5">Product</th><th className="px-3 py-2.5 text-right">Prev → New</th><th className="px-3 py-2.5">Warehouse</th><th className="px-3 py-2.5">Doc Ref</th><th className="px-3 py-2.5">By</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((m) => (
              <tr key={m.id}>
                <td className="px-3 py-2.5 text-[#887A68]">{m.timestamp}</td>
                <td className="px-3 py-2.5"><span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">{m.movementType}</span></td>
                <td className="px-3 py-2.5 font-medium text-[#493722]">{m.productName} <span className="text-[#887A68]">({m.sku})</span></td>
                <td className="px-3 py-2.5 text-right font-semibold text-[#493722]">{m.prevQty} → {m.resultQty} ({m.deltaQty >= 0 ? `+${m.deltaQty}` : m.deltaQty})</td>
                <td className="px-3 py-2.5 text-[#887A68]">{m.warehouseName}</td>
                <td className="px-3 py-2.5 font-mono text-[#493722]">{m.docRef}</td>
                <td className="px-3 py-2.5 text-[#887A68]">{m.employee}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InventoryNotificationsView({
  notifications,
  onMarkRead,
  onMarkAllRead,
}: {
  notifications: InvNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | InvNotification['severity']>('All');
  const [readFilter, setReadFilter] = useState<'All' | 'Unread' | 'Read'>('All');
  const [selected, setSelected] = useState<InvNotification | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notifications.filter((n) => {
      if (severityFilter !== 'All' && n.severity !== severityFilter) return false;
      if (readFilter === 'Unread' && n.read) return false;
      if (readFilter === 'Read' && !n.read) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q) ||
        n.severity.toLowerCase().includes(q)
      );
    });
  }, [notifications, search, severityFilter, readFilter]);

  const severityMeta = (sev: InvNotification['severity']) => {
    if (sev === 'Critical') {
      return { Icon: AlertTriangle, iconCls: 'bg-rose-50 text-rose-600 ring-rose-200/70', badgeCls: 'bg-rose-50 text-rose-700 ring-rose-200' };
    }
    if (sev === 'Warning') {
      return { Icon: Bell, iconCls: 'bg-amber-50 text-amber-600 ring-amber-200/70', badgeCls: 'bg-amber-50 text-amber-700 ring-amber-200' };
    }
    return { Icon: Info, iconCls: 'bg-emerald-50 text-emerald-600 ring-emerald-200/70', badgeCls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' };
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-[#493722]">
            Inventory Alerts &amp; Notifications
            {unreadCount > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {unreadCount} unread
              </span>
            )}
          </h1>
          <p className="text-xs text-[#887A68]">Low stock, near-expiry batches, pending approvals, and variance alerts.</p>
        </div>
        <button type="button" onClick={onMarkAllRead} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3.5 py-2 text-xs font-semibold text-[#493722] shadow-2xs hover:bg-[#FAF3E6]">
          <CheckCheck className="h-3.5 w-3.5 text-[#C99A45]" /> Mark All Read
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-3 text-xs shadow-2xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A8A76]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alert title, SKU, or message..."
            className="h-9 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] pl-8 pr-3 text-xs text-[#493722] focus:border-[#C99A45] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-1">
          {(['All', 'Critical', 'Warning', 'Info'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                severityFilter === sev ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#6B5D4D] hover:bg-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-1">
          {(['All', 'Unread', 'Read'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setReadFilter(st)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                readFilter === st ? 'bg-[#C99A45] text-white' : 'text-[#6B5D4D] hover:bg-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Alert List */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#EDE3D4] bg-white px-6 py-10 text-center text-xs text-[#887A68]">
            <Bell className="mb-2 h-6 w-6 text-[#C99A45]/70" />
            <p className="font-semibold text-[#493722]">No matching alerts</p>
            <p className="mt-0.5">Try clearing your search or switching severity filters.</p>
          </div>
        ) : (
          filtered.map((n) => {
            const { Icon, iconCls, badgeCls } = severityMeta(n.severity);
            return (
              <div
                key={n.id}
                onClick={() => setSelected(n)}
                className={`flex cursor-pointer flex-wrap items-start justify-between gap-3 rounded-2xl border p-4 transition hover:border-[#C99A45] ${
                  n.read ? 'border-[#EDE3D4] bg-white' : 'border-[#E5C98E] bg-[#FAF3E6] shadow-2xs'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${iconCls}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {!n.read && <span className="h-2 w-2 rounded-full bg-[#C99A45]" />}
                      <p className="text-xs font-bold text-[#493722]">{n.title}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${badgeCls}`}>
                        {n.severity}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B5D4D]">{n.message}</p>
                    <p className="text-[10px] text-[#9A8A76]">{n.timestamp}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={(e) => { e.stopPropagation(); setSelected(n); }} className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#EDE3D4] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#493722] hover:bg-[#FBF6ED]">
                    <Eye className="h-3 w-3 text-[#C99A45]" /> Open
                  </button>
                  {!n.read && (
                    <button type="button" onClick={(e) => { e.stopPropagation(); onMarkRead(n.id); }} className="cursor-pointer rounded-lg bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#B48534]">
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Alert Detail Modal */}
      <ModalOverlay
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        maxWidthClass="max-w-lg"
        subtitle="Inventory Alert Details"
        title={selected ? selected.title : 'Alert'}
      >
        {selected && (() => {
          const { Icon, iconCls, badgeCls } = severityMeta(selected.severity);
          return (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ring-1 ${iconCls}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${badgeCls}`}>
                  {selected.severity}
                </span>
                <span className="rounded-full bg-[#FBF6ED] px-2.5 py-0.5 font-mono text-[10px] text-[#6B5D4D]">
                  {selected.id}
                </span>
                <span className="rounded-full bg-[#FBF6ED] px-2.5 py-0.5 text-[10px] font-semibold text-[#6B5D4D]">
                  {selected.read ? 'Read' : 'Unread'}
                </span>
              </div>
              <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-4 space-y-1.5">
                <p className="font-semibold text-[#493722]">Alert Message</p>
                <p className="leading-relaxed text-[#5C4A34]">{selected.message}</p>
                <p className="pt-1 text-[11px] text-[#9A8A76]">Logged at: {selected.timestamp}</p>
              </div>
              <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]"
                >
                  Close
                </button>
                {!selected.read && (
                  <button
                    type="button"
                    onClick={() => {
                      onMarkRead(selected.id);
                      setSelected((prev) => (prev ? { ...prev, read: true } : null));
                    }}
                    className="cursor-pointer rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 font-bold text-white shadow-xs"
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </ModalOverlay>
    </div>
  );
}

export function InventorySettingsView({
  settings,
  canEdit,
  onSaveSettings,
}: {
  settings: InvSettings;
  canEdit: boolean;
  onSaveSettings: (next: InvSettings) => void;
}) {
  const [draft, setDraft] = useState<InvSettings>(settings);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Inventory Configuration &amp; Policies</h1>
        <p className="text-xs text-[#887A68]">SKU prefix, barcode standards, valuation method, and approval rules.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-sm md:grid-cols-2">
        <label className="text-xs font-semibold text-[#493722]">
          SKU Prefix
          <input disabled={!canEdit} value={draft.skuPrefix} onChange={(e) => setDraft({ ...draft, skuPrefix: e.target.value.toUpperCase() })} className="mt-1 w-full rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 text-xs" />
        </label>
        <label className="text-xs font-semibold text-[#493722]">
          Barcode Format
          <select disabled={!canEdit} value={draft.barcodeFormat} onChange={(e) => setDraft({ ...draft, barcodeFormat: e.target.value as InvSettings['barcodeFormat'] })} className="mt-1 w-full rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 text-xs">
            <option value="CODE128">CODE128</option><option value="EAN13">EAN13</option><option value="QR">QR</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-[#493722]">
          Valuation Method
          <select disabled={!canEdit} value={draft.valuationMethod} onChange={(e) => setDraft({ ...draft, valuationMethod: e.target.value as InvSettings['valuationMethod'] })} className="mt-1 w-full rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 text-xs">
            <option value="FIFO">FIFO</option><option value="FEFO">FEFO</option><option value="Weighted Average">Weighted Average</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-[#493722]">
          Default Unit of Measurement
          <select disabled={!canEdit} value={draft.defaultUom} onChange={(e) => setDraft({ ...draft, defaultUom: e.target.value as InvSettings['defaultUom'] })} className="mt-1 w-full rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 text-xs">
            <option value="Units">Units</option><option value="Boxes">Boxes</option><option value="Pallets">Pallets</option>
          </select>
        </label>
        <div className="space-y-2 md:col-span-2 pt-2">
          {[
            { key: 'enableBatchTracking', label: 'Enable Batch & Lot Tracking' },
            { key: 'enableSerialTracking', label: 'Enable Unique Serial Number Registry' },
            { key: 'enableExpiryFefo', label: 'Enable Expiry Alerts & FEFO Priority' },
            { key: 'requireAdjustmentApproval', label: 'Require Manager Approval for Stock Adjustments' },
            { key: 'allowNegativeStock', label: 'Allow Negative Stock Balances (Not Recommended)' },
          ].map((t) => (
            <label key={t.key} className="flex items-center gap-2 text-xs text-[#493722]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={Boolean(draft[t.key as keyof InvSettings])}
                onChange={(e) => setDraft({ ...draft, [t.key]: e.target.checked })}
              />
              {t.label}
            </label>
          ))}
        </div>
        {canEdit && (
          <div className="md:col-span-2 flex justify-end">
            <button type="button" onClick={() => onSaveSettings(draft)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white">
              <Save className="h-3.5 w-3.5" /> Save Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
