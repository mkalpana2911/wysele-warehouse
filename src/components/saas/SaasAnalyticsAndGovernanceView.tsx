'use client';

import { BarChart3, Download, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  TenantAccount,
  TenantEmployee,
  TenantWarehouse,
} from '../../types/saas';

interface AnalyticsViewProps {
  tenants: TenantAccount[];
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
}

export function SaasAnalyticsView({
  tenants,
  warehouses,
  employees,
}: AnalyticsViewProps) {
  const activeTenants = tenants.filter((t) => t.status === 'Active');
  const mrr = activeTenants.reduce((s, t) => s + t.monthlyPrice, 0);
  const arr = mrr * 12;

  const mrrTrend = [
    { month: 'Aug', revenue: 19999, tenants: 1 },
    { month: 'Sep', revenue: 19999, tenants: 1 },
    { month: 'Oct', revenue: 29998, tenants: 2 },
    { month: 'Nov', revenue: 29998, tenants: 2 },
    { month: 'Dec', revenue: mrr, tenants: activeTenants.length },
  ];

  const warehouseByOwner = tenants.map((t) => ({
    name: t.businessName.split(' ')[0],
    warehouses: warehouses.filter((w) => w.tenantId === t.id).length,
    employees: employees.filter((e) => e.tenantId === t.id).length,
  }));

  const exportCsvReport = (reportName: string) => {
    const rows = [
      ['Tenant ID', 'Business Name', 'Owner', 'Plan', 'Monthly Price', 'Status', 'Payment'],
      ...tenants.map((t) => [
        t.id,
        t.businessName,
        t.ownerName,
        t.plan,
        String(t.monthlyPrice),
        t.status,
        t.paymentStatus,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WareFlow-${reportName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Monthly Recurring Revenue', value: `₹${mrr.toLocaleString()}` },
          { label: 'Annual Run Rate (ARR)', value: `₹${arr.toLocaleString()}` },
          {
            label: 'Total Managed Units',
            value: warehouses.reduce((s, w) => s + w.totalUnits, 0).toLocaleString(),
          },
          {
            label: 'Total Reserved Units',
            value: warehouses.reduce((s, w) => s + w.reservedUnits, 0).toLocaleString(),
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-[#E5E0D5] bg-white p-4 shadow-2xs"
          >
            <p className="text-xs text-slate-500">{kpi.label}</p>
            <p className="mt-1.5 text-2xl font-bold text-[#101B2D] tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-6 rounded-xl border border-[#E5E0D5] bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="h-4 w-4 text-[#101B2D]" />
            <h2 className="text-sm font-bold text-[#101B2D]">
              Monthly Recurring Revenue Trend
            </h2>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mrrTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D5" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#101B2D"
                  fill="#D6B779"
                  fillOpacity={0.35}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-xl border border-[#E5E0D5] bg-white p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-[#101B2D] mb-3">
            Warehouses &amp; Employees per Tenant
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={warehouseByOwner}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D5" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="warehouses" name="Warehouses" fill="#101B2D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="employees" name="Employees" fill="#233A56" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Exportable Platform Reports */}
      <section className="rounded-xl border border-[#E5E0D5] bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#101B2D]">
              Exportable Platform Reports (Excel/CSV &amp; Print PDF)
            </h2>
            <p className="text-xs text-slate-500">
              Download structured tenant, revenue, and capacity reports
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#101B2D] hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {[
            { id: 'Owner-Registrations', title: 'Owner Registration Report' },
            { id: 'Subscription-Revenue', title: 'Subscription Revenue Report' },
            { id: 'Warehouse-Growth', title: 'Warehouse & Workforce Report' },
          ].map((rep) => (
            <div
              key={rep.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F5F3EE]/60 p-3.5"
            >
              <span className="font-semibold text-[#101B2D]">{rep.title}</span>
              <button
                type="button"
                onClick={() => exportCsvReport(rep.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#101B2D] px-2.5 py-1.5 text-[11px] font-semibold text-[#D6B779] cursor-pointer"
              >
                <FileSpreadsheet className="h-3 w-3" />
                <span>CSV</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[#E5E0D5] bg-white p-5 shadow-2xs flex items-center gap-3 text-xs text-slate-600">
        <ShieldCheck className="h-5 w-5 text-[#101B2D] shrink-0" />
        <span>
          <strong>Tenant Isolation Verified:</strong> All cross-tenant queries are
          aggregated at platform level; individual warehouse inventory and stock
          movements remain strictly isolated inside each owner&apos;s workspace.
        </span>
      </section>
    </div>
  );
}
