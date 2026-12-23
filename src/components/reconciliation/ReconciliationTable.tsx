import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  PackageOpen,
  Search,
  X,
} from 'lucide-react';
import type {
  ReconciliationRole,
  ReconciliationSession,
  ReconciliationStatus,
} from '../../types/reconciliation';
import type { WarehouseRecord } from '../../types/warehouses';

interface ReconciliationTableProps {
  sessions: ReconciliationSession[];
  warehouses: WarehouseRecord[];
  globalSearch: string;
  role: ReconciliationRole;
  assignedWarehouseId: string;
  onViewDetails: (session: ReconciliationSession) => void;
}

const STATUS_BADGE: Record<ReconciliationStatus, string> = {
  Draft: 'border-slate-200 bg-slate-100 text-slate-600',
  Submitted: 'border-amber-200 bg-amber-50 text-amber-700',
  'Under Review': 'border-sky-200 bg-sky-50 text-sky-700',
  Approved: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Rejected: 'border-rose-200 bg-rose-50 text-rose-700',
  Adjusted: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

const PAGE_SIZE = 6;

export function ReconciliationTable({
  sessions,
  warehouses,
  globalSearch,
  role,
  assignedWarehouseId,
  onViewDetails,
}: ReconciliationTableProps) {
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<
    'All' | ReconciliationStatus
  >('All');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = sessions.filter((sess) => {
      if (
        role === 'Warehouse Operator' &&
        sess.warehouseId !== assignedWarehouseId
      ) {
        return false;
      }
      if (warehouseFilter !== 'All' && sess.warehouseId !== warehouseFilter) {
        return false;
      }
      if (statusFilter !== 'All' && sess.status !== statusFilter) {
        return false;
      }
      if (dateFilter && sess.createdDateIso !== dateFilter) {
        return false;
      }
      if (!effectiveQuery) return true;
      return (
        sess.id.toLowerCase().includes(effectiveQuery) ||
        sess.warehouseName.toLowerCase().includes(effectiveQuery) ||
        sess.createdBy.toLowerCase().includes(effectiveQuery) ||
        sess.items.some((i) => i.sku.toLowerCase().includes(effectiveQuery))
      );
    });

    return [...filtered].sort((a, b) => {
      const cmp =
        a.createdDateIso.localeCompare(b.createdDateIso) ||
        a.id.localeCompare(b.id);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    sessions,
    role,
    assignedWarehouseId,
    warehouseFilter,
    statusFilter,
    dateFilter,
    effectiveQuery,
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
            placeholder="Search ID, warehouse, user, SKU..."
            aria-label="Search reconciliation sessions"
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
            value={warehouseFilter}
            onChange={(e) => {
              setWarehouseFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by warehouse"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Warehouses</option>
            {warehouses.map((wh) => (
              <option key={wh.id} value={wh.id}>
                {wh.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'All' | ReconciliationStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter by session status"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Adjusted">Adjusted</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by reconciliation date"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Clear date
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Reconciliation ID</th>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3">Created By</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() =>
                    setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
                  }
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Reconciliation Date</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-center">SKUs Checked</th>
              <th className="px-4 py-3 text-center">Matched</th>
              <th className="px-4 py-3 text-center">Discrepancies</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center">
                  <PackageOpen className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-slate-900">
                    No reconciliation sessions found
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try adjusting your search or filter criteria.
                  </p>
                </td>
              </tr>
            ) : (
              paginated.map((sess) => (
                <tr
                  key={sess.id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails(sess)}
                      className="hover:underline cursor-pointer"
                    >
                      {sess.id}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                    {sess.warehouseName}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                    {sess.createdBy}
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                    {sess.createdDate}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold text-slate-900 tabular-nums">
                    {sess.items.length}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold text-emerald-600 tabular-nums">
                    {sess.matchedCount}
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums">
                    <span
                      className={`font-semibold ${
                        sess.discrepancyCount > 0
                          ? 'text-amber-600'
                          : 'text-slate-500'
                      }`}
                    >
                      {sess.discrepancyCount}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE[sess.status]
                      }`}
                    >
                      {sess.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails(sess)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View</span>
                    </button>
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
          sessions
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
