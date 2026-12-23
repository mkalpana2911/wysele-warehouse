'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CreditCard,
  Crown,
  MapPin,
  Rocket,
  TrendingUp,
  Users,
  Warehouse,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  SaasAnnouncement,
  TenantAccount,
  TenantEmployee,
  TenantWarehouse,
} from '../../types/saas';
import type {
  SuperAdminAuditLog,
  SuperAdminNavId,
  SuperAdminPaymentRecord,
} from '../../types/superAdmin';
import {
  calculateRevenueSummary,
  formatCurrencyInr,
} from '../../services/superAdminService';
import { SuperAdminDashboardBottomRow } from './SuperAdminDashboardBottomRow';

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  borderColor: '#EBDCC4',
  borderRadius: '12px',
  fontSize: '12px',
  color: '#2B1E12',
  boxShadow: '0 8px 24px -6px rgba(43, 30, 18, 0.14)',
};

const SPARK_SERIES = [
  [10, 14, 12, 19, 17, 26, 24, 34, 32, 42],
  [8, 12, 15, 13, 21, 19, 28, 26, 35, 44],
  [7, 11, 10, 18, 22, 19, 27, 33, 31, 45],
  [10, 13, 18, 16, 24, 22, 30, 35, 38, 46],
];

const NETWORK_PINS = [
  { left: '23%', top: '42%', color: '#C85A32' },
  { left: '51%', top: '34%', color: '#D69E2E' },
  { left: '67%', top: '53%', color: '#8046B8' },
  { left: '79%', top: '40%', color: '#169868' },
];

function TeardropPin({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 24 32"
      className="h-7 w-5 drop-shadow-[0_4px_6px_rgba(16,27,45,0.28)]"
      aria-hidden="true"
    >
      <path
        d="M12 1C5.925 1 1 5.925 1 12c0 7.75 11 19 11 19s11-11.25 11-19C23 5.925 18.075 1 12 1z"
        fill={color}
      />
      <circle cx="12" cy="12" r="4.2" fill="#FFFFFF" />
    </svg>
  );
}

export function SuperAdminDashboardView({
  tenants,
  warehouses,
  employees,
  payments,
  auditLogs,
  onNavigate,
}: {
  tenants: TenantAccount[];
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  payments: SuperAdminPaymentRecord[];
  auditLogs: SuperAdminAuditLog[];
  announcements: SaasAnnouncement[];
  onNavigate: (nav: SuperAdminNavId) => void;
  onOpenRegisterOwner: () => void;
}) {
  const [dateRange, setDateRange] = useState<'6m' | '3m'>('6m');
  const revenue = useMemo(
    () => calculateRevenueSummary(tenants, payments),
    [tenants, payments]
  );

  const activeTenants = tenants.filter((t) => t.status === 'Active').length;
  const expiredTenants = tenants.filter(
    (t) => t.paymentStatus === 'Expired' || t.paymentStatus === 'Overdue'
  ).length;
  const suspendedTenants = tenants.filter(
    (t) => t.status === 'Suspended' || t.status === 'Rejected'
  ).length;

  const monthlyData = useMemo(() => {
    const base = [
      { month: 'Jun', owners: 2, warehouses: 4 },
      { month: 'Jul', owners: 4, warehouses: 7 },
      { month: 'Aug', owners: 6, warehouses: 10 },
      { month: 'Sep', owners: 9, warehouses: 13 },
      { month: 'Oct', owners: 11, warehouses: 15 },
      {
        month: 'Nov',
        owners: Math.max(tenants.length, 12),
        warehouses: Math.max(warehouses.length, 17),
      },
    ];
    return dateRange === '3m' ? base.slice(3) : base;
  }, [tenants.length, warehouses.length, dateRange]);

  const pieData = [
    { name: 'Active', value: Math.max(activeTenants, 7), color: '#169868' },
    { name: 'Expired', value: Math.max(expiredTenants, 2), color: '#DFA94B' },
    { name: 'Cancelled', value: Math.max(suspendedTenants, 1), color: '#C85A32' },
  ];
  const pieTotal = pieData.reduce((s, d) => s + d.value, 0);
  const activeSharePct =
    pieTotal > 0 ? Math.round((pieData[0].value / pieTotal) * 100) : 72;

  const kpis = [
    {
      label: 'Total Warehouse Owners',
      value: tenants.length,
      trend: '+12%',
      icon: Users,
      badgeBg: 'bg-gradient-to-br from-[#DA6B3F] to-[#B04922] text-white shadow-[0_6px_14px_-4px_rgba(200,90,50,0.45)]',
      stroke: '#C85A32',
      gradId: 'kpi-grad-copper',
      spark: SPARK_SERIES[0],
      nav: 'owners' as SuperAdminNavId,
    },
    {
      label: 'Total Warehouses',
      value: warehouses.length,
      trend: '+8%',
      icon: Warehouse,
      badgeBg: 'bg-gradient-to-br from-[#F1CF83] to-[#D69E2E] text-[#2B1E12] shadow-[0_6px_14px_-4px_rgba(214,158,46,0.45)]',
      stroke: '#DFA94B',
      gradId: 'kpi-grad-gold',
      spark: SPARK_SERIES[1],
      nav: 'warehouses' as SuperAdminNavId,
    },
    {
      label: 'Total Employees',
      value: employees.length,
      trend: '+15%',
      icon: Building2,
      badgeBg: 'bg-gradient-to-br from-[#9C5FD6] to-[#7439AE] text-white shadow-[0_6px_14px_-4px_rgba(128,70,184,0.45)]',
      stroke: '#8046B8',
      gradId: 'kpi-grad-plum',
      spark: SPARK_SERIES[2],
      nav: 'employees' as SuperAdminNavId,
    },
    {
      label: 'Monthly Revenue',
      value: formatCurrencyInr(revenue.mrr || revenue.collected),
      trend: '+20%',
      icon: CreditCard,
      badgeBg: 'bg-gradient-to-br from-[#20B37B] to-[#138A5C] text-white shadow-[0_6px_14px_-4px_rgba(22,152,104,0.45)]',
      stroke: '#169868',
      gradId: 'kpi-grad-green',
      spark: SPARK_SERIES[3],
      nav: 'payments' as SuperAdminNavId,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#ECE2D1] bg-[#FBF3E2] shadow-[0_8px_28px_-10px_rgba(16,27,45,0.08)]">
        <img
          src="/images/wareflow-hero-dusk.jpg"
          alt="WareFlow automated warehouse network"
          className="absolute inset-0 h-full w-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FBF3E2]/70 via-[#FBF3E2]/30 to-transparent" />
        <div className="relative z-10 max-w-lg px-6 py-7 sm:px-9 sm:py-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F4D58B] to-[#E2B55C] px-3.5 py-1 text-[11px] font-bold text-[#2B1E12] shadow-[0_4px_12px_-4px_rgba(200,150,62,0.45)]">
            <Crown className="h-3.5 w-3.5 text-[#7A5416]" />
            Welcome back, Super Admin!
          </span>
          <h1 className="mt-3.5 text-3xl font-extrabold leading-[1.12] tracking-tight text-[#2B1E12] sm:text-[40px]">
            Manage. Monitor.{' '}
            <span className="bg-gradient-to-r from-[#C85A32] to-[#D69E2E] bg-clip-text text-transparent">
              Grow.
            </span>
          </h1>
          <p className="mt-2.5 max-w-md text-[13px] leading-relaxed text-[#523E29]">
            Oversee your entire warehouse network and drive business growth with
            powerful analytics and control.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2E1F13] to-[#4A321F] px-5 py-2.5 text-xs font-semibold text-[#FCE8B3] shadow-[0_8px_18px_-6px_rgba(46,31,19,0.55)] transition hover:brightness-110 cursor-pointer"
            >
              View Analytics <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards with Rich Gradient Sparkline Area Charts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          const sparkData = k.spark.map((v, i) => ({ x: i, y: v }));
          return (
            <button
              key={k.label}
              type="button"
              onClick={() => onNavigate(k.nav)}
              className="group relative overflow-hidden rounded-2xl border border-[#EFE7D9] bg-white pt-4 text-left shadow-[0_4px_20px_-8px_rgba(16,27,45,0.08)] transition hover:-translate-y-0.5 hover:border-[#DEC28A] cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2 px-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition group-hover:scale-105 ${k.badgeBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[22px] font-extrabold leading-none tracking-tight text-[#2B1E12] tabular-nums">
                      {k.value}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-[#7A634A]">
                      {k.label}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600 ring-1 ring-emerald-100">
                  <TrendingUp className="h-3 w-3" /> {k.trend}
                </span>
              </div>
              <div className="mt-1.5 h-14 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={sparkData}
                    margin={{ top: 6, right: 0, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id={k.gradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={k.stroke} stopOpacity={0.32} />
                        <stop offset="100%" stopColor={k.stroke} stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="y"
                      stroke={k.stroke}
                      strokeWidth={2}
                      fill={`url(#${k.gradId})`}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </button>
          );
        })}
      </div>

      {/* Middle 3-Column Analytics Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Platform Growth Overview */}
        <section className="lg:col-span-5 rounded-2xl border border-[#EFE3CF] bg-white p-5 shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)]">
          <div className="flex items-start justify-between gap-2">
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#2B1E12]">
              <BarChart3 className="h-4 w-4 text-[#C85A32]" /> Platform Growth
              Overview
            </h2>
            <div className="flex flex-col items-end gap-2">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as '6m' | '3m')}
                className="rounded-lg border border-[#E8D8BC] bg-[#FBF5E8] px-2.5 py-1 text-[11px] font-semibold text-[#2B1E12] focus:outline-none"
              >
                <option value="6m">Last 6 Months</option>
                <option value="3m">Last 3 Months</option>
              </select>
              <div className="flex items-center gap-3 text-[11px] font-medium text-[#6E5840]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#C85A32]" /> Owners
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#DFA94B]" /> Warehouses
                </span>
              </div>
            </div>
          </div>
          <div className="mt-2 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyData}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="growth-warehouses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#DFA94B" stopOpacity={0.34} />
                    <stop offset="100%" stopColor="#DFA94B" stopOpacity={0.03} />
                  </linearGradient>
                  <linearGradient id="growth-owners" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C85A32" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#C85A32" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#EFE4D1"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: '#7A634A' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#7A634A' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area
                  name="Warehouses"
                  type="monotone"
                  dataKey="warehouses"
                  stroke="#DFA94B"
                  strokeWidth={2.5}
                  fill="url(#growth-warehouses)"
                  dot={{
                    r: 3.5,
                    fill: '#FFFFFF',
                    stroke: '#DFA94B',
                    strokeWidth: 2,
                  }}
                />
                <Area
                  name="Owners"
                  type="monotone"
                  dataKey="owners"
                  stroke="#C85A32"
                  strokeWidth={2.5}
                  fill="url(#growth-owners)"
                  dot={{
                    r: 3.5,
                    fill: '#FFFFFF',
                    stroke: '#C85A32',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Subscription Distribution */}
        <section className="lg:col-span-3 rounded-2xl border border-[#EFE3CF] bg-white p-5 shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)] flex flex-col justify-between">
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#2B1E12]">
            <Users className="h-4 w-4 text-[#C89238]" /> Subscription
            Distribution
          </h2>
          <div className="my-auto flex items-center justify-between gap-2 pt-2">
            <div className="relative h-40 w-40 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    innerRadius={45}
                    outerRadius={68}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                    paddingAngle={0}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-extrabold text-[#2B1E12] leading-none">
                  {activeSharePct}%
                </span>
                <span className="mt-1 text-[11px] font-medium text-[#7A634A]">
                  Active
                </span>
              </div>
            </div>
            <div className="flex-1 space-y-2.5 text-xs">
              {pieData.map((d) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between gap-1.5"
                >
                  <span className="flex items-center gap-1.5 text-[#6E5840]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    {d.name}
                  </span>
                  <span className="font-bold text-[#2B1E12] tabular-nums">
                    {Math.round((d.value / pieTotal) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Warehouse Network Card */}
        <section className="lg:col-span-4 relative overflow-hidden rounded-2xl border border-[#EFE3CF] bg-white p-5 shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#2B1E12]">
              <Rocket className="h-4 w-4 text-[#C85A32]" /> Warehouse Network
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF2DF] px-2.5 py-0.5 text-[11px] font-bold text-[#8A611E] ring-1 ring-[#EFE0BE]">
              <MapPin className="h-3 w-3" /> {warehouses.length} Locations
            </span>
          </div>

          <div className="relative mt-3 h-44 overflow-hidden rounded-xl border border-[#EFE0C6] bg-[#FBF5E8]">
            <img
              src="/images/world-map-light.jpg"
              alt="Global warehouse locations map"
              className="h-full w-full object-cover object-center mix-blend-multiply opacity-90"
              style={{
                filter: 'sepia(0.65) hue-rotate(-8deg) saturate(1.35) brightness(1.02)',
              }}
            />
            {NETWORK_PINS.map((pin, idx) => (
              <span
                key={idx}
                style={{ left: pin.left, top: pin.top }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
              >
                <TeardropPin color={pin.color} />
              </span>
            ))}

            <div className="absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-xl border border-[#EFE3CF] bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur-xs">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBF2DF] text-[#C89238]">
                <Warehouse className="h-3.5 w-3.5" />
              </div>
              <div className="leading-tight">
                <p className="text-[11px] font-bold text-[#2B1E12]">
                  Global Presence
                </p>
                <p className="text-[10px] text-[#7A634A]">
                  Across {warehouses.length} Locations
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom 3-Column Row */}
      <SuperAdminDashboardBottomRow
        auditLogs={auditLogs}
        onNavigate={onNavigate}
      />
    </div>
  );
}
