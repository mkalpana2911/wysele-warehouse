import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  PackageOpen,
  Search,
  X,
} from 'lucide-react';
import type { OrderRecord, OrderStatus } from '../../types/dashboard';

interface RecentOrdersTableProps {
  orders: OrderRecord[];
  globalSearch: string;
  onViewAllOrders: () => void;
}

const STATUS_OPTIONS: Array<'All' | OrderStatus> = [
  'All',
  'Pending',
  'Reserved',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  Pending: 'border-amber-200 bg-amber-50 text-amber-700',
  Reserved: 'border-sky-200 bg-sky-50 text-sky-700',
  Processing: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Shipped: 'border-blue-200 bg-blue-50 text-blue-700',
  Delivered: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Cancelled: 'border-rose-200 bg-rose-50 text-rose-700',
};

const PAGE_SIZE = 5;

export function RecentOrdersTable({
  orders,
  globalSearch,
  onViewAllOrders,
}: RecentOrdersTableProps) {
  const [tableSearch, setTableSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  const combinedQuery = (tableSearch || globalSearch).trim().toLowerCase();

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'All' || order.status === statusFilter;
      if (!matchesStatus) return false;
      if (!combinedQuery) return true;
      return (
        order.id.toLowerCase().includes(combinedQuery) ||
        order.customer.toLowerCase().includes(combinedQuery) ||
        order.primarySku.toLowerCase().includes(combinedQuery) ||
        order.warehouse.toLowerCase().includes(combinedQuery)
      );
    });
  }, [orders, statusFilter, combinedQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = filteredOrders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleStatusChange = (status: 'All' | OrderStatus) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setTableSearch(value);
    setCurrentPage(1);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Header & controls */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Recent Orders
          </h3>
          <p className="text-xs text-slate-500">
            Latest fulfilment orders across distributed warehouses
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAllOrders}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 self-start sm:self-auto cursor-pointer"
        >
          <span>View all orders</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={tableSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Filter by Order ID, customer, SKU..."
            aria-label="Filter recent orders"
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {tableSearch && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear table search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            Status:
          </span>
          {STATUS_OPTIONS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusChange(status)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3">Order Date</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedOrders.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center">
                  <div className="mx-auto flex max-w-xs flex-col items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <PackageOpen className="h-5 w-5" />
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-900">
                      No matching orders found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try clearing your search query or selecting a different status filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setTableSearch('');
                        setStatusFilter('All');
                        setCurrentPage(1);
                      }}
                      className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedOrders.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-5 py-3.5 font-semibold text-indigo-600 whitespace-nowrap tabular-nums">
                    {order.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-900 whitespace-nowrap">
                      {order.customer}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {order.primarySku}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap tabular-nums">
                    {order.itemsCount} units
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                    {order.warehouse}
                  </td>
                  <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap tabular-nums">
                    {order.orderDate}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                    ₹{order.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE_STYLES[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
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

      {/* Pagination footer */}
      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500 tabular-nums">
          Showing{' '}
          <span className="font-medium text-slate-900">
            {filteredOrders.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
          </span>{' '}
          to{' '}
          <span className="font-medium text-slate-900">
            {Math.min(safePage * PAGE_SIZE, filteredOrders.length)}
          </span>{' '}
          of{' '}
          <span className="font-medium text-slate-900">
            {filteredOrders.length}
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

      {/* Order detail modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h4
                  id="order-modal-title"
                  className="text-base font-semibold text-slate-900"
                >
                  {selectedOrder.id}
                </h4>
                <p className="text-xs text-slate-500">
                  Order summary &amp; allocation snapshot
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                aria-label="Close order details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Customer</dt>
                <dd className="font-medium text-slate-900">
                  {selectedOrder.customer}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Contact</dt>
                <dd className="text-slate-700">{selectedOrder.customerEmail}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Primary SKU</dt>
                <dd className="font-mono text-slate-900">
                  {selectedOrder.primarySku}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Quantity</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {selectedOrder.itemsCount} units
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Assigned Warehouse</dt>
                <dd className="text-slate-900">{selectedOrder.warehouse}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Order Date</dt>
                <dd className="text-slate-700 tabular-nums">
                  {selectedOrder.orderDate}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Total Amount</dt>
                <dd className="font-semibold text-slate-900 tabular-nums">
                  ₹{selectedOrder.amount.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between items-center">
                <dt className="text-slate-500">Status</dt>
                <dd>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      STATUS_BADGE_STYLES[selectedOrder.status]
                    }`}
                  >
                    {selectedOrder.status}
                  </span>
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
