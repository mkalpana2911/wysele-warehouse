'use client';

import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  CheckCircle2,
  Warehouse,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TenantEmployee, TenantInventoryItem, TenantWarehouse } from '../../types/saas';
import type {
  WmActivityEntry,
  WmInwardShipment,
  WmNavId,
  WmNotification,
  WmOutwardOrder,
  WmStorageBin,
  WmTaskItem,
} from '../../types/warehouseManager';
import { computeCapacityPct, computeWmAvailable } from '../../services/warehouseManagerService';

export function WmDashboardView({
  warehouse,
  inventory,
  employees,
  inward,
  outward,
  tasks,
  activities,
  notifications,
  onNavigate,
}: {
  warehouse?: TenantWarehouse;
  inventory: TenantInventoryItem[];
  employees: TenantEmployee[];
  inward: WmInwardShipment[];
  outward: WmOutwardOrder[];
  tasks: WmTaskItem[];
  activities: WmActivityEntry[];
  notifications: WmNotification[];
  onNavigate: (nav: WmNavId) => void;
}) {
  const stats = useMemo(() => {
    const totalStock = inventory.reduce((s, i) => s + i.onHand, 0);
    const reserved = inventory.reduce((s, i) => s + i.reserved, 0);
    const available = inventory.reduce((s, i) => s + computeWmAvailable(i), 0);
    const lowStock = inventory.filter((i) => computeWmAvailable(i) > 0 && computeWmAvailable(i) <= i.reorderLevel).length;
    const outOfStock = inventory.filter((i) => computeWmAvailable(i) === 0).length;
    const invValue = inventory.reduce((s, i) => s + i.onHand * i.unitPrice, 0);
    return { totalStock, reserved, available, lowStock, outOfStock, invValue };
  }, [inventory]);

  const flowChartData = [
    { day: 'Mon', inward: 45, outward: 32 },
    { day: 'Tue', inward: 60, outward: 48 },
    { day: 'Wed', inward: 35, outward: 52 },
    { day: 'Thu', inward: 80, outward: 64 },
    { day: 'Fri', inward: 55, outward: 49 },
    { day: 'Sat', inward: 40, outward: 28 },
  ];

  const kpis: Array<{ label: string; value: string | number; nav: WmNavId }> = [
    { label: 'Total Products', value: inventory.length, nav: 'inventory-monitoring' },
    { label: 'Total Stock Qty', value: stats.totalStock.toLocaleString(), nav: 'inventory-monitoring' },
    { label: 'Available Stock', value: stats.available.toLocaleString(), nav: 'inventory-monitoring' },
    { label: 'Reserved Stock', value: stats.reserved.toLocaleString(), nav: 'outward-management' },
    { label: 'Low Stock Items', value: stats.lowStock, nav: 'inventory-monitoring' },
    { label: 'Out-of-Stock', value: stats.outOfStock, nav: 'inventory-monitoring' },
    { label: 'Pending Inward', value: inward.filter((i) => i.status !== 'Completed').length, nav: 'inward-management' },
    { label: 'Pending Outward', value: outward.filter((o) => o.status !== 'Dispatched' && o.status !== 'Cancelled').length, nav: 'outward-management' },
    { label: 'Warehouse Staff', value: employees.length, nav: 'employees' },
    { label: 'Capacity Used', value: `${computeCapacityPct(warehouse)}%`, nav: 'warehouse-overview' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs">
        <div>
          <span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#493722]">
            {warehouse?.name ?? 'Assigned Warehouse'} · {warehouse?.code}
          </span>
          <h1 className="mt-1.5 text-xl font-bold text-[#493722]">Warehouse Operations Command</h1>
          <p className="text-xs text-[#887A68]">
            Inventory valuation: <strong className="text-[#493722]">₹{stats.invValue.toLocaleString('en-IN')}</strong> · Completed tasks: <strong className="text-[#829779]">{tasks.filter((t) => t.status === 'Completed').length}/{tasks.length}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onNavigate('inward-management')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-3.5 py-2 text-xs font-semibold text-white">
            <ArrowDownToLine className="h-3.5 w-3.5" /> Receive PO
          </button>
          <button type="button" onClick={() => onNavigate('outward-management')} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3.5 py-2 text-xs font-semibold text-[#493722]">
            <ArrowUpFromLine className="h-3.5 w-3.5" /> Dispatch Order
          </button>
          <button type="button" onClick={() => onNavigate('task-management')} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3.5 py-2 text-xs font-semibold text-[#493722]">
            Assign Task
          </button>
        </div>
      </div>

      {/* 10 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {kpis.map((k) => (
          <button key={k.label} type="button" onClick={() => onNavigate(k.nav)} className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5 text-left shadow-xs hover:border-[#C99A45]">
            <p className="text-[11px] font-medium text-[#887A68]">{k.label}</p>
            <p className="mt-1.5 text-lg font-bold text-[#493722]">{k.value}</p>
          </button>
        ))}
      </div>

      {/* Performance Analytics Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#887A68]">Daily Inward vs Outward Stock</h3>
          <div className="mt-3 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flowChartData}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#887A68' }} />
                <YAxis tick={{ fontSize: 11, fill: '#887A68' }} />
                <Tooltip />
                <Bar dataKey="inward" fill="#C99A45" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outward" fill="#829779" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#887A68]">Weekly Throughput Trend</h3>
          <div className="mt-3 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={flowChartData}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#887A68' }} />
                <YAxis tick={{ fontSize: 11, fill: '#887A68' }} />
                <Tooltip />
                <Line type="monotone" dataKey="inward" stroke="#C99A45" strokeWidth={2} />
                <Line type="monotone" dataKey="outward" stroke="#829779" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activities & Alerts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#887A68]">Recent Warehouse Activities</h3>
            <button type="button" onClick={() => onNavigate('activity-logs')} className="text-[11px] font-semibold text-[#C99A45]">View All</button>
          </div>
          {activities.slice(0, 4).map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-xl bg-[#FBF6ED] px-3 py-2 text-xs">
              <div>
                <p className="font-semibold text-[#493722]">{a.action}</p>
                <p className="text-[11px] text-[#887A68]">{a.userName} · {a.description}</p>
              </div>
              <span className="text-[10px] text-[#887A68]">{a.timestamp.slice(11)}</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#887A68]">Operational Alerts</h3>
            <button type="button" onClick={() => onNavigate('notifications')} className="text-[11px] font-semibold text-[#C99A45]">Notification Center</button>
          </div>
          {notifications.slice(0, 4).map((n) => (
            <div key={n.id} className="flex items-start gap-2.5 rounded-xl bg-[#FBF6ED] px-3 py-2 text-xs">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C99A45]" />
              <div>
                <p className="font-semibold text-[#493722]">{n.title}</p>
                <p className="text-[11px] text-[#887A68]">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WmWarehouseOverviewView({
  warehouse,
  bins,
  onNavigateStorage,
}: {
  warehouse?: TenantWarehouse;
  bins: WmStorageBin[];
  onNavigateStorage: () => void;
}) {
  if (!warehouse) return null;
  const pct = computeCapacityPct(warehouse);
  const zones = Array.from(new Set(bins.map((b) => b.zone)));
  const racks = Array.from(new Set(bins.map((b) => `${b.zone}-${b.rack}`)));
  const shelves = Array.from(new Set(bins.map((b) => `${b.zone}-${b.rack}-${b.shelf}`)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Warehouse Overview</h1>
          <p className="text-xs text-[#887A68]">Facility profile, storage capacity, and structural hierarchy.</p>
        </div>
        <button type="button" onClick={onNavigateStorage} className="rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white">
          Manage Storage Bins
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs space-y-1.5">
          <p className="inline-flex items-center gap-1.5 font-bold text-[#493722]"><Warehouse className="h-4 w-4 text-[#C99A45]" /> {warehouse.name}</p>
          <p className="text-[#887A68]">ID: <span className="font-mono text-[#493722]">{warehouse.id}</span> · Code: <span className="font-mono text-[#493722]">{warehouse.code}</span></p>
          <p className="text-[#887A68]">{warehouse.address}, {warehouse.city}, {warehouse.state}</p>
          <p className="inline-flex items-center gap-1 text-[#5C6F54] font-semibold"><CheckCircle2 className="h-3.5 w-3.5" /> {warehouse.status}</p>
        </div>

        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs space-y-2">
          <p className="font-bold text-[#493722]">Capacity Utilization ({pct}%)</p>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE2CC]">
            <div className="h-full bg-[#C99A45]" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-[#887A68]">Occupied: <strong>{warehouse.totalUnits.toLocaleString()}</strong> / {warehouse.capacityUnits.toLocaleString()} units</p>
          <p className="text-[#887A68]">Available Capacity: <strong>{Math.max(0, warehouse.capacityUnits - warehouse.totalUnits).toLocaleString()} units</strong></p>
        </div>

        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[#FBF6ED] p-2.5"><span className="text-[#887A68]">Zones</span><p className="text-base font-bold">{zones.length}</p></div>
          <div className="rounded-xl bg-[#FBF6ED] p-2.5"><span className="text-[#887A68]">Racks</span><p className="text-base font-bold">{racks.length}</p></div>
          <div className="rounded-xl bg-[#FBF6ED] p-2.5"><span className="text-[#887A68]">Shelves</span><p className="text-base font-bold">{shelves.length}</p></div>
          <div className="rounded-xl bg-[#FBF6ED] p-2.5"><span className="text-[#887A68]">Bins</span><p className="text-base font-bold">{bins.length}</p></div>
        </div>
      </div>

      {/* Visual Storage Hierarchy */}
      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#887A68]">Visual Storage Hierarchy: Warehouse → Zones → Racks → Shelves → Bins</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {zones.map((z) => (
            <div key={z} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3.5 space-y-2">
              <p className="text-xs font-bold text-[#493722] flex items-center gap-1.5"><Boxes className="h-3.5 w-3.5 text-[#C99A45]" /> {z}</p>
              <div className="space-y-1.5">
                {bins.filter((b) => b.zone === z).map((b) => (
                  <div key={b.id} className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-[11px] border border-[#EDE3D4]">
                    <span className="font-mono text-[#493722]">{b.rack} → {b.shelf} → {b.bin}</span>
                    <span className="text-[#887A68]">{b.occupied}/{b.capacity}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
