'use client';

import React, { useState } from 'react';
import { Activity, Bell, CheckCircle2, FileSpreadsheet, Printer, Send } from 'lucide-react';
import type { SaasAnnouncement, TenantAccount, TenantEmployee, TenantWarehouse } from '../../types/saas';
import type { SuperAdminMonitorMetric, SuperAdminPaymentRecord } from '../../types/superAdmin';
import { exportSuperAdminCsv, formatCurrencyInr } from '../../services/superAdminService';
import { SuperAdminNotificationsPanel } from './SuperAdminNotificationsPanel';

const REPORT_TYPES = [
  { id: 'owners', label: 'Owner Registration Report' },
  { id: 'warehouses', label: 'Warehouse Report' },
  { id: 'subscriptions', label: 'Subscription Report' },
  { id: 'revenue', label: 'Revenue Report' },
  { id: 'payments', label: 'Payment Report' },
  { id: 'users', label: 'User Activity Report' },
  { id: 'usage', label: 'Platform Usage Report' },
] as const;

export function SuperAdminReportsView({
  tenants,
  warehouses,
  employees,
  payments,
}: {
  tenants: TenantAccount[];
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  payments: SuperAdminPaymentRecord[];
}) {
  const [selectedReport, setSelectedReport] = useState<(typeof REPORT_TYPES)[number]['id']>('owners');
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-12-31');

  const handleExportExcel = () => {
    if (selectedReport === 'owners' || selectedReport === 'subscriptions') {
      exportSuperAdminCsv(
        `wareflow-${selectedReport}.csv`,
        ['Business', 'Owner', 'Plan', 'Monthly Price', 'Status', 'Registered'],
        tenants.map((t) => [t.businessName, t.ownerName, t.plan, t.monthlyPrice, t.status, t.registeredAt])
      );
      return;
    }
    if (selectedReport === 'warehouses' || selectedReport === 'usage') {
      exportSuperAdminCsv(
        `wareflow-${selectedReport}.csv`,
        ['Code', 'Warehouse', 'City', 'Employees', 'Units', 'Capacity', 'Status'],
        warehouses.map((w) => [w.code, w.name, w.city, w.employeeCount, w.totalUnits, w.capacityUnits, w.status])
      );
      return;
    }
    if (selectedReport === 'users') {
      exportSuperAdminCsv(
        'wareflow-users.csv',
        ['Name', 'Email', 'Role', 'Status', 'Last Login'],
        employees.map((e) => [e.fullName, e.email, e.roleName, e.status, e.lastLogin])
      );
      return;
    }
    exportSuperAdminCsv(
      `wareflow-${selectedReport}.csv`,
      ['Invoice', 'Tenant', 'Plan', 'Amount', 'Status', 'Date'],
      payments.map((p) => [p.invoiceNumber, p.tenantName, p.planName, p.amount, p.status, p.date])
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Reports &amp; Platform Analytics</h1>
          <p className="text-xs text-[#887A68]">Generate multi-tenant registration, revenue, usage, and activity exports.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={handleExportExcel} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white">
            <FileSpreadsheet className="h-3.5 w-3.5" /> Export Excel / CSV
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-4 py-2 text-xs font-semibold text-[#493722]">
            <Printer className="h-3.5 w-3.5" /> Export PDF
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EDE3D4] bg-white p-3">
        {REPORT_TYPES.map((r) => (
          <button key={r.id} type="button" onClick={() => setSelectedReport(r.id)} className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${selectedReport === r.id ? 'bg-[#C99A45] text-white' : 'bg-[#FBF6ED] text-[#887A68]'}`}>
            {r.label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2 text-xs">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-1" />
          <span className="text-[#887A68]">to</span>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-1" />
        </div>
      </div>

      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs text-xs space-y-3">
        <p className="font-bold text-[#493722]">{REPORT_TYPES.find((r) => r.id === selectedReport)?.label} ({dateFrom} → {dateTo})</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-xl bg-[#FBF6ED] p-3"><span className="text-[#887A68]">Owners</span><p className="mt-1 text-base font-bold">{tenants.length}</p></div>
          <div className="rounded-xl bg-[#FBF6ED] p-3"><span className="text-[#887A68]">Warehouses</span><p className="mt-1 text-base font-bold">{warehouses.length}</p></div>
          <div className="rounded-xl bg-[#FBF6ED] p-3"><span className="text-[#887A68]">Users</span><p className="mt-1 text-base font-bold">{employees.length}</p></div>
          <div className="rounded-xl bg-[#FBF6ED] p-3"><span className="text-[#887A68]">Collected Revenue</span><p className="mt-1 text-base font-bold">{formatCurrencyInr(payments.filter((p) => p.status === 'Successful').reduce((s, p) => s + p.amount, 0))}</p></div>
        </div>
      </div>
    </div>
  );
}

export function SuperAdminMonitoringView({
  metrics,
  warehouses,
  tenants,
}: {
  metrics: SuperAdminMonitorMetric[];
  warehouses: TenantWarehouse[];
  tenants: TenantAccount[];
}) {
  const highUtilWarehouses = warehouses.filter((w) => w.totalUnits / Math.max(1, w.capacityUnits) >= 0.85);
  const overdueTenants = tenants.filter((t) => t.paymentStatus === 'Overdue' || t.paymentStatus === 'Expired');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Platform Health &amp; Service Monitoring</h1>
        <p className="text-xs text-[#887A68]">Real-time microservice uptime, tenant isolation checks, and capacity alerts.</p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {metrics.map((m) => (
          <div key={m.id} className="flex items-center justify-between rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs">
            <div className="flex items-center gap-3">
              <Activity className={`h-5 w-5 ${m.status === 'Operational' ? 'text-[#829779]' : 'text-amber-600'}`} />
              <div>
                <p className="text-xs font-bold text-[#493722]">{m.service}</p>
                <p className="text-[11px] text-[#887A68]">{m.region} · Latency: {m.latencyMs}ms · {m.lastChecked}</p>
              </div>
            </div>
            <div className="text-right">
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${m.status === 'Operational' ? 'bg-[#829779]/15 text-[#5C6F54]' : 'bg-amber-100 text-amber-800'}`}>{m.status}</span>
              <p className="mt-1 text-[11px] font-semibold text-[#493722]">{m.uptimePct}% uptime</p>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs text-xs space-y-2">
        <h3 className="font-bold text-[#493722]">Active Threshold Alerts</h3>
        <p className="text-[#887A68]">High-utilization warehouses (&ge;85%): <strong className="text-[#493722]">{highUtilWarehouses.length}</strong> · Overdue/Expired billing tenants: <strong className="text-[#493722]">{overdueTenants.length}</strong></p>
      </div>
    </div>
  );
}

export function SuperAdminNotificationsView({
  announcements,
  tenants,
  onPublishAnnouncement,
}: {
  announcements: SaasAnnouncement[];
  tenants: TenantAccount[];
  onPublishAnnouncement: (input: { title: string; audience: SaasAnnouncement['audience']; message: string }) => void;
}) {
  return (
    <SuperAdminNotificationsPanel
      announcements={announcements}
      tenants={tenants}
      onPublishAnnouncement={onPublishAnnouncement}
    />
  );
}
