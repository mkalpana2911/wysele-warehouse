import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  PackageOpen,
  Power,
  Search,
  X,
} from 'lucide-react';
import type { SystemUser } from '../../types/users';
import type {
  UserRole,
  WarehouseRecord,
  WarehouseStatus,
} from '../../types/warehouses';

interface WarehouseDirectoryTableProps {
  warehouses: WarehouseRecord[];
  users: SystemUser[];
  globalSearch: string;
  role: UserRole;
  assignedWarehouseId: string;
  onViewDetails: (warehouse: WarehouseRecord) => void;
  onEditWarehouse: (warehouse: WarehouseRecord) => void;
  onRequestStatusChange: (warehouse: WarehouseRecord) => void;
}

const STATUS_BADGE: Record<WarehouseStatus, string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Operational: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Inactive: 'border-slate-200 bg-slate-100 text-slate-600',
  Maintenance: 'border-amber-200 bg-amber-50 text-amber-700',
};

type SortField = 'name' | 'code' | 'city' | 'capacityUnits';
const PAGE_SIZE = 6;

export function WarehouseDirectoryTable({
  warehouses,
  users,
  globalSearch,
  role,
  assignedWarehouseId,
  onViewDetails,
  onEditWarehouse,
  onRequestStatusChange,
}: WarehouseDirectoryTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | WarehouseStatus>(
    'All'
  );
  const [cityFilter, setCityFilter] = useState('All');
  const [sortField, setSortField] = useState<SortField>('code');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  const canMutate = role === 'Administrator' || role === 'Fulfilment Manager';
  const isOperator = role === 'Warehouse Operator';

  const cities = useMemo(
    () => [
      'All',
      ...Array.from(new Set(warehouses.map((w) => w.city))).sort(),
    ],
    [warehouses]
  );

  const operatorCountByWh = useMemo(() => {
    const map: Record<string, number> = {};
    for (const u of users) {
      if (u.role !== 'Warehouse Operator') continue;
      for (const whId of u.assignedWarehouseIds) {
        map[whId] = (map[whId] ?? 0) + 1;
      }
    }
    return map;
  }, [users]);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = warehouses.filter((wh) => {
      if (isOperator && wh.id !== assignedWarehouseId) return false;
      if (statusFilter !== 'All' && wh.status !== statusFilter) return false;
      if (cityFilter !== 'All' && wh.city !== cityFilter) return false;
      if (!effectiveQuery) return true;
      return (
        wh.name.toLowerCase().includes(effectiveQuery) ||
        wh.code.toLowerCase().includes(effectiveQuery) ||
        wh.city.toLowerCase().includes(effectiveQuery)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'capacityUnits') {
        cmp = a.capacityUnits - b.capacityUnits;
      } else {
        cmp = a[sortField].localeCompare(b[sortField]);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    warehouses,
    isOperator,
    assignedWarehouseId,
    statusFilter,
    cityFilter,
    effectiveQuery,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search warehouse name or code..."
            aria-label="Search warehouses"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCurrentPage(1);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'All' | WarehouseStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            value={cityFilter}
            onChange={(e) => {
              setCityFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by city"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Cities' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Warehouse ID</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('code')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Code</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('name')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Warehouse Name</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('city')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>City</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">State</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-center">Operators</th>
              <th className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('capacityUnits')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Storage Capacity</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-12 text-center">
                  <PackageOpen className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-slate-900">
                    No warehouses match your filters
                  </p>
                </td>
              </tr>
            ) : (
              paginated.map((wh) => (
                <tr key={wh.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">
                    {wh.id}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                    {wh.code}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails(wh)}
                      className="hover:text-indigo-600 cursor-pointer"
                    >
                      {wh.name}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                    {wh.city}
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {wh.state}
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {wh.type}
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums">
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-100 px-1.5 text-[11px] font-semibold text-slate-700">
                      {operatorCountByWh[wh.id] ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {wh.capacityUnits.toLocaleString()} {wh.capacityUnit}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE[wh.status]
                      }`}
                    >
                      {wh.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onViewDetails(wh)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                        title="View details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {canMutate && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditWarehouse(wh)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                            title="Edit warehouse"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestStatusChange(wh)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600 cursor-pointer"
                            title="Change warehouse status"
                          >
                            <Power className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500 tabular-nums">
          Showing{' '}
          <span className="font-medium text-slate-900">
            {filteredAndSorted.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
          </span>{' '}
          to{' '}
          <span className="font-medium text-slate-900">
            {Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)}
          </span>{' '}
          of{' '}
          <span className="font-medium text-slate-900">
            {filteredAndSorted.length}
          </span>{' '}
          warehouses
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setCurrentPage(page)}
              className={`h-7 w-7 rounded-md text-xs font-medium tabular-nums cursor-pointer ${
                safePage === page
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
