'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  IndianRupee,
  Package,
  PackageCheck,
  Plus,
  ShoppingCart,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import type {
  TenantAccount,
  TenantAuditRecord,
  TenantEmployee,
  TenantInventoryItem,
  TenantWarehouse,
} from '../../types/saas';
import type { ErpPurchaseOrder, ErpPurchaseRequest, ErpSalesOrder, ErpShipment } from '../../types/erpModules';
import type { OwnerExpenseEntry, OwnerNavId } from '../../types/ownerPortal';
import { OwnerDashboardCharts } from './OwnerDashboardCharts';

export function OwnerExecutiveDashboard({
  tenant,
  ownerName,
  warehouses,
  employees,
  inventory,
  purchaseOrders,
  purchaseRequests,
  salesOrders,
  shipments,
  expenses,
  audits,
  pendingFindingsCount,
  scopeLabel,
  isScoped = false,
  revenueShareRatio = 1,
  canManageWarehouses = true,
  onNavigate,
  onOpenAddWarehouse,
}: {
  tenant: TenantAccount;
  ownerName: string;
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  inventory: TenantInventoryItem[];
  purchaseOrders: ErpPurchaseOrder[];
  purchaseRequests: ErpPurchaseRequest[];
  salesOrders: ErpSalesOrder[];
  shipments: ErpShipment[];
  expenses: OwnerExpenseEntry[];
  audits: TenantAuditRecord[];
  pendingFindingsCount: number;
  scopeLabel?: string;
  isScoped?: boolean;
  revenueShareRatio?: number;
  canManageWarehouses?: boolean;
  onNavigate: (nav: OwnerNavId) => void;
  onOpenAddWarehouse: () => void;
}) {
  const [dateRange, setDateRange] = useState<'3m' | '6m' | 'ytd'>('6m');

  const metrics = useMemo(() => {
    const stockValue = inventory.reduce((s, i) => s + i.onHand * i.unitPrice, 0);
    const onHand = inventory.reduce((s, i) => s + i.onHand, 0);
    const reserved = inventory.reduce((s, i) => s + i.reserved, 0);
    const available = Math.max(0, onHand - reserved);
    const lowStock = inventory.filter((i) => Math.max(0, i.onHand - i.reserved) <= i.reorderLevel).length;
    const pendingPo = purchaseOrders.filter((p) => p.status !== 'GRN Completed' && p.status !== 'Cancelled').length;
    const pendingSo = salesOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
    const revenue = salesOrders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    return { stockValue, available, reserved, lowStock, pendingPo, pendingSo, revenue, totalExpenses };
  }, [inventory, purchaseOrders, salesOrders, expenses]);

  const whChartData = warehouses.map((w) => ({
    name: w.name.replace(' Warehouse', ''),
    occupied: w.totalUnits,
    capacity: w.capacityUnits,
  }));

  const finTrendData = useMemo(() => {
    const byMonth = new Map<string, { month: string; revenue: number; expenses: number }>();
    const toMonthKey = (isoDate: string) => (isoDate && isoDate.length >= 7 ? isoDate.slice(0, 7) : '');
    const formatMonthLabel = (ym: string) => {
      const [y, m] = ym.split('-');
      const d = new Date(Number(y), Math.max(0, Number(m) - 1), 1);
      return Number.isNaN(d.getTime())
        ? ym
        : d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    };

    for (const order of salesOrders) {
      if (order.status === 'Cancelled') continue;
      const key = toMonthKey(order.orderDate);
      if (!key) continue;
      const entry = byMonth.get(key) ?? { month: formatMonthLabel(key), revenue: 0, expenses: 0 };
      entry.revenue += order.totalAmount;
      byMonth.set(key, entry);
    }

    for (const exp of expenses) {
      const key = toMonthKey(exp.date);
      if (!key) continue;
      const entry = byMonth.get(key) ?? { month: formatMonthLabel(key), revenue: 0, expenses: 0 };
      entry.expenses += exp.amount;
      byMonth.set(key, entry);
    }

    const sorted = Array.from(byMonth.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);

    if (dateRange === '3m') return sorted.slice(-3);
    if (dateRange === '6m') return sorted.slice(-6);
    return sorted;
  }, [dateRange, salesOrders, expenses]);

  const kpis: Array<{ label: string; value: string | number; icon: React.ComponentType<{ className?: string }>; tone: string; nav: OwnerNavId }> = [
    { label: 'Total Warehouses', value: warehouses.length, icon: Warehouse, tone: 'text-[#C89238]', nav: 'warehouses' },
    { label: 'Total Employees', value: employees.length, icon: Users, tone: 'text-[#8046B8]', nav: 'employees-roles' },
    { label: 'Total Products', value: inventory.length, icon: Boxes, tone: 'text-[#C85A32]', nav: 'inventory' },
    { label: 'Total Stock Value', value: `₹${(metrics.stockValue / 100000).toFixed(2)}L`, icon: IndianRupee, tone: 'text-[#169868]', nav: 'inventory' },
    { label: 'Available Stock', value: metrics.available.toLocaleString(), icon: CheckCircle2, tone: 'text-[#169868]', nav: 'inventory' },
    { label: 'Reserved Stock', value: metrics.reserved.toLocaleString(), icon: Package, tone: 'text-[#C89238]', nav: 'orders' },
    { label: 'Low Stock Items', value: metrics.lowStock, icon: AlertTriangle, tone: 'text-[#C85A32]', nav: 'inventory' },
    { label: 'Pending POs', value: metrics.pendingPo, icon: PackageCheck, tone: 'text-[#C89238]', nav: 'purchases' },
    { label: 'Pending Orders', value: metrics.pendingSo, icon: ShoppingCart, tone: 'text-[#8046B8]', nav: 'orders' },
    { label: 'Total Shipments', value: shipments.length, icon: Truck, tone: 'text-[#2B1E12]', nav: 'shipments' },
    { label: 'Monthly Revenue', value: `₹${metrics.revenue.toLocaleString('en-IN')}`, icon: IndianRupee, tone: 'text-[#169868]', nav: 'finance' },
    { label: 'Monthly Expenses', value: `₹${metrics.totalExpenses.toLocaleString('en-IN')}`, icon: IndianRupee, tone: 'text-[#C85A32]', nav: 'finance' },
  ];

  const pendingApprovals = purchaseRequests.filter((r) => r.status === 'Pending Approval').length + pendingFindingsCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EFE3CF] bg-gradient-to-r from-[#FBF3E2] via-white to-[#F7ECE0] p-5 shadow-[0_6px_22px_-10px_rgba(43,30,18,0.08)]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-gradient-to-r from-[#F4D58B] to-[#E2B55C] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#2B1E12]">
              {tenant.businessName} · Business Command
            </span>
            {scopeLabel && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  isScoped
                    ? 'border-[#C99A45]/40 bg-white text-[#7A5618]'
                    : 'border-[#EDE3D4] bg-[#FBF6ED] text-[#6B5D4D]'
                }`}
              >
                <Warehouse className="h-3 w-3 text-[#C99A45]" />
                {isScoped ? `Viewing: ${scopeLabel} · Isolated Data` : scopeLabel}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-[26px] font-extrabold leading-tight text-[#2B1E12]">
            Welcome back, {ownerName}
          </h1>
          <p className="mt-1 text-sm text-[#6E5840]">
            {isScoped
              ? `Showing strictly isolated KPIs, charts, orders, finances, and activities for ${scopeLabel}.`
              : 'Centralized view of warehouses, stock value, orders, procurement, finances, and audit governance.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 text-xs font-semibold text-[#493722]">
            <Calendar className="h-3.5 w-3.5 text-[#C99A45]" />
            <select value={dateRange} onChange={(e) => setDateRange(e.target.value as '3m' | '6m' | 'ytd')} className="bg-transparent focus:outline-none cursor-pointer">
              <option value="6m">Last 6 Months</option>
              <option value="3m">Last Quarter</option>
              <option value="ytd">Year to Date</option>
            </select>
          </div>
          {canManageWarehouses && (
            <button type="button" onClick={onOpenAddWarehouse} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer">
              <Plus className="h-4 w-4" /> Register Warehouse
            </button>
          )}
          <button type="button" onClick={() => onNavigate('reports')} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-4 py-2 text-xs font-semibold text-[#493722] hover:bg-[#EFE2CC] cursor-pointer">
            Business Reports
          </button>
        </div>
      </div>

      {/* 12 Responsive KPI Cards (4 per row on lg+) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              type="button"
              onClick={() => onNavigate(k.nav)}
              className="rounded-2xl border border-[#EDE3D4] bg-white p-5 text-left shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#C99A45] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#6B5D4D]">{k.label}</span>
                <span className="rounded-lg bg-[#FBF6ED] p-1.5">
                  <Icon className={`h-4 w-4 ${k.tone}`} />
                </span>
              </div>
              <p className="mt-2.5 text-[26px] font-bold leading-none text-[#493722] tabular-nums">{k.value}</p>
            </button>
          );
        })}
      </div>

      {/* Executive Capacity & Financial Charts */}
      <OwnerDashboardCharts
        warehouses={warehouses}
        revenue={metrics.revenue}
        totalExpenses={metrics.totalExpenses}
        finTrendData={finTrendData}
        scopeLabel={scopeLabel}
      />

      {/* Bottom Operational Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-base font-bold text-[#493722]">Pending Approvals &amp; Alerts</h3>
          <div className="rounded-xl bg-[#FBF6ED] p-3 text-sm flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-medium text-[#493722]"><ClipboardCheck className="h-4 w-4 text-[#C99A45]" /> Total Pending Actions</span>
            <span className="font-bold text-[#C99A45]">{pendingApprovals}</span>
          </div>
          <div className="rounded-xl bg-[#FBF6ED] p-3 text-sm flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-medium text-[#493722]"><AlertTriangle className="h-4 w-4 text-amber-700" /> Low Stock SKUs</span>
            <span className="font-bold text-amber-700">{metrics.lowStock}</span>
          </div>
          <button type="button" onClick={() => onNavigate('audit-compliance')} className="w-full rounded-xl border border-[#EDE3D4] bg-white py-2 text-xs font-semibold text-[#493722] hover:bg-[#EFE2CC] cursor-pointer">
            Review Audit Findings ({pendingFindingsCount})
          </button>
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#493722]">Recent Business Activities</h3>
            <button type="button" onClick={() => onNavigate('activity-logs')} className="text-xs font-semibold text-[#C99A45] hover:underline cursor-pointer">
              View All
            </button>
          </div>
          <div className="space-y-2.5">
            {audits.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#EDE3D4] bg-[#FBF6ED] px-4 py-6 text-center text-xs text-[#6B5D4D]">
                No recent activities recorded for {scopeLabel ?? 'this warehouse'} yet.
              </div>
            ) : (
              audits.slice(0, 4).map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3.5 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#493722]">{a.action} <span className="text-xs font-normal text-[#6B5D4D]">· {a.module}</span></p>
                    <p className="truncate text-xs text-[#6B5D4D]">{a.actorName} — {a.details}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#6B5D4D]">{a.timestamp}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
