'use client';

import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Boxes,
  CheckCircle2,
  Package,
  PackageX,
  Plus,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { computeAvailableStock } from '../../services/inventoryModuleService';
import type {
  InvAdjustmentRecord,
  InvMovementEntry,
  InvNavId,
  InvProduct,
  InvStockBalance,
  InvTransferRecord,
} from '../../types/inventoryModule';

interface InventoryDashboardViewProps {
  products: InvProduct[];
  balances: InvStockBalance[];
  transfers: InvTransferRecord[];
  adjustments: InvAdjustmentRecord[];
  movements: InvMovementEntry[];
  onNavigate: (nav: InvNavId) => void;
}

const CAT_COLORS = ['#C99A45', '#829779', '#D97757', '#B48EAD', '#493722'];

export function InventoryDashboardView({
  products,
  balances,
  transfers,
  adjustments,
  movements,
  onNavigate,
}: InventoryDashboardViewProps) {
  const [whFilter, setWhFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All');

  const warehouses = Array.from(new Set(balances.map((b) => b.warehouseName)));
  const categories = Array.from(new Set(balances.map((b) => b.category)));

  const filteredBalances = useMemo(
    () =>
      balances.filter((b) => {
        if (whFilter !== 'All' && b.warehouseName !== whFilter) return false;
        if (catFilter !== 'All' && b.category !== catFilter) return false;
        return true;
      }),
    [balances, whFilter, catFilter]
  );

  const totalOnHand = filteredBalances.reduce((s, b) => s + b.onHand, 0);
  const totalReserved = filteredBalances.reduce((s, b) => s + b.reserved, 0);
  const totalAvailable = filteredBalances.reduce(
    (s, b) => s + computeAvailableStock(b),
    0
  );
  const totalDamaged = filteredBalances.reduce((s, b) => s + b.damaged, 0);
  const totalExpired = filteredBalances.reduce((s, b) => s + b.expired, 0);

  const lowStockList = filteredBalances.filter((b) => {
    const prod = products.find((p) => p.sku === b.sku);
    const avail = computeAvailableStock(b);
    return prod ? avail > 0 && avail <= prod.reorderLevel : false;
  });
  const outOfStockCount = filteredBalances.filter(
    (b) => computeAvailableStock(b) === 0
  ).length;

  const totalValuation = filteredBalances.reduce((s, b) => {
    const prod = products.find((p) => p.sku === b.sku);
    return s + b.onHand * (prod?.purchasePrice ?? 0);
  }, 0);

  const kpis = [
    { label: 'Total Products', value: products.filter((p) => p.status === 'Active').length, icon: Package, tone: 'bg-[#FBF0D9] text-[#C99A45]' },
    { label: 'Total Stock Units', value: totalOnHand.toLocaleString(), icon: Boxes, tone: 'bg-[#EFE2CC] text-[#493722]' },
    { label: 'Available Stock', value: totalAvailable.toLocaleString(), icon: CheckCircle2, tone: 'bg-[#E7F0E4] text-[#5D7A54]' },
    { label: 'Reserved Stock', value: totalReserved.toLocaleString(), icon: ArrowLeftRight, tone: 'bg-amber-100 text-amber-800' },
    { label: 'Low Stock', value: lowStockList.length, icon: AlertTriangle, tone: 'bg-amber-100 text-amber-800' },
    { label: 'Out of Stock', value: outOfStockCount, icon: PackageX, tone: 'bg-rose-100 text-rose-700' },
    { label: 'Damaged Stock', value: totalDamaged, icon: AlertOctagon, tone: 'bg-rose-100 text-rose-700' },
    { label: 'Expired Stock', value: totalExpired, icon: AlertOctagon, tone: 'bg-[#EFE2CC] text-[#493722]' },
  ];

  const warehouseChartData = warehouses.map((wh) => {
    const list = filteredBalances.filter((b) => b.warehouseName === wh);
    return {
      name: wh.replace(' Warehouse', ''),
      available: list.reduce((s, b) => s + computeAvailableStock(b), 0),
      reserved: list.reduce((s, b) => s + b.reserved, 0),
    };
  });

  const categoryChartData = categories
    .map((cat) => ({
      name: cat,
      value: filteredBalances
        .filter((b) => b.category === cat)
        .reduce((s, b) => s + b.onHand, 0),
    }))
    .filter((c) => c.value > 0);

  return (
    <div className="space-y-6">
      {/* Filters & Quick Actions */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={whFilter}
            onChange={(e) => setWhFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 font-semibold"
          >
            <option value="All">All Warehouses</option>
            {warehouses.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 font-semibold"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <span className="rounded-lg bg-[#EFE2CC]/70 px-3 py-2 font-semibold text-[#493722]">
            Valuation: ₹{totalValuation.toLocaleString()}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="inline-flex items-center gap-1 rounded-lg bg-[#C99A45] px-3 py-2 font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Product
          </button>
          <button
            type="button"
            onClick={() => onNavigate('stock-inward')}
            className="inline-flex items-center gap-1 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 font-semibold text-[#493722] cursor-pointer"
          >
            <ArrowDownToLine className="h-3.5 w-3.5 text-[#829779]" /> Stock Inward
          </button>
          <button
            type="button"
            onClick={() => onNavigate('stock-outward')}
            className="inline-flex items-center gap-1 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 font-semibold text-[#493722] cursor-pointer"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5 text-[#C99A45]" /> Stock Outward
          </button>
        </div>
      </section>

      {/* 8 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#887A68]">{k.label}</span>
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${k.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#493722] tabular-nums">
                {k.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-[#493722] mb-3">
            Warehouse-Wise Available vs Reserved Inventory
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={warehouseChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE2CC" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="available" name="Available" fill="#829779" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reserved" name="Reserved" fill="#C99A45" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-[#493722] mb-2">
            Inventory by Category
          </h3>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={38}
                  outerRadius={60}
                  paddingAngle={3}
                >
                  {categoryChartData.map((c, idx) => (
                    <Cell key={c.name} fill={CAT_COLORS[idx % CAT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1 text-[11px]">
            {categoryChartData.map((c, idx) => (
              <span key={c.name} className="flex items-center gap-1.5 truncate">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: CAT_COLORS[idx % CAT_COLORS.length] }}
                />
                {c.name}: <strong>{c.value}</strong>
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Alerts, Pending Approvals & Recent Movements */}
      <div className="grid gap-5 lg:grid-cols-12 text-xs">
        <section className="lg:col-span-6 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#493722]">
              Low-Stock &amp; Approval Queue
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('low-stock')}
              className="font-semibold text-[#C99A45] hover:underline cursor-pointer"
            >
              View Alerts
            </button>
          </div>
          {lowStockList.map((b) => (
            <div key={b.id} className="flex justify-between rounded-xl bg-amber-50/70 px-3 py-2">
              <span className="font-semibold text-[#493722]">
                {b.productName} ({b.sku})
              </span>
              <span className="font-bold text-amber-800">
                {computeAvailableStock(b)} avail
              </span>
            </div>
          ))}
          <div className="flex justify-between rounded-xl bg-[#FBF6ED] px-3 py-2">
            <span>Pending Stock Transfers</span>
            <strong>{transfers.filter((t) => t.status !== 'Completed').length}</strong>
          </div>
          <div className="flex justify-between rounded-xl bg-[#FBF6ED] px-3 py-2">
            <span>Pending Adjustment Approvals</span>
            <strong>{adjustments.filter((a) => a.status === 'Pending Approval').length}</strong>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#493722]">
              Recent Stock Movements
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('movement-history')}
              className="font-semibold text-[#C99A45] hover:underline cursor-pointer"
            >
              Full History
            </button>
          </div>
          <ul className="divide-y divide-[#EDE3D4]/70">
            {movements.slice(0, 4).map((m) => (
              <li key={m.id} className="py-2 flex justify-between gap-2">
                <span className="truncate">
                  <strong>{m.movementType}</strong> &middot; {m.sku} ({m.deltaQty > 0 ? `+${m.deltaQty}` : m.deltaQty})
                </span>
                <span className="text-[#887A68] shrink-0">{m.warehouseName}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
