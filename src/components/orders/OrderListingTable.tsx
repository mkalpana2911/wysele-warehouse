import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  PackageOpen,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ManagedOrder,
  ManagedOrderStatus,
  PaymentStatus,
} from '../../types/orders';
import type { WarehouseRecord } from '../../types/warehouses';

interface OrderListingTableProps {
  orders: ManagedOrder[];
  warehouses: WarehouseRecord[];
  globalSearch: string;
  isReadOnly?: boolean;
  onViewOrder: (order: ManagedOrder) => void;
  onEditOrder: (order: ManagedOrder) => void;
  onCancelOrder: (order: ManagedOrder) => void;
}

const ORDER_STATUS_BADGES: Record<ManagedOrderStatus, string> = {
  Draft: 'border-slate-200 bg-slate-100 text-slate-600',
  Pending: 'border-amber-200 bg-amber-50 text-amber-700',
  Reserved: 'border-sky-200 bg-sky-50 text-sky-700',
  'Partially Fulfilled': 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Processing: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Shipped: 'border-blue-200 bg-blue-50 text-blue-700',
  Delivered: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Cancelled: 'border-rose-200 bg-rose-50 text-rose-700',
  Rejected: 'border-rose-300 bg-rose-100 text-rose-800',
};

const PAYMENT_STATUS_BADGES: Record<PaymentStatus, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Failed: 'bg-rose-50 text-rose-700 border-rose-200',
  Refunded: 'bg-slate-100 text-slate-600 border-slate-200',
};

const PAGE_SIZE = 6;

export function OrderListingTable({
  orders,
  warehouses,
  globalSearch,
  isReadOnly = false,
  onViewOrder,
  onEditOrder,
  onCancelOrder,
}: OrderListingTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ManagedOrderStatus>(
    'All'
  );
  const [warehouseFilter, setWarehouseFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) {
        return false;
      }
      if (warehouseFilter !== 'All') {
        const hasWh = order.allocations.some(
          (a) => a.warehouseId === warehouseFilter
        );
        if (!hasWh) return false;
      }
      if (dateFilter && order.orderDateIso !== dateFilter) {
        return false;
      }
      if (!effectiveQuery) return true;
      return (
        order.id.toLowerCase().includes(effectiveQuery) ||
        order.customer.name.toLowerCase().includes(effectiveQuery) ||
        order.items.some((i) => i.sku.toLowerCase().includes(effectiveQuery))
      );
    });

    return [...filtered].sort((a, b) => {
      const cmp = a.orderDateIso.localeCompare(b.orderDateIso) ||
        a.id.localeCompare(b.id);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    orders,
    statusFilter,
    warehouseFilter,
    dateFilter,
    effectiveQuery,
    sortDir,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const canEdit = (status: ManagedOrderStatus) =>
    status === 'Draft' || status === 'Pending';

  const canCancel = (status: ManagedOrderStatus) =>
    status === 'Draft' ||
    status === 'Pending' ||
    status === 'Reserved' ||
    status === 'Processing';

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Filter Toolbar */}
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
            placeholder="Search by Order ID, customer, SKU..."
            aria-label="Search orders"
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
              setStatusFilter(e.target.value as 'All' | ManagedOrderStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter by order status"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Order Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Pending">Pending</option>
            <option value="Reserved">Reserved</option>
            <option value="Partially Fulfilled">Partially Fulfilled</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={warehouseFilter}
            onChange={(e) => {
              setWarehouseFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by allocated warehouse"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Warehouses</option>
            {warehouses.map((wh) => (
              <option key={wh.id} value={wh.id}>
                {wh.name}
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
            aria-label="Filter by order date"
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
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer Name</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() =>
                    setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
                  }
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Order Date</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-center">Items</th>
              <th className="px-4 py-3 text-right">Total Qty</th>
              <th className="px-4 py-3 text-right">Total Amount</th>
              <th className="px-4 py-3">Allocated Warehouses</th>
              <th className="px-4 py-3">Order Status</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedOrders.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-12 text-center">
                  <PackageOpen className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-slate-900">
                    No matching orders found
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try clearing your search or filter criteria.
                  </p>
                </td>
              </tr>
            ) : (
              paginatedOrders.map((order) => {
                const totalQty = order.items.reduce(
                  (sum, item) => sum + item.requestedQty,
                  0
                );
                const allocatedWhNames = Array.from(
                  new Set(order.allocations.map((a) => a.warehouseName))
                );

                return (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onViewOrder(order)}
                        className="hover:underline cursor-pointer"
                      >
                        {order.id}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 whitespace-nowrap">
                        {order.customer.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {order.customer.customerId}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                      {order.orderDate}
                    </td>
                    <td className="px-4 py-3 text-center text-slate-700 tabular-nums">
                      {order.items.length}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-800 tabular-nums">
                      {totalQty}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {allocatedWhNames.length === 0 ? (
                        <span className="text-slate-400">Unallocated</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {allocatedWhNames.map((name) => (
                            <span
                              key={name}
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700 whitespace-nowrap"
                            >
                              {name.replace(/Warehouse \d+ – /, '')}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          ORDER_STATUS_BADGES[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          PAYMENT_STATUS_BADGES[order.paymentStatus]
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onViewOrder(order)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                          title="View order details"
                          aria-label={`View ${order.id}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {!isReadOnly && canEdit(order.status) && (
                          <button
                            type="button"
                            onClick={() => onEditOrder(order)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                            title="Edit order"
                            aria-label={`Edit ${order.id}`}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {!isReadOnly && canCancel(order.status) && (
                          <button
                            type="button"
                            onClick={() => onCancelOrder(order)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Cancel order"
                            aria-label={`Cancel ${order.id}`}
                          >
                            <XCircle className="h-3.5 w-3.5" />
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
          orders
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
