'use client';

import React, { useMemo, useState } from 'react';
import { Eye, Lock, Plus, ShieldCheck, UserCheck, UserX, X } from 'lucide-react';
import type { TenantAccount, TenantEmployee, TenantWarehouse } from '../../types/saas';
import type { OwnerConfirmAction, PermissionModuleKey, SuperAdminRoleMatrix } from '../../types/superAdmin';

export function SuperAdminWarehousesView({
  warehouses,
  tenants,
  globalSearch,
  onToggleWarehouseStatus,
  onAskConfirm,
}: {
  warehouses: TenantWarehouse[];
  tenants: TenantAccount[];
  globalSearch: string;
  onToggleWarehouseStatus: (id: string, nextStatus: TenantWarehouse['status']) => void;
  onAskConfirm: (action: OwnerConfirmAction) => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedWh, setSelectedWh] = useState<TenantWarehouse | null>(null);

  const tenantMap = useMemo(() => new Map(tenants.map((t) => [t.id, t])), [tenants]);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return warehouses.filter((w) => {
      if (statusFilter !== 'All' && w.status !== statusFilter) return false;
      if (!q) return true;
      const ownerName = tenantMap.get(w.tenantId)?.businessName.toLowerCase() ?? '';
      return w.name.toLowerCase().includes(q) || w.code.toLowerCase().includes(q) || w.city.toLowerCase().includes(q) || ownerName.includes(q);
    });
  }, [warehouses, search, globalSearch, statusFilter, tenantMap]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Platform Warehouses (Monitoring)</h1>
        <p className="text-xs text-[#887A68]">Inspect warehouse status, owner linkage, and capacity. Operational stock edits are restricted to tenant portals.</p>
      </div>

      <div className="flex flex-wrap gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search warehouse name, code, city, or owner..." className="flex-1 min-w-[200px] rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs">
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Under Maintenance">Under Maintenance</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">Warehouse</th><th className="px-4 py-3">Owner</th><th className="px-4 py-3">Location</th><th className="px-4 py-3 text-right">Employees</th><th className="px-4 py-3 text-right">Utilization</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((w) => {
              const owner = tenantMap.get(w.tenantId);
              const util = Math.min(100, Math.round((w.totalUnits / Math.max(1, w.capacityUnits)) * 100));
              return (
                <tr key={w.id} className="hover:bg-[#FBF6ED]/60">
                  <td className="px-4 py-3"><p className="font-semibold text-[#493722]">{w.name}</p><p className="font-mono text-[10px] text-[#887A68]">{w.code}</p></td>
                  <td className="px-4 py-3 text-[#493722]">{owner?.businessName ?? w.tenantId}</td>
                  <td className="px-4 py-3 text-[#887A68]">{w.city}, {w.state}</td>
                  <td className="px-4 py-3 text-right font-semibold">{w.employeeCount}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#493722]">{util}%</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${w.status === 'Active' ? 'bg-[#829779]/15 text-[#5C6F54]' : 'bg-amber-100 text-amber-800'}`}>{w.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button type="button" onClick={() => setSelectedWh(w)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#EFE2CC]" title="Inspect Details"><Eye className="h-3.5 w-3.5" /></button>
                      {w.status === 'Active' ? (
                        <button type="button" onClick={() => onAskConfirm({ title: 'Suspend Warehouse', message: `Deactivate ${w.name}?`, confirmLabel: 'Deactivate', danger: true, onConfirm: () => onToggleWarehouseStatus(w.id, 'Inactive') })} className="rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50">Suspend</button>
                      ) : (
                        <button type="button" onClick={() => onToggleWarehouseStatus(w.id, 'Active')} className="rounded-lg bg-[#829779] px-2 py-1 text-[11px] font-semibold text-white">Activate</button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedWh && (
        <div className="rounded-2xl border border-[#E5C98E] bg-white p-5 shadow-sm space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#493722]">{selectedWh.name} ({selectedWh.code})</h3>
            <button type="button" onClick={() => setSelectedWh(null)} className="text-[#887A68]"><X className="h-4 w-4" /></button>
          </div>
          <p className="text-[#887A68]">Address: {selectedWh.address}, {selectedWh.city}, {selectedWh.state} · Owner: {tenantMap.get(selectedWh.tenantId)?.businessName} ({tenantMap.get(selectedWh.tenantId)?.ownerPhone})</p>
          <p className="text-[#493722]">Zones: <strong>{selectedWh.zonesCount}</strong> · SKUs Tracked: <strong>{selectedWh.productCount}</strong> · Read-only capacity: <strong>{selectedWh.totalUnits} / {selectedWh.capacityUnits} units</strong></p>
        </div>
      )}
    </div>
  );
}

export function SuperAdminUsersView({
  employees,
  tenants,
  globalSearch,
  onToggleUserStatus,
}: {
  employees: TenantEmployee[];
  tenants: TenantAccount[];
  globalSearch: string;
  onToggleUserStatus: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<TenantEmployee | null>(null);
  const tenantMap = useMemo(() => new Map(tenants.map((t) => [t.id, t.businessName])), [tenants]);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return employees.filter((e) => {
      if (e.roleName !== 'Warehouse Owner') return false;
      if (!q) return true;
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (tenantMap.get(e.tenantId) ?? '').toLowerCase().includes(q)
      );
    });
  }, [employees, search, globalSearch, tenantMap]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#2B1E12]">Warehouse Owner Accounts</h1>
        <p className="text-xs text-[#7A634A]">Showing Warehouse Owner accounts only. Tenant staff are managed inside each owner&apos;s workspace.</p>
      </div>
      <div className="flex flex-wrap gap-2.5 rounded-2xl border border-[#EFE3CF] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search warehouse owner name, email, or business..." className="flex-1 min-w-[200px] rounded-xl border border-[#E8D8BC] bg-[#FBF6EC] px-3 py-1.5 text-xs text-[#2B1E12] focus:border-[#C89238] focus:bg-white focus:outline-none" />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Tenant</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Warehouse Scope</th><th className="px-4 py-3">Last Login</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-[#FBF6ED]/60">
                <td className="px-4 py-3"><p className="font-semibold text-[#493722]">{u.fullName}</p><p className="text-[11px] text-[#887A68]">{u.email}</p></td>
                <td className="px-4 py-3 text-[#493722]">{tenantMap.get(u.tenantId) ?? u.tenantId}</td>
                <td className="px-4 py-3 font-medium text-[#493722]">{u.roleName}</td>
                <td className="px-4 py-3 text-[#887A68]">{u.allWarehouses ? 'All Tenant Warehouses' : `${u.assignedWarehouseIds.length} Assigned`}</td>
                <td className="px-4 py-3 text-[#887A68]">{u.lastLogin}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${u.status === 'Active' ? 'bg-[#829779]/15 text-[#5C6F54]' : 'bg-slate-100 text-slate-600'}`}>{u.status}</span></td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <button type="button" onClick={() => setSelectedUser(u)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#EFE2CC]" title="Profile"><Eye className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => onToggleUserStatus(u.id)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#EFE2CC]" title={u.status === 'Active' ? 'Deactivate' : 'Activate'}>
                      {u.status === 'Active' ? <UserX className="h-3.5 w-3.5 text-rose-600" /> : <UserCheck className="h-3.5 w-3.5 text-[#829779]" />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedUser && (
        <div className="rounded-2xl border border-[#E5C98E] bg-white p-4 text-xs shadow-sm flex items-center justify-between">
          <div>
            <p className="font-bold text-[#493722]">{selectedUser.fullName} — {selectedUser.roleName}</p>
            <p className="text-[#887A68]">Phone: {selectedUser.phone} · Created: {selectedUser.createdAt} · Last Login: {selectedUser.lastLogin}</p>
          </div>
          <button type="button" onClick={() => setSelectedUser(null)} className="text-[#887A68]"><X className="h-4 w-4" /></button>
        </div>
      )}
    </div>
  );
}

export function SuperAdminRolesView({
  roles,
  onTogglePermission,
  onCreateRole,
}: {
  roles: SuperAdminRoleMatrix[];
  onTogglePermission: (roleId: string, moduleKey: PermissionModuleKey, action: 'read' | 'create' | 'update' | 'delete') => void;
  onCreateRole: (name: string, description: string, scope: SuperAdminRoleMatrix['warehouseScope']) => void;
}) {
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id ?? '');
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [scope, setScope] = useState<SuperAdminRoleMatrix['warehouseScope']>('Tenant Warehouses');

  const activeRole = roles.find((r) => r.id === selectedRoleId) ?? roles[0];
  const moduleKeys = Object.keys(activeRole.permissions) as PermissionModuleKey[];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    if (newRoleName.toLowerCase().includes('super admin')) return;
    onCreateRole(newRoleName.trim(), newRoleDesc.trim() || 'Custom tenant role', scope);
    setNewRoleName('');
    setNewRoleDesc('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Roles &amp; Permission Matrix</h1>
        <p className="text-xs text-[#887A68]">Configure CRUD &amp; module-level access. Super Admin privileges are system-locked and cannot be assigned to ordinary users.</p>
      </div>

      <form onSubmit={handleCreate} className="flex flex-wrap gap-2 rounded-2xl border border-[#EDE3D4] bg-white p-3">
        <input value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} placeholder="New Role Name (e.g. Regional Supervisor)" className="flex-1 min-w-[180px] rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs" required />
        <input value={newRoleDesc} onChange={(e) => setNewRoleDesc(e.target.value)} placeholder="Description" className="flex-1 min-w-[180px] rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs" />
        <select value={scope} onChange={(e) => setScope(e.target.value as SuperAdminRoleMatrix['warehouseScope'])} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs">
          <option value="Tenant Warehouses">Tenant Warehouses</option>
          <option value="Assigned Warehouse Only">Assigned Warehouse Only</option>
        </select>
        <button type="submit" className="inline-flex items-center gap-1 rounded-xl bg-[#C99A45] px-4 py-1.5 text-xs font-semibold text-white"><Plus className="h-3.5 w-3.5" /> Add Role</button>
      </form>

      <div className="flex flex-wrap gap-2">
        {roles.map((r) => (
          <button key={r.id} type="button" onClick={() => setSelectedRoleId(r.id)} className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${activeRole.id === r.id ? 'border-[#C99A45] bg-[#EFE2CC] text-[#493722]' : 'border-[#EDE3D4] bg-white text-[#887A68]'}`}>
            {r.isSystemLocked ? <Lock className="h-3 w-3 text-[#C99A45]" /> : <ShieldCheck className="h-3 w-3 text-[#829779]" />}
            {r.name}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#493722]">{activeRole.name}</h3>
            <p className="text-xs text-[#887A68]">{activeRole.description} · Scope: <strong>{activeRole.warehouseScope}</strong></p>
          </div>
          {activeRole.isSystemLocked && <span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[10px] font-bold text-[#493722]">System Locked</span>}
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-3 py-2">Module</th><th className="px-3 py-2 text-center">Read</th><th className="px-3 py-2 text-center">Create</th><th className="px-3 py-2 text-center">Update</th><th className="px-3 py-2 text-center">Delete</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {moduleKeys.map((mod) => {
              const p = activeRole.permissions[mod];
              const lockedSuperOnly = !activeRole.isSystemLocked && (mod === 'owners' || mod === 'billing');
              return (
                <tr key={mod}>
                  <td className="px-3 py-2 font-semibold capitalize text-[#493722]">{mod}</td>
                  {(['read', 'create', 'update', 'delete'] as const).map((act) => (
                    <td key={act} className="px-3 py-2 text-center">
                      <input
                        type="checkbox"
                        disabled={activeRole.isSystemLocked || lockedSuperOnly}
                        checked={p[act]}
                        onChange={() => onTogglePermission(activeRole.id, mod, act)}
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
