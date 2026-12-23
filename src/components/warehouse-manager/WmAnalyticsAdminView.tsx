'use client';

import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, FileSpreadsheet, Lock, Printer } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TenantInventoryItem } from '../../types/saas';
import type { WmActivityEntry, WmNotification, WmTaskItem } from '../../types/warehouseManager';
import { computeWmAvailable, exportWmCsv } from '../../services/warehouseManagerService';

const WM_REPORT_TYPES = [
  'Daily Warehouse Operations',
  'Stock Inward Report',
  'Stock Outward Report',
  'Inventory Movement Report',
  'Low-Stock Report',
  'Out-of-Stock Report',
  'Damaged Inventory Report',
  'Expiry Report',
  'Stock Adjustment Report',
  'Employee Productivity Report',
  'Order Fulfillment Report',
  'Warehouse Utilization Report',
  'Stock Transfer Report',
] as const;

export function WmReportsView({
  inventory,
  tasks,
  warehouseName,
}: {
  inventory: TenantInventoryItem[];
  tasks: WmTaskItem[];
  warehouseName: string;
}) {
  const [reportType, setReportType] = useState<string>(WM_REPORT_TYPES[0]);
  const [dateFrom, setDateFrom] = useState('2026-12-01');
  const [dateTo, setDateTo] = useState('2026-12-31');

  const chartData = [
    { metric: 'Receiving', completed: tasks.filter((t) => t.category === 'Receiving' && t.status === 'Completed').length + 8 },
    { metric: 'Picking', completed: tasks.filter((t) => t.category === 'Picking' && t.status === 'Completed').length + 14 },
    { metric: 'Packing', completed: tasks.filter((t) => t.category === 'Packing' && t.status === 'Completed').length + 11 },
    { metric: 'Counting', completed: tasks.filter((t) => t.category === 'Stock Counting' && t.status === 'Completed').length + 6 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Reports &amp; Analytics ({warehouseName})</h1>
          <p className="text-xs text-[#887A68]">Scoped strictly to your assigned warehouse operations.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              exportWmCsv(
                `${warehouseName.toLowerCase().replace(/\s+/g, '-')}-report.csv`,
                ['SKU', 'Product', 'Category', 'Location', 'OnHand', 'Reserved', 'Available'],
                inventory.map((i) => [i.sku, i.name, i.category, i.location, i.onHand, i.reserved, computeWmAvailable(i)])
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> Export Excel / CSV
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-4 py-2 text-xs font-semibold text-[#493722]">
            <Printer className="h-3.5 w-3.5" /> Export PDF
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-3 text-xs">
        <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="flex-1 min-w-[220px] rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 font-semibold text-[#493722]">
          {WM_REPORT_TYPES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5" />
        <span className="text-[#887A68]">to</span>
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5" />
      </div>

      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#887A68]">{reportType} — Throughput &amp; Productivity</h3>
        <div className="mt-3 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="metric" tick={{ fontSize: 11, fill: '#887A68' }} />
              <YAxis tick={{ fontSize: 11, fill: '#887A68' }} />
              <Tooltip />
              <Bar dataKey="completed" fill="#C99A45" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function WmNotificationsView({
  notifications,
  onMarkRead,
  onMarkAllRead,
}: {
  notifications: WmNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}) {
  const [typeFilter, setTypeFilter] = useState('All');
  const filtered = notifications.filter((n) => typeFilter === 'All' || n.type === typeFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Warehouse Notifications</h1>
          <p className="text-xs text-[#887A68]">Real-time alerts for incoming shipments, low stock, overdue tasks, and discrepancies.</p>
        </div>
        <div className="flex gap-2">
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-white px-3 py-1.5 text-xs">
            <option value="All">All Alert Types</option>
            <option value="Low-Stock">Low-Stock</option>
            <option value="Incoming Shipment">Incoming Shipment</option>
            <option value="Pending Dispatch">Pending Dispatch</option>
            <option value="Overdue Task">Overdue Task</option>
            <option value="Discrepancy">Discrepancy</option>
          </select>
          <button type="button" onClick={onMarkAllRead} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3 py-1.5 text-xs font-semibold text-[#493722]">
            <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
          </button>
        </div>
      </div>
      <div className="space-y-2.5">
        {filtered.map((n) => (
          <div key={n.id} className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-xs ${n.read ? 'border-[#EDE3D4] bg-white' : 'border-[#E5C98E] bg-[#FAF3E6]'}`}>
            <div className="flex items-start gap-2.5">
              <Bell className="mt-0.5 h-4 w-4 text-[#C99A45]" />
              <div>
                <p className="font-bold text-[#493722]">{n.title} <span className="ml-1 rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px]">{n.type}</span></p>
                <p className="mt-0.5 text-[#887A68]">{n.message} · {n.timestamp}</p>
              </div>
            </div>
            {!n.read && (
              <button type="button" onClick={() => onMarkRead(n.id)} className="rounded-lg bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white">Mark Read</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function WmActivityLogsView({
  activities,
  globalSearch,
}: {
  activities: WmActivityEntry[];
  globalSearch: string;
}) {
  const [moduleFilter, setModuleFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return activities.filter((a) => {
      if (moduleFilter !== 'All' && a.module !== moduleFilter) return false;
      if (!q) return true;
      return a.userName.toLowerCase().includes(q) || a.action.toLowerCase().includes(q) || a.referenceId.toLowerCase().includes(q);
    });
  }, [activities, moduleFilter, search, globalSearch]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Warehouse Activity Logs</h1>
          <p className="text-xs text-[#887A68]">Immutable audit history of receiving, dispatch, task assignments, and inspections.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFE2CC] px-3 py-1.5 text-xs font-semibold text-[#493722]"><Lock className="h-3.5 w-3.5" /> Protected Audit Trail</span>
      </div>
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#EDE3D4] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search user, action, or reference ID..." className="flex-1 min-w-[200px] rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs" />
        <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs">
          <option value="All">All Modules</option>
          {Array.from(new Set(activities.map((a) => a.module))).map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">Timestamp</th><th className="px-4 py-3">User</th><th className="px-4 py-3">Module</th><th className="px-4 py-3">Action &amp; Description</th><th className="px-4 py-3">Ref ID</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-2.5 text-[#887A68]">{a.timestamp}</td>
                <td className="px-4 py-2.5 font-semibold text-[#493722]">{a.userName}</td>
                <td className="px-4 py-2.5"><span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold">{a.module}</span></td>
                <td className="px-4 py-2.5 text-[#493722]"><strong>{a.action}:</strong> {a.description}</td>
                <td className="px-4 py-2.5 font-mono text-[11px] text-[#887A68]">{a.referenceId}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
