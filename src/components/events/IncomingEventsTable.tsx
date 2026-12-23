import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  PackageOpen,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { EVENT_STATUS_EXPLANATIONS } from '../../data/mockEventsData';
import type {
  EventProcessingStatus,
  WarehouseEventRecord,
  WarehouseEventType,
} from '../../types/events';
import type { WarehouseRecord } from '../../types/warehouses';

interface IncomingEventsTableProps {
  events: WarehouseEventRecord[];
  warehouses: WarehouseRecord[];
  globalSearch: string;
  onViewDetails: (event: WarehouseEventRecord) => void;
  onRetryFailed: (event: WarehouseEventRecord) => void;
}

const STATUS_BADGE: Record<EventProcessingStatus, string> = {
  Received: 'border-slate-200 bg-slate-100 text-slate-600',
  Validating: 'border-sky-200 bg-sky-50 text-sky-700',
  Pending: 'border-amber-200 bg-amber-50 text-amber-700',
  Processing: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Processed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Duplicate: 'border-purple-200 bg-purple-50 text-purple-700',
  Failed: 'border-rose-200 bg-rose-50 text-rose-700',
  'Waiting for Previous Event': 'border-amber-300 bg-amber-50 text-amber-800',
  'Dead Letter': 'border-rose-300 bg-rose-100 text-rose-900',
};

const PAGE_SIZE = 6;

export function IncomingEventsTable({
  events,
  warehouses,
  globalSearch,
  onViewDetails,
  onRetryFailed,
}: IncomingEventsTableProps) {
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'All' | WarehouseEventType>('All');
  const [statusFilter, setStatusFilter] = useState<
    'All' | EventProcessingStatus
  >('All');
  const [dateFilter, setDateFilter] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = events.filter((evt) => {
      if (warehouseFilter !== 'All' && evt.warehouseId !== warehouseFilter) {
        return false;
      }
      if (typeFilter !== 'All' && evt.eventType !== typeFilter) {
        return false;
      }
      if (statusFilter !== 'All' && evt.status !== statusFilter) {
        return false;
      }
      if (dateFilter && evt.receivedDateIso !== dateFilter) {
        return false;
      }
      if (!effectiveQuery) return true;
      return (
        evt.id.toLowerCase().includes(effectiveQuery) ||
        evt.warehouseCode.toLowerCase().includes(effectiveQuery) ||
        evt.sku.toLowerCase().includes(effectiveQuery)
      );
    });

    return [...filtered].sort((a, b) => {
      const cmp =
        a.receivedDateIso.localeCompare(b.receivedDateIso) ||
        a.sequenceNumber - b.sequenceNumber;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    events,
    warehouseFilter,
    typeFilter,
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
            placeholder="Search Event ID, Warehouse ID, SKU..."
            aria-label="Search events"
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
                {wh.code}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as 'All' | WarehouseEventType);
              setCurrentPage(1);
            }}
            aria-label="Filter by event type"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Event Types</option>
            <option value="STOCK_RECEIVED">STOCK_RECEIVED</option>
            <option value="STOCK_ADJUSTED">STOCK_ADJUSTED</option>
            <option value="STOCK_DAMAGED">STOCK_DAMAGED</option>
            <option value="STOCK_RETURNED">STOCK_RETURNED</option>
            <option value="STOCK_TRANSFERRED">STOCK_TRANSFERRED</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'All' | EventProcessingStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            {(Object.keys(STATUS_BADGE) as EventProcessingStatus[]).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by received date"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Event ID</th>
              <th className="px-4 py-3">Warehouse ID</th>
              <th className="px-4 py-3">Event Type</th>
              <th className="px-4 py-3 text-right">Seq #</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() =>
                    setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
                  }
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Received At</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">Processing Status</th>
              <th className="px-4 py-3 text-center">Retries</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-12 text-center">
                  <PackageOpen className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-slate-900">
                    No incoming events match your filters
                  </p>
                </td>
              </tr>
            ) : (
              paginated.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails(evt)}
                      className="hover:underline cursor-pointer"
                    >
                      {evt.id}
                    </button>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">
                    {evt.warehouseCode}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-800 whitespace-nowrap">
                    {evt.eventType}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    #{evt.sequenceNumber}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">
                    {evt.sku}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-semibold tabular-nums ${
                      evt.quantity >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {evt.quantity > 0 ? `+${evt.quantity}` : evt.quantity}
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                    {evt.receivedAt}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      title={EVENT_STATUS_EXPLANATIONS[evt.status]}
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE[evt.status]
                      }`}
                    >
                      {evt.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums text-slate-600">
                    {evt.retryCount}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onViewDetails(evt)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                        title="View event details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {evt.status === 'Failed' && (
                        <button
                          type="button"
                          onClick={() => onRetryFailed(evt)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                          title="Retry failed event"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Retry</span>
                        </button>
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
          events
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
