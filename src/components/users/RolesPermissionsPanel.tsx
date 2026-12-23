import { Check, Lock, Minus, Shield } from 'lucide-react';
import {
  ROLE_DESCRIPTIONS,
  ROLE_PERMISSION_MATRIX,
} from '../../data/mockUsersData';
import type { PermissionAction, SystemRole } from '../../types/users';

const ROLES: SystemRole[] = [
  'Admin',
  'Fulfilment Manager',
  'Warehouse Operator',
  'Auditor',
  'Customer',
];

const ALL_ACTIONS: PermissionAction[] = [
  'View',
  'Create',
  'Edit',
  'Delete',
  'Approve',
  'Export',
  'Manage Access',
];

export function RolesPermissionsPanel() {
  return (
    <div className="space-y-6">
      {/* 5 Role Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        {ROLES.map((role) => (
          <div
            key={role}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-indigo-600 shrink-0" />
                <h4 className="text-xs font-bold text-slate-900">{role}</h4>
              </div>
              <p className="mt-2 text-[11px] text-slate-600 leading-relaxed">
                {ROLE_DESCRIPTIONS[role].summary}
              </p>
            </div>
            <p className="mt-3 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
              <strong>Restrictions:</strong>{' '}
              {ROLE_DESCRIPTIONS[role].restrictions}
            </p>
          </div>
        ))}
      </div>

      {/* Permission Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              System Roles &amp; Permission Matrix
            </h3>
            <p className="text-xs text-slate-500">
              Built-in RBAC policy matrix across all 12 StockFlow modules
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 self-start sm:self-auto">
            <Lock className="h-3 w-3" />
            Built-in Role Definitions (Read-Only)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Module</th>
                {ROLES.map((role) => (
                  <th key={role} className="px-4 py-3">
                    {role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ROLE_PERMISSION_MATRIX.map((row) => (
                <tr key={row.module} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                    {row.module}
                  </td>
                  {ROLES.map((role) => {
                    const allowed = row.permissionsByRole[role];
                    return (
                      <td key={role} className="px-4 py-3">
                        {allowed.length === 0 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Minus className="h-3 w-3" />
                            Restricted
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {ALL_ACTIONS.filter((act) =>
                              allowed.includes(act)
                            ).map((act) => (
                              <span
                                key={act}
                                className="inline-flex items-center gap-0.5 rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700"
                              >
                                <Check className="h-2.5 w-2.5" />
                                {act}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
