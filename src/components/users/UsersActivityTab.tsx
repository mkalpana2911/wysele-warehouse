import { Bell } from 'lucide-react';
import type { AuditLogEntry } from '../../types/audit';
import type { SystemUser } from '../../types/users';
import type { WarehouseRecord } from '../../types/warehouses';

export function exportUsersCsv(
  records: SystemUser[],
  warehouses: WarehouseRecord[]
) {
  const whCode: Record<string, string> = {};
  for (const w of warehouses) whCode[w.id] = w.code;

  const header = [
    'User ID',
    'Employee ID',
    'Full Name',
    'Email',
    'Phone',
    'Role',
    'Assigned Warehouses',
    'Status',
    'Last Login',
    'Created Date',
  ].join(',');

  const rows = records.map((u) =>
    [
      u.id,
      u.employeeId,
      `"${u.fullName}"`,
      u.email,
      `"${u.phone}"`,
      u.role,
      `"${
        u.role === 'Customer'
          ? 'N/A'
          : u.allWarehousesAccess
            ? 'All Warehouses'
            : u.assignedWarehouseIds.map((id) => whCode[id] ?? id).join('; ')
      }"`,
      u.status,
      `"${u.lastLogin}"`,
      `"${u.createdDate}"`,
    ].join(',')
  );

  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `stockflow-users-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface UserEventNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
}

export function UsersActivityTab({
  userNotifications,
  userActivityLogs,
  activitySearch,
  onActivitySearchChange,
  activityActionFilter,
  onActivityActionFilterChange,
}: {
  userNotifications: UserEventNotification[];
  userActivityLogs: AuditLogEntry[];
  activitySearch: string;
  onActivitySearchChange: (v: string) => void;
  activityActionFilter: string;
  onActivityActionFilterChange: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Bell className="h-4 w-4 text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-900">
            User Management Notifications
          </h3>
        </div>
        <ul className="divide-y divide-slate-100 text-xs">
          {userNotifications.map((n) => (
            <li key={n.id} className="py-2.5 first:pt-0 last:pb-0">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-900">{n.title}</span>
                <span className="text-[11px] text-slate-400">{n.timestamp}</span>
              </div>
              <p className="mt-0.5 text-slate-600">{n.detail}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            User Activity History
          </h3>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={activitySearch}
              onChange={(e) => onActivitySearchChange(e.target.value)}
              placeholder="Search activity, user, ID..."
              className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={activityActionFilter}
              onChange={(e) => onActivityActionFilterChange(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Actions</option>
              {Array.from(new Set(userActivityLogs.map((l) => l.action))).map(
                (act) => (
                  <option key={act} value={act}>
                    {act}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3 py-2">Activity ID</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Affected User / ID</th>
                <th className="px-3 py-2">Performed By</th>
                <th className="px-3 py-2">Date &amp; Time</th>
                <th className="px-3 py-2">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {userActivityLogs
                .filter((evt) => {
                  if (
                    activityActionFilter !== 'All' &&
                    evt.action !== activityActionFilter
                  ) {
                    return false;
                  }
                  const q = activitySearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    evt.id.toLowerCase().includes(q) ||
                    evt.action.toLowerCase().includes(q) ||
                    evt.entityId.toLowerCase().includes(q) ||
                    evt.username.toLowerCase().includes(q) ||
                    evt.description.toLowerCase().includes(q)
                  );
                })
                .map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-50/80">
                    <td className="px-3 py-2.5 font-mono text-[11px] text-indigo-600">
                      {evt.id}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">
                      {evt.action}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-slate-700">
                      {evt.entityId}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {evt.username}
                    </td>
                    <td className="px-3 py-2.5 text-[11px] text-slate-500 tabular-nums">
                      {evt.timestamp}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {evt.description}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
