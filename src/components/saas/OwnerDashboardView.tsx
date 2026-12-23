'use client';

import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  IndianRupee,
  Package,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
  Warehouse,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  SaasAnnouncement,
  SaasModuleKey,
  TenantAccount,
  TenantInventoryItem,
  TenantTask,
  TenantWarehouse,
} from '../../types/saas';

interface OwnerDashboardViewProps {
  tenant: TenantAccount;
  ownerName: string;
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  tasks: TenantTask[];
  announcements: SaasAnnouncement[];
  canAddWarehouse: boolean;
  onNavigate: (mod: SaasModuleKey) => void;
  onOpenAddWarehouse: () => void;
}

export function OwnerDashboardView({
  tenant,
  ownerName,
  warehouses,
  inventory,
  tasks,
  announcements,
  canAddWarehouse,
  onNavigate,
  onOpenAddWarehouse,
}: OwnerDashboardViewProps) {
  const totalProducts = warehouses.reduce((s, w) => s + w.productCount, 0);
  const totalUnits = warehouses.reduce((s, w) => s + w.totalUnits, 0);
  const reservedUnits = warehouses.reduce((s, w) => s + w.reservedUnits, 0);
  const availableUnits = Math.max(0, totalUnits - reservedUnits);
  const lowStockCount = warehouses.reduce((s, w) => s + w.lowStockCount, 0);
  const pendingOrders = warehouses.reduce((s, w) => s + w.pendingOrdersCount, 0);
  const stockValue = inventory.reduce(
    (s, i) => s + i.onHand * i.unitPrice,
    0
  );

  const chartData = warehouses.map((w) => ({
    name: w.name.replace(' Warehouse', ''),
    available: Math.max(0, w.totalUnits - w.reservedUnits),
    reserved: w.reservedUnits,
  }));

  const primaryKpis = [
    {
      label: 'Total Products',
      value: totalProducts.toLocaleString(),
      sub: `${warehouses.length} active facilities`,
      icon: Package,
      iconBg: 'bg-[#FBF0D9] text-[#C99A45]',
    },
    {
      label: 'Available Stock',
      value: availableUnits.toLocaleString(),
      sub: `${reservedUnits.toLocaleString()} reserved`,
      icon: Boxes,
      iconBg: 'bg-[#E7F0E4] text-[#5D7A54]',
    },
    {
      label: 'Pending Orders',
      value: pendingOrders.toLocaleString(),
      sub: `${lowStockCount} low-stock alerts`,
      icon: ClipboardCheck,
      iconBg: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Tracked SKU Value',
      value: `₹${stockValue.toLocaleString()}`,
      sub: `${tenant.plan} Plan`,
      icon: IndianRupee,
      iconBg: 'bg-[#EFE2CC] text-[#493722]',
    },
  ];

  return (
    <div className="space-y-5">
      {announcements[0] && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E5C98E] bg-[#FBF0D9] px-4 py-2.5 text-xs text-[#493722]">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#C99A45] px-2 py-0.5 text-[10px] font-bold text-white">
              NOTICE
            </span>
            <span className="font-semibold">{announcements[0].title}:</span>
            <span className="hidden sm:inline text-[#6B5439]">
              {announcements[0].message}
            </span>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#EFE2CC] bg-gradient-to-r from-[#FBF6ED] via-[#FDFBF7] to-[#EFE2CC] shadow-2xs">
        <div className="grid items-center lg:grid-cols-12">
          <div className="relative z-10 p-6 sm:p-8 lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C98E] bg-[#FBF0D9] px-3 py-1 text-[11px] font-semibold text-[#7A5922]">
              <Sparkles className="h-3 w-3 text-[#C99A45]" />
              {tenant.businessName} &middot; {tenant.id}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#493722]">
              Welcome back, {ownerName.split(' ')[0]}.{' '}
              <span className="text-[#C99A45]">Operate at Scale.</span>
            </h1>
            <p className="max-w-lg text-xs sm:text-sm text-[#6B5439] leading-relaxed">
              Manage your multi-warehouse network, storage zones, employee
              permissions, and real-time stock availability from one isolated
              business workspace.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('warehouses')}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#C99A45] to-[#A6782E] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
              >
                <Warehouse className="h-3.5 w-3.5" />
                <span>Manage Warehouses</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C98E] bg-white px-4 py-2.5 text-xs font-semibold text-[#493722] hover:bg-[#FBF6ED] cursor-pointer"
              >
                <span>View Inventory</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative hidden lg:block lg:col-span-5 h-full min-h-[210px]">
            <img
              src="/images/wareflow-hero-warehouse.jpg"
              alt="Warehouse distribution operations"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FDFBF7] via-[#FDFBF7]/35 to-transparent" />
          </div>
        </div>
      </section>

      {/* 4 Primary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#EFE2CC] bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${kpi.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-[#6B5439]">
                    {kpi.label}
                  </p>
                  <p className="text-xl font-extrabold text-[#493722] tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-1 text-[11px] font-medium text-[#829779]">
                <TrendingUp className="h-3 w-3" />
                <span>{kpi.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Multi-Warehouse Cards + Stock Chart */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-[#EFE2CC] bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#493722]">
                Your Warehouse Network ({warehouses.length})
              </h2>
              <p className="text-[11px] text-[#6B5439]">
                Multi-warehouse capacity and staff distribution
              </p>
            </div>
            {canAddWarehouse && (
              <button
                type="button"
                onClick={onOpenAddWarehouse}
                className="inline-flex items-center gap-1 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B38635] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Warehouse</span>
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {warehouses.map((w) => (
              <div
                key={w.id}
                className="rounded-xl border border-[#EFE2CC] bg-[#FBF6ED]/60 p-4 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-[#493722]">
                      {w.name}
                    </h3>
                    <p className="text-[11px] text-[#6B5439]">
                      {w.city}, {w.state} &middot; {w.code}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#E7F0E4] px-2 py-0.5 text-[10px] font-semibold text-[#5D7A54]">
                    {w.status}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B5439]">
                  <strong className="text-[#493722]">
                    {w.productCount.toLocaleString()}
                  </strong>{' '}
                  products &middot;{' '}
                  <strong className="text-[#493722]">{w.employeeCount}</strong>{' '}
                  employees &middot;{' '}
                  <strong className="text-[#493722]">{w.zonesCount}</strong>{' '}
                  zones
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-[#EFE2CC] bg-white p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-[#493722]">
            Available vs Reserved Stock
          </h2>
          <p className="text-[11px] text-[#6B5439] mb-3">
            Available = On-Hand &minus; Reserved
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE2CC" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar
                  dataKey="available"
                  name="Available"
                  fill="#829779"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="reserved"
                  name="Reserved"
                  fill="#C99A45"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Quick Actions & Open Tasks */}
      <div className="grid gap-4 sm:grid-cols-3 text-xs">
        <button
          type="button"
          onClick={() => onNavigate('employees')}
          className="flex items-center justify-between rounded-xl border border-[#EFE2CC] bg-white p-4 text-left hover:border-[#C99A45] cursor-pointer"
        >
          <span className="flex items-center gap-2.5 font-semibold text-[#493722]">
            <Users className="h-4 w-4 text-[#C99A45]" />
            <span>Manage Employees &amp; Permissions</span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-[#6B5439]" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="flex items-center justify-between rounded-xl border border-[#EFE2CC] bg-white p-4 text-left hover:border-[#C99A45] cursor-pointer"
        >
          <span className="flex items-center gap-2.5 font-semibold text-[#493722]">
            <CheckCircle2 className="h-4 w-4 text-[#829779]" />
            <span>
              Open Tasks ({tasks.filter((t) => t.status !== 'Completed').length})
            </span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-[#6B5439]" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('audit')}
          className="flex items-center justify-between rounded-xl border border-[#EFE2CC] bg-white p-4 text-left hover:border-[#C99A45] cursor-pointer"
        >
          <span className="flex items-center gap-2.5 font-semibold text-[#493722]">
            <Boxes className="h-4 w-4 text-[#C99A45]" />
            <span>Review Tenant Audit Trail</span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-[#6B5439]" />
        </button>
      </div>
    </div>
  );
}
