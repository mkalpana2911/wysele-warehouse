'use client';

import { useMemo, useState } from 'react';
import {
  Building2,
  Eye,
  Search,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import type {
  TenantAccount,
  TenantEmployee,
  TenantWarehouse,
} from '../../types/saas';

export { SaasSubscriptionsAndPaymentsView } from './SaasSubscriptionsAndPaymentsView';

interface WarehousesViewProps {
  tenants: TenantAccount[];
  warehouses: TenantWarehouse[];
  globalSearch: string;
}

export function SaasWarehousesOverview({
  tenants,
  warehouses,
  globalSearch,
}: WarehousesViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedWh, setSelectedWh] = useState<TenantWarehouse | null>(null);

  const query = (search || globalSearch).trim().toLowerCase();
  const filtered = useMemo(
    () =>
      warehouses.filter((w) => {
        if (statusFilter !== 'All' && w.status !== statusFilter) return false;
        if (!query) return true;
        const owner = tenants.find((t) => t.id === w.tenantId);
        return (
          w.name.toLowerCase().includes(query) ||
          w.code.toLowerCase().includes(query) ||
          w.city.toLowerCase().includes(query) ||
          w.state.toLowerCase().includes(query) ||
          (owner?.businessName.toLowerCase().includes(query) ?? false)
        );
      }),
    [warehouses, tenants, statusFilter, query]
  );

  const totalCapacity = warehouses.reduce((s, w) => s + w.capacityUnits, 0);
  const totalProducts = warehouses.reduce((s, w) => s + w.productCount, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Warehouses', value: warehouses.length },
          {
            label: 'Active Facilities',
            value: warehouses.filter((w) => w.status === 'Active').length,
          },
          { label: 'Products Stored', value: totalProducts.toLocaleString() },
          {
            label: 'Total Capacity (Units)',
            value: totalCapacity.toLocaleString(),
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

      <section className="overflow-hidden rounded-xl border border-[#E5E0D5] bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Warehouse className="h-4 w-4 text-[#101B2D]" />
            <h2 className="text-sm font-bold text-[#101B2D]">
              Platform-Wide Warehouse Network ({filtered.length})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search owner, city, code..."
                className="h-8 w-full rounded-lg border border-slate-200 pl-8 pr-3 text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs font-medium"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Under Maintenance">Under Maintenance</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F3EE] text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3">Owner Tenant</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Products</th>
                <th className="px-4 py-3">Employees</th>
                <th className="px-4 py-3">Utilization</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((w) => {
                const owner = tenants.find((t) => t.id === w.tenantId);
                const util = Math.min(
                  100,
                  Math.round((w.totalUnits / w.capacityUnits) * 100)
                );
                return (
                  <tr key={w.id} className="hover:bg-[#F5F3EE]/40">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#101B2D]">{w.name}</p>
                      <p className="font-mono text-[10px] text-slate-400">
                        {w.code}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#233A56]">
                      {owner?.businessName ?? w.tenantId}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {w.city}, {w.state}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {w.productCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {w.employeeCount}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full bg-[#101B2D]"
                            style={{ width: `${util}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold tabular-nums">
                          {util}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {w.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedWh(w)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#101B2D] hover:bg-slate-50"
                      >
                        <Eye className="h-3 w-3" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {selectedWh && (
        <div
          onClick={() => setSelectedWh(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6 text-xs shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-[#101B2D]">
                  {selectedWh.name}
                </h3>
                <p className="font-mono text-[11px] text-slate-500">
                  {selectedWh.code} &middot;{' '}
                  {tenants.find((t) => t.id === selectedWh.tenantId)?.businessName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWh(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-[#101B2D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-slate-600">{selectedWh.address}</p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-lg bg-[#F5F3EE] p-3">
                <p className="text-slate-500">Storage Capacity</p>
                <p className="mt-1 font-bold text-[#101B2D]">
                  {selectedWh.capacityUnits.toLocaleString()} units
                </p>
              </div>
              <div className="rounded-lg bg-[#F5F3EE] p-3">
                <p className="text-slate-500">Assigned Staff</p>
                <p className="mt-1 font-bold text-[#101B2D]">
                  {selectedWh.employeeCount} employees
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface EmployeesViewProps {
  tenants: TenantAccount[];
  employees: TenantEmployee[];
  warehouses: TenantWarehouse[];
  globalSearch: string;
}

export function SaasEmployeesOverview({
  tenants,
  employees,
  warehouses,
  globalSearch,
}: EmployeesViewProps) {
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedEmp, setSelectedEmp] = useState<TenantEmployee | null>(null);

  const q = globalSearch.trim().toLowerCase();
  const roles = Array.from(new Set(employees.map((e) => e.roleName)));

  const filtered = useMemo(
    () =>
      employees.filter((e) => {
        if (ownerFilter !== 'All' && e.tenantId !== ownerFilter) return false;
        if (roleFilter !== 'All' && e.roleName !== roleFilter) return false;
        if (!q) return true;
        return (
          e.fullName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.roleName.toLowerCase().includes(q)
        );
      }),
    [employees, ownerFilter, roleFilter, q]
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Platform Employees', value: employees.length },
          {
            label: 'Active Accounts',
            value: employees.filter((e) => e.status === 'Active').length,
          },
          {
            label: 'Inactive / Invited',
            value: employees.filter((e) => e.status !== 'Active').length,
          },
          { label: 'Distinct Roles', value: roles.length },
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

      <div className="grid gap-3 md:grid-cols-3">
        {tenants.map((t) => {
          const tenantEmps = employees.filter((e) => e.tenantId === t.id);
          return (
            <div
              key={t.id}
              className="rounded-xl border border-[#E5E0D5] bg-white p-4 text-xs shadow-2xs"
            >
              <div className="flex items-center justify-between font-bold text-[#101B2D]">
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[#D6B779]" />
                  {t.businessName}
                </span>
                <span>{tenantEmps.length} staff</span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                {Array.from(new Set(tenantEmps.map((e) => e.roleName))).join(
                  ' · '
                ) || 'No employees yet'}
              </p>
            </div>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-xl border border-[#E5E0D5] bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#101B2D]" />
            <h2 className="text-sm font-bold text-[#101B2D]">
              Platform Employee Directory ({filtered.length})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs font-medium"
            >
              <option value="All">All Owners</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.businessName}
                </option>
              ))}
            </select>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs font-medium"
            >
              <option value="All">All Roles</option>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F3EE] text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Tenant Business</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Last Login</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((emp) => {
                const owner = tenants.find((t) => t.id === emp.tenantId);
                return (
                  <tr key={emp.id} className="hover:bg-[#F5F3EE]/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#101B2D]">
                        {emp.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500">{emp.email}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#233A56]">
                      {owner?.businessName ?? emp.tenantId}
                    </td>
                    <td className="px-4 py-3">{emp.roleName}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          emp.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 tabular-nums">
                      {emp.createdAt}
                    </td>
                    <td className="px-4 py-3 text-slate-500 tabular-nums">
                      {emp.lastLogin}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedEmp(emp)}
                        className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#101B2D]"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {selectedEmp && (
        <div
          onClick={() => setSelectedEmp(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6 text-xs shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-[#101B2D]">
                  {selectedEmp.fullName}
                </h3>
                <p className="text-slate-500">
                  {selectedEmp.roleName} &middot; {selectedEmp.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEmp(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-[#101B2D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1 rounded-lg bg-[#F5F3EE] p-3">
              <p>
                <strong>Phone:</strong> {selectedEmp.phone}
              </p>
              <p>
                <strong>Assigned Warehouses:</strong>{' '}
                {selectedEmp.allWarehouses
                  ? 'All Tenant Warehouses'
                  : selectedEmp.assignedWarehouseIds
                      .map(
                        (id) => warehouses.find((w) => w.id === id)?.name ?? id
                      )
                      .join(', ')}
              </p>
              <p>
                <strong>Last Login:</strong> {selectedEmp.lastLogin}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
