import { useMemo, useState } from 'react';
import { MapPin, Plus, Search, Trash2, UserCheck, X } from 'lucide-react';
import type { SystemUser } from '../../types/users';
import type { UserRole, WarehouseRecord } from '../../types/warehouses';

interface OperatorAssignmentsPanelProps {
  warehouses: WarehouseRecord[];
  users: SystemUser[];
  fixedWarehouseId?: string;
  role: UserRole;
  onAssignOperator: (userId: string, warehouseId: string) => void;
  onRemoveOperator: (userId: string, warehouseId: string) => void;
}

export function OperatorAssignmentsPanel({
  warehouses,
  users,
  fixedWarehouseId,
  role,
  onAssignOperator,
  onRemoveOperator,
}: OperatorAssignmentsPanelProps) {
  const [selectedWhId, setSelectedWhId] = useState(
    fixedWarehouseId ?? warehouses[0]?.id ?? 'wh-01'
  );
  const activeWhId = fixedWarehouseId ?? selectedWhId;
  const [search, setSearch] = useState('');
  const [selectedOperatorId, setSelectedOperatorId] = useState('');

  const isAdmin = role === 'Administrator';

  // Strictly Warehouse Operator role only
  const allOperators = useMemo(
    () => users.filter((u) => u.role === 'Warehouse Operator'),
    [users]
  );

  const assignedOperators = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allOperators.filter((op) => {
      if (!op.assignedWarehouseIds.includes(activeWhId)) return false;
      if (!q) return true;
      return (
        op.fullName.toLowerCase().includes(q) ||
        op.email.toLowerCase().includes(q) ||
        op.id.toLowerCase().includes(q)
      );
    });
  }, [allOperators, activeWhId, search]);

  const availableOperators = useMemo(() => {
    return allOperators.filter(
      (op) => !op.assignedWarehouseIds.includes(activeWhId)
    );
  }, [allOperators, activeWhId]);

  const targetOperatorId = availableOperators.some(
    (o) => o.id === selectedOperatorId
  )
    ? selectedOperatorId
    : availableOperators[0]?.id ?? '';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-indigo-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Warehouse Operator Assignments
            </h3>
            <p className="text-xs text-slate-500">
              Synced with User Management (only Warehouse Operator accounts can
              be assigned)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!fixedWarehouseId && (
            <select
              value={activeWhId}
              onChange={(e) => setSelectedWhId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
            >
              {warehouses.map((wh) => (
                <option key={wh.id} value={wh.id}>
                  {wh.code} – {wh.city}
                </option>
              ))}
            </select>
          )}

          <div className="relative w-52">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search operators..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-6 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {isAdmin && availableOperators.length > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center rounded-lg border border-slate-200 bg-slate-50 p-3">
          <select
            value={targetOperatorId}
            onChange={(e) => setSelectedOperatorId(e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
          >
            {availableOperators.map((op) => (
              <option key={op.id} value={op.id}>
                {op.fullName} ({op.email}) &middot; {op.id}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              if (targetOperatorId) {
                onAssignOperator(targetOperatorId, activeWhId);
              }
            }}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Assign Operator</span>
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-2.5">Operator</th>
              <th className="px-4 py-2.5">Employee ID</th>
              <th className="px-4 py-2.5">Email &amp; Phone</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Assigned Date</th>
              <th className="px-4 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {assignedOperators.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-xs text-slate-500"
                >
                  No Warehouse Operators assigned to this facility.
                </td>
              </tr>
            ) : (
              assignedOperators.map((op) => (
                <tr key={op.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">
                      {op.fullName}
                    </p>
                    <p className="font-mono text-[11px] text-indigo-600">
                      {op.id}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-700">
                    {op.employeeId}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-700">{op.email}</p>
                    <p className="text-[11px] text-slate-400">{op.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        op.status === 'Active'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {op.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-indigo-500" />
                      {op.assignmentDate}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => onRemoveOperator(op.id, activeWhId)}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Remove</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Read-only
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
