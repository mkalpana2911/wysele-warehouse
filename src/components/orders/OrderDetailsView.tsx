import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Edit3,
  MapPin,
  PackageCheck,
  Play,
  Truck,
  XCircle,
} from 'lucide-react';
import type {
  ManagedOrder,
  ManagedOrderStatus,
  OrderActivityLog,
} from '../../types/orders';

interface OrderDetailsViewProps {
  order: ManagedOrder;
  activities: OrderActivityLog[];
  onBack: () => void;
  onEdit: (order: ManagedOrder) => void;
  onTransitionStatus: (
    order: ManagedOrder,
    nextStatus: ManagedOrderStatus
  ) => void;
  onCancelOrder: (order: ManagedOrder) => void;
}

export function OrderDetailsView({
  order,
  activities,
  onBack,
  onEdit,
  onTransitionStatus,
  onCancelOrder,
}: OrderDetailsViewProps) {
  const orderActivities = activities.filter((a) => a.orderId === order.id);

  const canEdit = order.status === 'Draft' || order.status === 'Pending';
  const canCancel =
    order.status === 'Draft' ||
    order.status === 'Pending' ||
    order.status === 'Reserved' ||
    order.status === 'Processing';

  return (
    <div className="space-y-6">
      {/* Top Bar & Lifecycle Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 self-start cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Orders</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={() => onEdit(order)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit Order</span>
            </button>
          )}

          {(order.status === 'Draft' || order.status === 'Pending') && (
            <button
              type="button"
              onClick={() => onTransitionStatus(order, 'Reserved')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
            >
              <PackageCheck className="h-3.5 w-3.5" />
              <span>Reserve Stock</span>
            </button>
          )}

          {order.status === 'Reserved' && (
            <button
              type="button"
              onClick={() => onTransitionStatus(order, 'Processing')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Start Processing</span>
            </button>
          )}

          {order.status === 'Processing' && (
            <button
              type="button"
              onClick={() => onTransitionStatus(order, 'Shipped')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <Truck className="h-3.5 w-3.5" />
              <span>Ship Order</span>
            </button>
          )}

          {order.status === 'Shipped' && (
            <button
              type="button"
              onClick={() => onTransitionStatus(order, 'Delivered')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Mark Delivered</span>
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              onClick={() => onCancelOrder(order)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Cancel Order</span>
            </button>
          )}
        </div>
      </div>

      {/* Order Overview + Timeline */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-mono text-lg font-bold text-slate-900">
                {order.id}
              </h2>
              <p className="text-xs text-slate-500">Placed {order.orderDate}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                {order.status}
              </span>
              <span className="text-[11px] text-slate-500">
                Payment: <strong>{order.paymentStatus}</strong>
              </span>
            </div>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Customer</dt>
              <dd className="font-semibold text-slate-900">
                {order.customer.name}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Customer ID</dt>
              <dd className="font-mono text-slate-700">
                {order.customer.customerId}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Email</dt>
              <dd className="text-slate-700">{order.customer.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Phone</dt>
              <dd className="text-slate-700">{order.customer.phone}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Subtotal</dt>
              <dd className="tabular-nums text-slate-700">
                ₹{order.subtotal.toLocaleString('en-IN')}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Tax (18% GST)</dt>
              <dd className="tabular-nums text-slate-700">
                ₹{order.tax.toLocaleString('en-IN')}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Shipping</dt>
              <dd className="tabular-nums text-slate-700">
                {order.shippingCharges === 0
                  ? 'Free'
                  : `₹${order.shippingCharges.toLocaleString('en-IN')}`}
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5 text-sm font-bold text-slate-900">
              <dt>Total Amount</dt>
              <dd className="tabular-nums">
                ₹{order.totalAmount.toLocaleString('en-IN')}
              </dd>
            </div>
          </dl>
        </div>

        {/* Visual 7-Step Order Timeline */}
        <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900">
            Order Fulfilment Timeline
          </h3>
          <p className="text-xs text-slate-500">
            Controlled lifecycle progression from intake to delivery
          </p>

          <ol className="mt-5 space-y-3">
            {order.timeline.map((step, idx) => (
              <li key={step.key} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  {step.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-indigo-600 shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-300 shrink-0" />
                  )}
                  {idx < order.timeline.length - 1 && (
                    <div
                      className={`mt-1 h-4 w-0.5 ${
                        step.completed ? 'bg-indigo-200' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>
                <div className="flex flex-1 items-center justify-between pt-0.5 text-xs">
                  <span
                    className={
                      step.completed
                        ? 'font-semibold text-slate-900'
                        : 'text-slate-400'
                    }
                  >
                    {step.label}
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {step.timestamp ?? 'Pending'}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Order Items Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">Order Items</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3 text-right">Requested</th>
                <th className="px-4 py-3 text-right">Reserved</th>
                <th className="px-4 py-3 text-right">Shipped</th>
                <th className="px-4 py-3 text-right">Remaining</th>
                <th className="px-4 py-3 text-right">Unit Price</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item) => {
                const remaining = Math.max(
                  0,
                  item.requestedQty - item.shippedQty
                );
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {item.productName}
                    </td>
                    <td className="px-4 py-3 font-mono text-indigo-600">
                      {item.sku}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {item.requestedQty}
                    </td>
                    <td className="px-4 py-3 text-right text-sky-600 font-medium tabular-nums">
                      {item.reservedQty}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-600 font-medium tabular-nums">
                      {item.shippedQty}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                      {remaining}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      ₹{item.unitPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                      ₹
                      {(item.requestedQty * item.unitPrice).toLocaleString(
                        'en-IN'
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Warehouse Allocation Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Warehouse Allocation Breakdown
          </h3>
        </div>
        {order.allocations.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-500">
            No warehouse allocations assigned to this order yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Warehouse Name</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3 text-right">Allocated Qty</th>
                  <th className="px-4 py-3 text-right">Reserved Qty</th>
                  <th className="px-4 py-3 text-right">Shipped Qty</th>
                  <th className="px-4 py-3">Allocation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.allocations.map((alloc) => (
                  <tr key={alloc.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {alloc.warehouseName}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {alloc.productName}{' '}
                      <span className="font-mono text-[11px] text-slate-400">
                        ({alloc.sku})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {alloc.allocatedQty}
                    </td>
                    <td className="px-4 py-3 text-right text-sky-600 font-medium tabular-nums">
                      {alloc.reservedQty}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-600 font-medium tabular-nums">
                      {alloc.shippedQty}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                        {alloc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Additional Information & Activity History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-slate-900">
            Delivery &amp; Notes
          </h3>
          <div>
            <p className="text-slate-500">Delivery Address</p>
            <p className="mt-0.5 font-medium text-slate-900">
              {order.customer.deliveryAddress}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Customer Notes</p>
            <p className="mt-0.5 text-slate-700">
              {order.customerNotes || 'None'}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Internal Notes</p>
            <p className="mt-0.5 text-slate-700">
              {order.internalNotes || 'None'}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900">
            Order Activity History
          </h3>
          {orderActivities.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">
              No activity entries for this order.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {orderActivities.map((act) => (
                <li key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">
                      {act.action}
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {act.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-slate-600">{act.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
