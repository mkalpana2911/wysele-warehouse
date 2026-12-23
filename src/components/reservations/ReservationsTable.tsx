import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  PackageOpen,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type {
  ReservationRole,
  ReservationStatus,
  StockReservation,
} from '../../types/reservations';
import type { WarehouseRecord } from '../../types/warehouses';

interface ReservationsTableProps {
  reservations: StockReservation[];
  warehouses: WarehouseRecord[];
  globalSearch: string;
  role: ReservationRole;
  assignedWarehouseId: string;
  onViewDetails: (reservation: StockReservation) => void;
  onRequestRelease: (reservation: StockReservation) => void;
  onProcessExpired: (reservation: StockReservation) => void;
}

const STATUS_BADGE: Record<ReservationStatus, string> = {
  Active: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  'Partially Fulfilled': 'border-sky-200 bg-sky-50 text-sky-700',
  Fulfilled: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Released: 'border-slate-200 bg-slate-100 text-slate-600',
  Expired: 'border-rose-200 bg-rose-50 text-rose-700',
};

type SortField = 'createdDateIso' | 'expiryDateIso' | 'remainingReservedQty';
const PAGE_SIZE = 6;

export function ReservationsTable({
  reservations,
  warehouses,
  globalSearch,
  role,
  assignedWarehouseId,
  onViewDetails,
  onRequestRelease,
  onProcessExpired,
}: ReservationsTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ReservationStatus>(
    'All'
  );
  const [warehouseFilter, setWarehouseFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('createdDateIso');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const canManage = role === 'Admin' || role === 'Fulfilment Manager';
  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = reservations.filter((res) => {
      if (
        role === 'Warehouse Operator' &&
        res.warehouseId !== assignedWarehouseId
      ) {
        return false;
      }
      if (statusFilter !== 'All' && res.status !== statusFilter) {
        return false;
      }
      if (warehouseFilter !== 'All' && res.warehouseId !== warehouseFilter) {
        return false;
      }
      if (dateFilter && res.createdDateIso !== dateFilter) {
        return false;
      }
      if (!effectiveQuery) return true;
      return (
        res.id.toLowerCase().includes(effectiveQuery) ||
        res.orderId.toLowerCase().includes(effectiveQuery) ||
        res.customerName.toLowerCase().includes(effectiveQuery) ||
        res.items.some(
          (i) =>
            i.sku.toLowerCase().includes(effectiveQuery) ||
            i.productName.toLowerCase().includes(effectiveQuery)
        )
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'remainingReservedQty') {
        cmp = a.remainingReservedQty - b.remainingReservedQty;
      } else if (sortField === 'expiryDateIso') {
        cmp = a.expiryDateIso.localeCompare(b.expiryDateIso);
      } else {
        cmp = a.createdDateIso.localeCompare(b.createdDateIso);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    reservations,
    role,
    assignedWarehouseId,
    statusFilter,
    warehouseFilter,
    dateFilter,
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
            placeholder="Search Reservation ID, Order ID, SKU..."
            aria-label="Search reservations"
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
              setStatusFilter(e.target.value as 'All' | ReservationStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter by reservation status"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Partially Fulfilled">Partially Fulfilled</option>
            <option value="Fulfilled">Fulfilled</option>
            <option value="Released">Released</option>
            <option value="Expired">Expired</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by created date"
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

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Reservation ID</th>
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Product / SKU</th>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('remainingReservedQty')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Reserved Qty</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('createdDateIso')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Created Date</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('expiryDateIso')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Expiry Date</span>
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
                    No reservations match your filters
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Adjust your search query, warehouse, or status filter.
                  </p>
                </td>
              </tr>
            ) : (
              paginated.map((res) => {
                const primaryItem = res.items[0];
                const extraItems = res.items.length - 1;
                const canRelease =
                  canManage &&
                  (res.status === 'Active' ||
                    res.status === 'Partially Fulfilled') &&
                  res.remainingReservedQty > 0;
                const canProcessExpired =
                  canManage &&
                  res.status === 'Expired' &&
                  !res.expiredProcessed &&
                  res.remainingReservedQty > 0;

                return (
                  <tr
                    key={res.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onViewDetails(res)}
                        className="hover:underline cursor-pointer"
                      >
                        {res.id}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">
                      {res.orderId}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                      {res.customerName}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">
                        {primaryItem?.productName}
                        {extraItems > 0 ? ` +${extraItems} more` : ''}
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {primaryItem?.sku}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {res.warehouseName}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {res.remainingReservedQty} / {res.totalReservedQty}
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                      {res.createdDate}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          res.status === 'Expired'
                            ? 'font-semibold text-rose-600'
                            : res.isExpiringSoon
                              ? 'font-semibold text-amber-600'
                              : 'text-slate-500'
                        }`}
                      >
                        {(res.isExpiringSoon || res.status === 'Expired') && (
                          <Clock className="h-3 w-3" />
                        )}
                        {res.expiryDate}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          STATUS_BADGE[res.status]
                        }`}
                      >
                        {res.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onViewDetails(res)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                          title="View reservation details"
                          aria-label={`View ${res.id}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {canRelease && (
                          <button
                            type="button"
                            onClick={() => onRequestRelease(res)}
                            className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700 hover:bg-amber-100 cursor-pointer"
                            title="Release reserved stock"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Release</span>
                          </button>
                        )}
                        {canProcessExpired && (
                          <button
                            type="button"
                            onClick={() => onProcessExpired(res)}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                            title="Process expired reservation and release stock"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Process</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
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
          reservations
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
