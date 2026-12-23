'use client';

import {
  ArrowRight,
  Building2,
  IndianRupee,
  MapPin,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  Warehouse,
} from 'lucide-react';
import { SaasAdminDashboardBottomRow } from './SaasAdminDashboardBottomRow';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  SaasSupportTicket,
  TenantAccount,
  TenantEmployee,
  TenantWarehouse,
} from '../../types/saas';

interface SaasAdminDashboardViewProps {
  tenants: TenantAccount[];
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  tickets: SaasSupportTicket[];
  onApproveTenant: (tenantId: string) => void;
  onRejectTenant: (tenantId: string, reason: string) => void;
  onNavigate: (
    nav:
      | 'owners'
      | 'subscriptions'
      | 'warehouses'
      | 'analytics'
      | 'notifications'
      | 'support'
  ) => void;
  onOpenRegisterOwner: () => void;
}

const DONUT_COLORS = ['#B88635', '#7CB388', '#A583E6'];

function Sparkline({ stroke, fill }: { stroke: string; fill: string }) {
  return (
    <svg
      viewBox="0 0 180 42"
      className="h-9 w-full overflow-visible"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`grad-${stroke.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fill} stopOpacity="0.28" />
          <stop offset="100%" stopColor={fill} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path
        d="M0 36 Q 28 28, 52 30 T 98 20 T 142 14 T 180 4 L 180 42 L 0 42 Z"
        fill={`url(#grad-${stroke.replace('#', '')})`}
      />
      <path
        d="M0 36 Q 28 28, 52 30 T 98 20 T 142 14 T 180 4"
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SaasAdminDashboardView({
  tenants,
  warehouses,
  employees,
  tickets,
  onApproveTenant,
  onNavigate,
  onOpenRegisterOwner,
}: SaasAdminDashboardViewProps) {
  const activeOwners = tenants.filter((t) => t.status === 'Active');
  const pendingApprovals = tenants.filter(
    (t) => t.status === 'Pending Approval'
  );
  const expiredSubs = tenants.filter(
    (t) => t.paymentStatus === 'Expired' || t.paymentStatus === 'Overdue'
  );
  const mrr = activeOwners.reduce((sum, t) => sum + t.monthlyPrice, 0);
  const activePct =
    tenants.length > 0
      ? Math.round((activeOwners.length / tenants.length) * 100)
      : 100;

  const growthData = [
    { month: 'Jul', owners: 1, warehouses: 2, revenue: 4 },
    { month: 'Aug', owners: 1, warehouses: 3, revenue: 7 },
    { month: 'Sep', owners: 2, warehouses: 4, revenue: 11 },
    { month: 'Oct', owners: 2, warehouses: 5, revenue: 14 },
    { month: 'Nov', owners: 3, warehouses: 5, revenue: 17 },
    {
      month: 'Dec',
      owners: tenants.length,
      warehouses: warehouses.length,
      revenue: Math.max(8, Math.round(mrr / 1800)),
    },
  ];

  const planData = (['Enterprise', 'Growth', 'Starter'] as const).map(
    (plan) => {
      const count = tenants.filter((t) => t.plan === plan).length;
      const pct =
        tenants.length > 0 ? Math.round((count / tenants.length) * 100) : 0;
      return { name: plan, value: count, pct };
    }
  );

  const primaryKpis = [
    {
      label: 'Total Warehouse Owners',
      value: tenants.length.toLocaleString(),
      trend: '+12%',
      icon: Building2,
      iconBg: 'bg-amber-100 text-[#B88635]',
      stroke: '#D49B35',
    },
    {
      label: 'Total Warehouses',
      value: warehouses.length.toLocaleString(),
      trend: '+8%',
      icon: Warehouse,
      iconBg: 'bg-emerald-100 text-emerald-700',
      stroke: '#4E9F6E',
    },
    {
      label: 'Total Employees',
      value: employees.length.toLocaleString(),
      trend: '+15%',
      icon: Users,
      iconBg: 'bg-violet-100 text-violet-700',
      stroke: '#9B6FE8',
    },
    {
      label: 'Monthly Revenue',
      value: `₹${mrr.toLocaleString()}`,
      trend: '+20%',
      icon: IndianRupee,
      iconBg: 'bg-teal-100 text-teal-700',
      stroke: '#2E9F72',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#EAE2D3] bg-gradient-to-r from-[#FBF7EE] via-[#FDFBF7] to-[#F3E9D4] shadow-2xs">
        <div className="grid items-center lg:grid-cols-12">
          <div className="relative z-10 p-6 sm:p-8 lg:col-span-7 space-y-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D3AF] bg-[#F7EEDB] px-3 py-1 text-[11px] font-semibold text-[#8C6321]">
              <Sparkles className="h-3 w-3 text-[#B88635]" />
              Welcome back, Super Admin!
            </span>

            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-[#1A202C] leading-tight">
              Manage. Monitor.{' '}
              <span className="text-[#B88635]">Grow.</span>
            </h1>

            <p className="max-w-lg text-xs sm:text-sm text-slate-600 leading-relaxed">
              Take control of your warehouse ecosystem with powerful analytics,
              tenant isolation, and seamless multi-business management.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('owners')}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C89B4B] to-[#9E7027] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
              >
                <span>Explore Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenRegisterOwner}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D4BA] bg-white/90 px-4 py-2.5 text-xs font-semibold text-[#1A202C] hover:bg-white cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5 text-[#B88635]" />
                <span>Register Warehouse</span>
              </button>
            </div>
          </div>

          <div className="relative hidden lg:block lg:col-span-5 h-full min-h-[220px]">
            <img
              src="/images/wareflow-hero-warehouse.jpg"
              alt="Modern WareFlow enterprise warehouse complex"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FDFBF7] via-[#FDFBF7]/30 to-transparent" />
          </div>
        </div>
      </section>

      {/* 4 Primary KPI Cards with Sparkline Curves */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="relative overflow-hidden rounded-2xl border border-[#EAE2D3] bg-white pt-4 px-4 pb-0 shadow-2xs"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${kpi.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    {kpi.label}
                  </p>
                  <p className="text-xl font-extrabold text-[#1A202C] tabular-nums leading-tight">
                    {kpi.value}
                  </p>
                </div>
              </div>
              <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                <TrendingUp className="h-3 w-3" />
                <span>{kpi.trend}</span>
              </div>
              <div className="-mx-4 mt-1">
                <Sparkline stroke={kpi.stroke} fill={kpi.stroke} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Secondary Operational Status Strip (8-KPI Coverage) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Active Owners', value: activeOwners.length, tone: 'text-emerald-700' },
          { label: 'Pending Approvals', value: pendingApprovals.length, tone: 'text-amber-700' },
          { label: 'Active Subscriptions', value: activeOwners.length, tone: 'text-[#8C6321]' },
          { label: 'Expired Subscriptions', value: expiredSubs.length, tone: 'text-rose-600' },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-xl border border-[#EAE2D3] bg-white px-4 py-2 text-xs shadow-2xs"
          >
            <span className="font-medium text-slate-500">{item.label}</span>
            <span className={`text-sm font-bold tabular-nums ${item.tone}`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Middle Row: Platform Growth, Subscription Distribution, Warehouse Network */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Platform Growth Overview */}
        <section className="lg:col-span-5 rounded-2xl border border-[#EAE2D3] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-[#1A202C]">
              Platform Growth Overview
            </h2>
            <span className="rounded-lg border border-slate-200 bg-[#FAF8F4] px-2.5 py-1 text-[11px] font-medium text-slate-600">
              Last 6 Months
            </span>
          </div>
          <div className="mb-2 flex items-center gap-4 text-[11px] text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#D49B35]" /> Owners
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#4E9F6E]" /> Warehouses
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#9B6FE8]" /> Revenue
            </span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EAE0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="owners"
                  name="Owners"
                  stroke="#D49B35"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="warehouses"
                  name="Warehouses"
                  stroke="#4E9F6E"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue Index"
                  stroke="#9B6FE8"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Subscription Distribution */}
        <section className="lg:col-span-3 rounded-2xl border border-[#EAE2D3] bg-white p-5 shadow-2xs flex flex-col justify-between">
          <h2 className="text-sm font-bold text-[#1A202C]">
            Subscription Distribution
          </h2>
          <div className="my-auto flex items-center gap-3">
            <div className="relative h-36 w-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={planData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={38}
                    outerRadius={58}
                    paddingAngle={3}
                  >
                    {planData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={DONUT_COLORS[idx % DONUT_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-extrabold text-[#1A202C]">
                  {activePct}%
                </span>
                <span className="text-[10px] text-slate-500">Active</span>
              </div>
            </div>
            <div className="flex-1 space-y-2 text-xs">
              {planData.map((p, idx) => (
                <div key={p.name} className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1.5 text-slate-600 truncate">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length],
                      }}
                    />
                    {p.name}
                  </span>
                  <span className="font-bold text-[#1A202C] tabular-nums">
                    {p.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Warehouse Network */}
        <section className="lg:col-span-4 rounded-2xl border border-[#EAE2D3] bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#B88635]" />
              <h2 className="text-sm font-bold text-[#1A202C]">
                Warehouse Network
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('warehouses')}
              className="rounded-lg border border-[#E5D3AF] bg-[#FBF6EA] px-2.5 py-1 text-[11px] font-semibold text-[#8C6321] hover:bg-[#F5E9CE] cursor-pointer"
            >
              View All &rarr;
            </button>
          </div>

          <div className="relative my-3 flex h-36 items-center justify-center overflow-hidden rounded-xl bg-[#FBF8F1] border border-[#EFE6D5]">
            <svg viewBox="0 0 320 130" className="h-full w-full opacity-75">
              <path
                d="M25 45 Q55 25 90 40 T145 35 T210 42 T275 30 L285 65 Q240 85 190 78 T115 92 T40 80 Z"
                fill="#E7DEC8"
              />
              {[
                { cx: 70, cy: 48 },
                { cx: 148, cy: 44 },
                { cx: 195, cy: 62 },
                { cx: 235, cy: 52 },
                { cx: 212, cy: 76 },
              ].map((pin, i) => (
                <g key={i}>
                  <circle cx={pin.cx} cy={pin.cy} r="7" fill="#D49B35" opacity="0.25" />
                  <circle cx={pin.cx} cy={pin.cy} r="3.5" fill="#B88635" />
                </g>
              ))}
            </svg>
            <div className="absolute bottom-2.5 left-2.5 rounded-lg border border-[#EAE2D3] bg-white/95 px-3 py-1.5 shadow-xs">
              <p className="text-[11px] font-bold text-[#1A202C]">
                Active Hub Network
              </p>
              <p className="text-[10px] text-slate-500">
                Across {warehouses.length} Warehouse Locations
              </p>
            </div>
          </div>
        </section>
      </div>

      <SaasAdminDashboardBottomRow
        tenants={tenants}
        tickets={tickets}
        pendingApprovals={pendingApprovals}
        onApproveTenant={onApproveTenant}
        onNavigate={onNavigate}
      />
    </div>
  );
}
