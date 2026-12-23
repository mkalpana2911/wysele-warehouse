import { useMemo, useState } from 'react';
import {
  Building2,
  Edit3,
  Eye,
  MapPin,
  Power,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  UserRole,
  WarehouseRecord,
  WarehouseStatus,
} from '../../types/warehouses';

interface WarehouseListingProps {
  warehouses: WarehouseRecord[];
  globalSearch: string;
  role: UserRole;
  assignedWarehouseId: string;
  onViewDetails: (warehouse: WarehouseRecord) => void;
  onEditWarehouse: (warehouse: WarehouseRecord) => void;
  onToggleStatus: (warehouse: WarehouseRecord) => void;
}

const STATUS_BADGE: Record<WarehouseStatus, string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Operational: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Inactive: 'border-slate-200 bg-slate-100 text-slate-600',
  Maintenance: 'border-amber-200 bg-amber-50 text-amber-700',
};

export function WarehouseListing({
  warehouses,
  globalSearch,
  role,
  assignedWarehouseId,
  onViewDetails,
  onEditWarehouse,
  onToggleStatus,
}: WarehouseListingProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | WarehouseStatus>(
    'All'
  );

  const canMutateWarehouse =
    role === 'Administrator' || role === 'Fulfilment Manager';
  const isOperator = role === 'Warehouse Operator';

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredWarehouses = useMemo(() => {
    return warehouses.filter((wh) => {
      if (isOperator && wh.id !== assignedWarehouseId) {
        return false;
      }
      if (statusFilter !== 'All' && wh.status !== statusFilter) {
        return false;
      }
      if (!effectiveQuery) return true;
      return (
        wh.name.toLowerCase().includes(effectiveQuery) ||
        wh.code.toLowerCase().includes(effectiveQuery) ||
        wh.city.toLowerCase().includes(effectiveQuery) ||
        wh.state.toLowerCase().includes(effectiveQuery) ||
        wh.manager.toLowerCase().includes(effectiveQuery)
      );
    });
  }, [
    warehouses,
    isOperator,
    assignedWarehouseId,
    statusFilter,
    effectiveQuery,
  ]);

  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search warehouse name, code, city, manager..."
            aria-label="Search warehouses"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear warehouse search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Operational', 'Maintenance', 'Inactive'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
      </div>

      {/* Cards Grid */}
      {filteredWarehouses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <Building2 className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-900">
            No warehouses match your filters
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try adjusting the search query or status filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredWarehouses.map((wh) => {
            const utilizationPct =
              wh.capacityUnits > 0
                ? Math.min(
                    100,
                    Math.round((wh.totalUnits / wh.capacityUnits) * 100)
                  )
                : 0;

            return (
              <div
                key={wh.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 truncate">
                          {wh.name}
                        </h3>
                      </div>
                      <span className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                        {wh.code}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium shrink-0 ${
                        STATUS_BADGE[wh.status]
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          wh.status === 'Operational'
                            ? 'bg-emerald-500'
                            : wh.status === 'Maintenance'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                        }`}
                      />
                      {wh.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {wh.city}, {wh.state}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <UserCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>
                        Manager:{' '}
                        <strong className="font-medium text-slate-900">
                          {wh.manager}
                        </strong>
                      </span>
                    </p>
                  </div>

                  {/* Stock Strip */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center">
                    <div>
                      <p className="text-[11px] text-slate-500">Total Stock</p>
                      <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                        {wh.totalUnits.toLocaleString()}
                      </p>
                    </div>
                    <div className="border-x border-slate-200">
                      <p className="text-[11px] text-slate-500">Available</p>
                      <p className="mt-0.5 text-sm font-bold text-indigo-600 tabular-nums">
                        {wh.availableUnits.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Reserved</p>
                      <p className="mt-0.5 text-sm font-bold text-sky-600 tabular-nums">
                        {wh.reservedUnits.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Utilization Progress */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-600 font-medium">
                        Stock Utilization
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {utilizationPct}% ({wh.totalUnits.toLocaleString()} /{' '}
                        {wh.capacityUnits.toLocaleString()})
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${utilizationPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => onViewDetails(wh)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View Details</span>
                  </button>

                  {canMutateWarehouse && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditWarehouse(wh)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                        title="Edit warehouse"
                        aria-label={`Edit ${wh.name}`}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStatus(wh)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600 cursor-pointer"
                        title={
                          wh.status === 'Operational'
                            ? 'Deactivate warehouse'
                            : 'Activate warehouse'
                        }
                        aria-label={
                          wh.status === 'Operational'
                            ? `Deactivate ${wh.name}`
                            : `Activate ${wh.name}`
                        }
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
