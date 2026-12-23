import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import type { CustomerReturnRequest } from '../../types/customer';
import type { ManagedOrder } from '../../types/orders';
import type { ShipmentRecord } from '../../types/shipments';

interface CustomerOrderDetailsProps {
  order: ManagedOrder;
  shipments: ShipmentRecord[];
  returns: CustomerReturnRequest[];
  onBack: () => void;
  onTrackShipment: (shipmentId: string) => void;
  onCancelOrder: (orderId: string, reason: string, remarks: string) => void;
  onSubmitReturn: (params: {
    orderId: string;
    productId: string;
    productName: string;
    sku: string;
    quantity: number;
    reason: string;
    comments: string;
  }) => void;
}

export function CustomerOrderDetails({
  order,
  shipments,
  returns,
  onBack,
  onTrackShipment,
  onCancelOrder,
  onSubmitReturn,
}: CustomerOrderDetailsProps) {
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Ordered by mistake');
  const [cancelRemarks, setCancelRemarks] = useState('');

  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnProductId, setReturnProductId] = useState(
    order.items[0]?.productId ?? ''
  );
  const [returnQty, setReturnQty] = useState(1);
  const [returnReason, setReturnReason] = useState('Damaged in transit');
  const [returnComments, setReturnComments] = useState('');

  const unshippedQty = order.items.reduce(
    (sum, item) => sum + Math.max(0, item.requestedQty - item.shippedQty),
    0
  );
  const canCancel =
    ['Pending', 'Reserved', 'Partially Fulfilled', 'Processing'].includes(
      order.status
    ) && unshippedQty > 0;

  const canReturn = order.status === 'Delivered';
  const orderReturns = returns.filter((r) => r.orderId === order.id);

  const handleDownloadSummary = () => {
    const lines = [
      `StockFlow Order Summary`,
      `Order ID: ${order.id}`,
      `Date: ${order.orderDate}`,
      `Status: ${order.status}`,
      `Delivery Address: ${order.customer.deliveryAddress}`,
      `--- Items ---`,
      ...order.items.map(
        (i) =>
          `${i.productName} (${i.sku}) x ${i.requestedQty} @ ₹${i.unitPrice}`
      ),
      `Grand Total: ₹${order.totalAmount.toLocaleString()}`,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.id}-summary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Orders</span>
        </button>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadSummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#EDE3D4] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Summary</span>
          </button>
          {canCancel && (
            <button
              type="button"
              onClick={() => setCancelModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Request Cancellation</span>
            </button>
          )}
          {canReturn && (
            <button
              type="button"
              onClick={() => setReturnModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Request Return</span>
            </button>
          )}
        </div>
      </div>

      {/* Order Header */}
      <section className="rounded-xl border border-[#EDE3D4] bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDE3D4] pb-4">
          <div>
            <p className="font-mono text-xs font-semibold text-[#8A611E]">
              {order.id}
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Order Placed on {order.orderDate}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Delivery Address: {order.customer.deliveryAddress}
            </p>
          </div>
          <span className="rounded-full bg-[#FBF0D9] px-3 py-1 text-xs font-semibold text-[#8A611E]">
            {order.status}
          </span>
        </div>

        {/* Order Timeline */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${
                (order.timeline.filter((s) => s.completed).length /
                  Math.max(1, order.timeline.length)) *
                100
              }%`,
            }}
            transition={{ duration: 0.45 }}
            className="h-full rounded-full bg-[#C99A45]"
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {order.timeline.map((step) => (
            <div
              key={step.key}
              className={`rounded-lg border p-3 text-xs ${
                step.completed
                  ? 'border-[#E5C98E] bg-[#FBF0D9]/50'
                  : 'border-[#EDE3D4] bg-slate-50/50 opacity-70'
              }`}
            >
              <CheckCircle2
                className={`h-4 w-4 ${
                  step.completed ? 'text-[#C99A45]' : 'text-slate-300'
                }`}
              />
              <p className="mt-2 font-semibold text-slate-900">{step.label}</p>
              {step.timestamp && (
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {step.timestamp}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Items */}
      <section className="rounded-xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-[#EDE3D4] px-5 py-3.5">
          <h3 className="text-sm font-bold text-slate-900">Ordered Items</h3>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-2.5">Product</th>
              <th className="px-5 py-2.5">SKU</th>
              <th className="px-5 py-2.5 text-right">Ordered</th>
              <th className="px-5 py-2.5 text-right">Shipped</th>
              <th className="px-5 py-2.5 text-right">Unit Price</th>
              <th className="px-5 py-2.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="px-5 py-3 font-semibold text-slate-900">
                  {item.productName}
                </td>
                <td className="px-5 py-3 font-mono text-[#8A611E]">
                  {item.sku}
                </td>
                <td className="px-5 py-3 text-right tabular-nums">
                  {item.requestedQty}
                </td>
                <td className="px-5 py-3 text-right tabular-nums">
                  {item.shippedQty}
                </td>
                <td className="px-5 py-3 text-right tabular-nums">
                  ₹{item.unitPrice.toLocaleString()}
                </td>
                <td className="px-5 py-3 text-right font-semibold tabular-nums">
                  ₹{(item.requestedQty * item.unitPrice).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Shipments for this Order */}
      <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900">
          Shipment Information ({shipments.length})
        </h3>
        {shipments.length === 0 ? (
          <p className="text-xs text-slate-500">
            No shipments have been dispatched for this order yet.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {shipments.map((shp) => (
              <div
                key={shp.id}
                className="flex items-center justify-between rounded-xl border border-[#EDE3D4] bg-slate-50/70 p-4 text-xs"
              >
                <div>
                  <p className="font-mono font-bold text-slate-900">{shp.id}</p>
                  <p className="mt-0.5 text-slate-600">
                    {shp.tracking.carrierName} &middot;{' '}
                    {shp.tracking.trackingNumber}
                  </p>
                  <p className="mt-0.5 text-[#8A611E] font-semibold">
                    {shp.status} ({shp.totalQuantity} units)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onTrackShipment(shp.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
                >
                  <Truck className="h-3.5 w-3.5" />
                  Track
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Return Requests */}
      {orderReturns.length > 0 && (
        <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Return Requests</h3>
          <ul className="divide-y divide-slate-100 text-xs">
            {orderReturns.map((ret) => (
              <li
                key={ret.id}
                className="flex items-center justify-between py-2.5"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {ret.productName} ({ret.quantity} units)
                  </p>
                  <p className="text-slate-500">
                    Reason: {ret.reason} &middot; Submitted {ret.createdDate}
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                  {ret.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Cancel Modal */}
      {cancelModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#EDE3D4] bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Cancel Unshipped Order Remainder
            </h3>
            <p className="text-xs text-slate-600">
              Eligible unshipped quantities ({unshippedQty} units) will be
              cancelled and reserved stock will be released.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Cancellation Reason
                </label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
                >
                  <option value="Ordered by mistake">Ordered by mistake</option>
                  <option value="Changed delivery timeline">
                    Changed delivery timeline
                  </option>
                  <option value="No longer needed">No longer needed</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Additional Remarks (optional)
                </label>
                <textarea
                  rows={2}
                  value={cancelRemarks}
                  onChange={(e) => setCancelRemarks(e.target.value)}
                  className="w-full rounded-lg border border-[#EDE3D4] px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="rounded-lg border border-[#EDE3D4] px-4 py-2 text-xs font-medium text-slate-700 cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelOrder(order.id, cancelReason, cancelRemarks);
                  setCancelModalOpen(false);
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return Modal */}
      {returnModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#EDE3D4] bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Submit Return Request
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Product
                </label>
                <select
                  value={returnProductId}
                  onChange={(e) => setReturnProductId(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
                >
                  {order.items.map((i) => (
                    <option key={i.productId} value={i.productId}>
                      {i.productName} ({i.sku})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  value={returnQty}
                  onChange={(e) =>
                    setReturnQty(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Return Reason
                </label>
                <select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
                >
                  <option value="Damaged in transit">Damaged in transit</option>
                  <option value="Incorrect item received">
                    Incorrect item received
                  </option>
                  <option value="Defective hardware">Defective hardware</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Comments
                </label>
                <textarea
                  rows={2}
                  value={returnComments}
                  onChange={(e) => setReturnComments(e.target.value)}
                  className="w-full rounded-lg border border-[#EDE3D4] px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReturnModalOpen(false)}
                className="rounded-lg border border-[#EDE3D4] px-4 py-2 text-xs font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = order.items.find(
                    (i) => i.productId === returnProductId
                  );
                  if (!chosen) return;
                  onSubmitReturn({
                    orderId: order.id,
                    productId: chosen.productId,
                    productName: chosen.productName,
                    sku: chosen.sku,
                    quantity: returnQty,
                    reason: returnReason,
                    comments: returnComments,
                  });
                  setReturnModalOpen(false);
                }}
                className="rounded-lg bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
              >
                Submit Return Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
