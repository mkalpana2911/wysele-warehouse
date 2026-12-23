'use client';

import React, { useState } from 'react';
import { IndianRupee, TrendingDown, TrendingUp } from 'lucide-react';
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
import type { TenantWarehouse } from '../../types/saas';

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  borderColor: '#EDE3D4',
  borderRadius: '12px',
  fontSize: '12px',
  color: '#493722',
  boxShadow: '0 8px 24px -6px rgba(73, 55, 34, 0.14)',
};

const FACILITY_COLORS = ['#C99A45', '#169868', '#C85A32', '#6C5CE7', '#0EA5E9'];

export interface FinTrendPoint {
  month: string;
  revenue: number;
  expenses: number;
}

export function OwnerDashboardCharts({
  warehouses,
  revenue,
  totalExpenses,
  finTrendData,
  scopeLabel,
}: {
  warehouses: TenantWarehouse[];
  revenue: number;
  totalExpenses: number;
  finTrendData: FinTrendPoint[];
  scopeLabel?: string;
}) {
  const [finView, setFinView] = useState<'breakdown' | 'trend'>('breakdown');

  const totalOccupied = warehouses.reduce((s, w) => s + Math.max(0, w.totalUnits), 0);
  const totalCapacity = warehouses.reduce((s, w) => s + Math.max(0, w.capacityUnits), 0);
  const totalFree = Math.max(0, totalCapacity - totalOccupied);
  const utilPct = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  const capacityDonutData = [
    { name: 'Occupied Units', value: totalOccupied, color: '#C99A45' },
    { name: 'Available Capacity', value: totalFree, color: '#F0E6D8' },
  ];

  const netAmount = revenue - totalExpenses;
  const isProfitable = netAmount >= 0;
  const totalFlow = revenue + totalExpenses;
  const revShare = totalFlow > 0 ? Math.round((revenue / totalFlow) * 100) : 0;
  const expShare = totalFlow > 0 ? Math.round((totalExpenses / totalFlow) * 100) : 0;

  const financeDonutData = [
    { name: 'Revenue', value: Math.max(0, revenue), color: '#169868' },
    { name: 'Expenses', value: Math.max(0, totalExpenses), color: '#C85A32' },
  ];

  const formatCompact = (n: number) => {
    const abs = Math.abs(n);
    const prefix = n < 0 ? '-' : '';
    if (abs >= 100000) return `${prefix}₹${(abs / 100000).toFixed(2)}L`;
    if (abs >= 1000) return `${prefix}₹${(abs / 1000).toFixed(1)}k`;
    return `${prefix}₹${abs.toLocaleString('en-IN')}`;
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* 1. Executive Warehouse Capacity Donut + Facility Utilization Breakdown */}
      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#493722]">Warehouse Capacity Utilization</h3>
            <p className="mt-0.5 text-[12px] text-[#6B5D4D]">
              Live space occupancy across {warehouses.length}{' '}
              {warehouses.length === 1 ? 'facility' : 'facilities'}
            </p>
          </div>
          <span className="rounded-full border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1 text-[11px] font-bold text-[#7A5618] tabular-nums">
            {totalFree.toLocaleString('en-IN')} units free
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
          {/* Donut Ring */}
          <div className="relative mx-auto h-48 w-48 sm:col-span-5">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={totalCapacity > 0 ? capacityDonutData : [{ name: 'Empty', value: 1, color: '#F0E6D8' }]}
                  dataKey="value"
                  innerRadius={60}
                  outerRadius={82}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                  paddingAngle={totalOccupied > 0 && totalFree > 0 ? 3 : 0}
                  cornerRadius={8}
                >
                  {(totalCapacity > 0 ? capacityDonutData : [{ name: 'Empty', value: 1, color: '#F0E6D8' }]).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                {totalCapacity > 0 && (
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(val: unknown, name: unknown) => [
                      `${Number(val ?? 0).toLocaleString('en-IN')} units`,
                      String(name ?? ''),
                    ]}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold leading-none text-[#493722] tabular-nums">
                {utilPct}%
              </span>
              <span className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-[#8A7559]">
                Utilized
              </span>
            </div>
          </div>

          {/* Sleek Facility Progress List */}
          <div className="space-y-3 sm:col-span-7">
            {warehouses.length === 0 ? (
              <p className="text-xs text-[#6B5D4D]">No facilities in current view.</p>
            ) : (
              warehouses.map((w, idx) => {
                const pct =
                  w.capacityUnits > 0
                    ? Math.min(100, Math.round((w.totalUnits / w.capacityUnits) * 100))
                    : 0;
                const color = FACILITY_COLORS[idx % FACILITY_COLORS.length];
                return (
                  <div key={w.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex min-w-0 items-center gap-2 font-semibold text-[#493722]">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className="truncate">{w.name.replace(' Warehouse', '')}</span>
                      </span>
                      <span className="shrink-0 text-[11px] font-semibold text-[#6B5D4D] tabular-nums">
                        {w.totalUnits.toLocaleString('en-IN')} / {w.capacityUnits.toLocaleString('en-IN')}{' '}
                        <strong className="ml-1 text-[#493722]">{pct}%</strong>
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3EAE0]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 2. Executive Financial Mix Donut + Net Margin Breakdown (with optional Trend) */}
      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#493722]">Revenue vs. Operational Expenses</h3>
            <p className="mt-0.5 text-[12px] text-[#6B5D4D]">
              Cashflow balance (separate from WareFlow subscription)
            </p>
          </div>
          {finTrendData.length >= 2 && (
            <div className="inline-flex rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setFinView('breakdown')}
                className={`rounded-md px-2.5 py-1 cursor-pointer ${
                  finView === 'breakdown' ? 'bg-[#493722] text-white' : 'text-[#6B5D4D]'
                }`}
              >
                Mix
              </button>
              <button
                type="button"
                onClick={() => setFinView('trend')}
                className={`rounded-md px-2.5 py-1 cursor-pointer ${
                  finView === 'trend' ? 'bg-[#493722] text-white' : 'text-[#6B5D4D]'
                }`}
              >
                Trend
              </button>
            </div>
          )}
        </div>

        {totalFlow === 0 ? (
          <div className="mt-4 flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-[#EDE3D4] bg-[#FBF6ED] px-4 text-center text-xs text-[#6B5D4D]">
            <IndianRupee className="mb-2 h-6 w-6 text-[#C99A45]/70" />
            <p className="font-semibold text-[#493722]">No financial transactions yet</p>
            <p className="mt-0.5 text-[11px]">
              Appears automatically once orders or expenses are recorded for {scopeLabel ?? 'this warehouse'}.
            </p>
          </div>
        ) : finView === 'trend' && finTrendData.length >= 2 ? (
          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={finTrendData}>
                <defs>
                  <linearGradient id="revAreaG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#169868" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#169868" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="expAreaG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C85A32" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#C85A32" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0E6D8" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B5D4D' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#8A7559' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => formatCompact(v)}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v: unknown, name: unknown) => [
                    `₹${Number(v ?? 0).toLocaleString('en-IN')}`,
                    String(name ?? ''),
                  ]}
                />
                <Area name="Revenue" type="monotone" dataKey="revenue" stroke="#169868" fill="url(#revAreaG)" strokeWidth={2.5} />
                <Area name="Expenses" type="monotone" dataKey="expenses" stroke="#C85A32" fill="url(#expAreaG)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
            {/* Donut Ring with Net Balance inside */}
            <div className="relative mx-auto h-48 w-48 sm:col-span-5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={financeDonutData}
                    dataKey="value"
                    innerRadius={60}
                    outerRadius={82}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                    paddingAngle={revenue > 0 && totalExpenses > 0 ? 4 : 0}
                    cornerRadius={8}
                  >
                    {financeDonutData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(val: unknown, name: unknown) => [
                      `₹${Number(val ?? 0).toLocaleString('en-IN')}`,
                      String(name ?? ''),
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  className={`text-lg font-extrabold leading-none tabular-nums ${
                    isProfitable ? 'text-emerald-700' : 'text-[#B44622]'
                  }`}
                >
                  {formatCompact(netAmount)}
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-[#8A7559]">
                  {isProfitable ? 'Net Profit' : 'Net Deficit'}
                </span>
              </div>
            </div>

            {/* Clean Cashflow Metric Cards */}
            <div className="space-y-2.5 sm:col-span-7">
              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-900">Revenue</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-700 tabular-nums">
                    {revShare}%
                  </span>
                </div>
                <p className="mt-1 text-lg font-extrabold text-emerald-800 tabular-nums">
                  ₹{revenue.toLocaleString('en-IN')}
                </p>
              </div>

              <div className="rounded-xl border border-orange-200/70 bg-orange-50/50 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#6F2C14]">Operational Expenses</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#B44622] tabular-nums">
                    {expShare}%
                  </span>
                </div>
                <p className="mt-1 text-lg font-extrabold text-[#B44622] tabular-nums">
                  ₹{totalExpenses.toLocaleString('en-IN')}
                </p>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#493722]">
                  {isProfitable ? (
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5 text-[#B44622]" />
                  )}
                  Net Margin
                </span>
                <span
                  className={`font-extrabold tabular-nums ${
                    isProfitable ? 'text-emerald-700' : 'text-[#B44622]'
                  }`}
                >
                  {isProfitable ? '+' : ''}₹{netAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
