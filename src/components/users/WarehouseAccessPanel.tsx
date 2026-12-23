import { useMemo, useState } from 'react';
import { MapPin, Plus, Search, Trash2, X } from 'lucide-react';
import type { AuditLogEntry } from '../../types/audit';
import type { SystemRole, SystemUser } from '../../types/users';
import type { WarehouseRecord } from '../../types/warehouses';

interface WarehouseAccessPanelProps {
  users: SystemUser[];
  warehouses: WarehouseRecord[];
  auditLogs: AuditLogEntry[];
  currentRole: SystemRole;
  onAssignWarehouse: (userId: string, warehouseId: string) => void;
  onRemoveWarehouse: (userId: string, warehouseId: string) => void;
}

export function WarehouseAccessPanel({
  users,
  warehouses,
  auditLogs,
  currentRole,
  onAssignWarehouse,
  onRemoveWarehouse,
}: WarehouseAccessPanelProps) {
  const [selectedWarehouseId, setSelectedWarehouseId] = useState(
    warehouses[0]?.id ?? 'wh-01'
  );
  const [search, setSearch] = useState('');
  const [assignUserId, setAssignUserId] = useState(users[0]?.id ?? '');

  const isAdmin = currentRole === 'Admin';

  const internalUsers = useMemo(
    () => users.filter((u) => u.role !== 'Customer'),
    [users]
  );

  const assignedUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return internalUsers.filter((u) => {
      const hasWh =
        u.allWarehousesAccess ||
        u.assignedWarehouseIds.includes(selectedWarehouseId);
      if (!hasWh) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [internalUsers, selectedWarehouseId, search]);

  const unassignedUsers = useMemo(() => {
    return internalUsers.filter(
      (u) =>
        !u.allWarehousesAccess &&
        !u.assignedWarehouseIds.includes(selectedWarehouseId)
    );
  }, [internalUsers, selectedWarehouseId]);

  const warehouseCodeById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const wh of warehouses) {
      map[wh.id] = wh.code;
    }
    return map;
  }, [warehouses]);

  const accessHistory = useMemo(() => {
    return auditLogs.filter(
      (l) =>
        l.action === 'Warehouse Assigned' ||
        l.action === 'Warehouse Access Removed' ||
        l.category === 'User Management'
    );
  }, [auditLogs]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Warehouse Access Assignments
            </h3>
            <p className="text-xs text-slate-500">
              Assign or revoke facility-level access (Customers are excluded
              from internal warehouse access)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search assigned users..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-900"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={selectedWarehouseId}
              onChange={(e) => setSelectedWarehouseId(e.target.value)}
              aria-label="Select warehouse"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
            >
              {warehouses.map((wh) => (
                <option key={wh.id} value={wh.id}>
                  {wh.code} – {wh.city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isAdmin && unassignedUsers.length > 0 && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center rounded-lg border border-slate-200 bg-slate-50 p-3">
            <select
              value={
                unassignedUsers.some((u) => u.id === assignUserId)
                  ? assignUserId
                  : unassignedUsers[0].id
              }
              onChange={(e) => setAssignUserId(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
            >
              {unassignedUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName} ({u.role})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const targetId = unassignedUsers.some(
                  (u) => u.id === assignUserId
                )
                  ? assignUserId
                  : unassignedUsers[0].id;
                onAssignWarehouse(targetId, selectedWarehouseId);
              }}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Assign to Warehouse</span>
            </button>
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5">User Name</th>
                <th className="px-4 py-2.5">User ID</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Assigned Warehouses</th>
                <th className="px-4 py-2.5">Access Status</th>
                <th className="px-4 py-2.5">Assignment Date</th>
                <th className="px-4 py-2.5">Assigned By</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignedUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {user.fullName}
                  </td>
                  <td className="px-4 py-3 font-mono text-indigo-600">
                    {user.id}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{user.role}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <MapPin className="h-3 w-3 text-indigo-500" />
                      {user.allWarehousesAccess
                        ? 'All Warehouses'
                        : user.assignedWarehouseIds
                            .map((id) => warehouseCodeById[id] ?? id)
                            .join(', ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">{user.status}</td>
                  <td className="px-4 py-3 text-slate-500 tabular-nums">
                    {user.assignmentDate}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {user.assignedBy}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isAdmin && !user.allWarehousesAccess ? (
                      <button
                        type="button"
                        onClick={() =>
                          onRemoveWarehouse(user.id, selectedWarehouseId)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Remove</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        {user.allWarehousesAccess ? 'Global Role' : 'Read-only'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Warehouse Assignment History */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h3 className="text-sm font-semibold text-slate-900">
          Warehouse Assignment &amp; Access History
        </h3>
        <ul className="mt-3 divide-y divide-slate-100 text-xs">
          {accessHistory.slice(0, 8).map((entry) => (
            <li
              key={entry.id}
              className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <span className="font-semibold text-slate-900">
                  {entry.action}
                </span>{' '}
                <span className="text-slate-600">
                  &mdash; {entry.description}
                </span>
              </div>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {entry.timestamp}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
