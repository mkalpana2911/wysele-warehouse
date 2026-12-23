import { useMemo, useState } from 'react';
import {
  RotateCcw,
  Search,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import type { ManagedOrder, ManagedOrderStatus } from '../../types/orders';

interface CustomerOrdersProps {
  orders: ManagedOrder[];
  globalSearch: string;
  initialStatusFilter?: 'All' | ManagedOrderStatus;
  onViewOrder: (orderId: string) => void;
  onReorder: (order: ManagedOrder) => void;
  onRequestCancel: (order: ManagedOrder) => void;
  onBrowseCatalogue: () => void;
}

const CANCELLABLE_STATUSES: ManagedOrderStatus[] = [
  'Pending',
  'Reserved',
  'Partially Fulfilled',
  'Processing',
];

export function CustomerOrders({
  orders,
  globalSearch,
  initialStatusFilter = 'All',
  onViewOrder,
  onReorder,
  onRequestCancel,
  onBrowseCatalogue,
}: CustomerOrdersProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ManagedOrderStatus>(
    initialStatusFilter
  );
  const [dateFilter, setDateFilter] = useState('');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return orders
      .filter((ord) => {
        if (statusFilter !== 'All' && ord.status !== statusFilter) {
          return false;
        }
        if (dateFilter && ord.orderDateIso !== dateFilter) {
          return false;
        }
        if (!q) return true;
        return (
          ord.id.toLowerCase().includes(q) ||
          ord.items.some(
            (i) =>
              i.productName.toLowerCase().includes(q) ||
              i.sku.toLowerCase().includes(q)
          )
        );
      })
      .sort((a, b) =>
        sortDir === 'desc'
          ? b.orderDateIso.localeCompare(a.orderDateIso)
          : a.orderDateIso.localeCompare(b.orderDateIso)
      );
  }, [orders, search, globalSearch, statusFilter, dateFilter, sortDir]);

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-12 text-center shadow-2xs">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          No orders placed yet
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Once you place an order, you can track its status and shipments here.
        </p>
        <button
          type="button"
          onClick={onBrowseCatalogue}
          className="mt-5 rounded-xl bg-[#C99A45] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
        >
          Browse Product Catalogue
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center gap-3 rounded-xl border border-[#EDE3D4] bg-white p-4 shadow-2xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID or SKU..."
            className="h-9 w-full rounded-lg border border-[#EDE3D4] pl-9 pr-3 text-xs focus:border-[#C99A45] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'All' | ManagedOrderStatus)
          }
          className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3 text-xs text-slate-700"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Reserved">Reserved</option>
          <option value="Processing">Processing</option>
          <option value="Partially Fulfilled">Partially Fulfilled</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Rejected">Rejected</option>
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3 text-xs text-slate-700"
        />

        <button
          type="button"
          onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
          className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Date: {sortDir === 'desc' ? 'Newest' : 'Oldest'}
        </button>
      </section>

      <div className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Order Date</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total Amount</th>
              <th className="px-4 py-3">Delivery Address</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No orders match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((ord) => {
                const canCancel = CANCELLABLE_STATUSES.includes(ord.status);
                const totalQty = ord.items.reduce(
                  (s, i) => s + i.requestedQty,
                  0
                );
                return (
                  <tr key={ord.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-mono font-semibold text-[#8A611E]">
                      {ord.id}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {ord.orderDate}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      {ord.items.length} ({totalQty} units)
                    </td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums">
                      ₹{ord.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 max-w-[220px] truncate text-slate-600">
                      {ord.customer.deliveryAddress}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          ord.status === 'Delivered'
                            ? 'bg-[#E7F0E4] text-[#5D7A54]'
                            : ord.status === 'Cancelled' ||
                                ord.status === 'Rejected'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-[#FBF0D9] text-[#8A611E]'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onViewOrder(ord.id)}
                        className="rounded-lg border border-[#EDE3D4] px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onReorder(ord)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5C98E] bg-[#FBF0D9] px-2.5 py-1 font-semibold text-[#493722] hover:bg-[#EFE2CC] cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reorder
                      </button>
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => onRequestCancel(ord)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <XCircle className="h-3 w-3" />
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
