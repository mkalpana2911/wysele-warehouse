import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  MapPin,
  PackageCheck,
  Truck,
  X,
} from 'lucide-react';
import type { ShipmentRecord, ShipmentRole } from '../../types/shipments';

interface ShipmentDetailsViewProps {
  shipment: ShipmentRecord;
  role: ShipmentRole;
  onBack: () => void;
  onMarkReady: (shipment: ShipmentRecord) => void;
  onRequestDispatch: (shipment: ShipmentRecord) => void;
  onMarkDelivered: (shipment: ShipmentRecord) => void;
  onMarkFailed: (shipment: ShipmentRecord, reason: string) => void;
  onOpenTrackingModal: (shipment: ShipmentRecord) => void;
}

export function ShipmentDetailsView({
  shipment,
  role,
  onBack,
  onMarkReady,
  onRequestDispatch,
  onMarkDelivered,
  onMarkFailed,
  onOpenTrackingModal,
}: ShipmentDetailsViewProps) {
  const [failModalOpen, setFailModalOpen] = useState(false);
  const [failReason, setFailReason] = useState('');
  const [failError, setFailError] = useState<string | null>(null);

  const canAct = role !== 'Auditor';

  const handleFailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!failReason.trim()) {
      setFailError('Please provide a failure reason.');
      return;
    }
    onMarkFailed(shipment, failReason.trim());
    setFailModalOpen(false);
    setFailReason('');
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 self-start cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Shipments</span>
        </button>

        {canAct && (
          <div className="flex flex-wrap items-center gap-2">
            {shipment.status === 'Pending Dispatch' && (
              <button
                type="button"
                onClick={() => onMarkReady(shipment)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
              >
                <PackageCheck className="h-3.5 w-3.5" />
                <span>Mark Ready to Ship</span>
              </button>
            )}

            {shipment.status === 'Ready to Ship' && !shipment.stockDeducted && (
              <button
                type="button"
                onClick={() => onRequestDispatch(shipment)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Truck className="h-3.5 w-3.5" />
                <span>Dispatch Shipment</span>
              </button>
            )}

            {shipment.status === 'In Transit' && (
              <>
                <button
                  type="button"
                  onClick={() => onMarkDelivered(shipment)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Mark as Delivered</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFailReason('');
                    setFailError(null);
                    setFailModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Mark as Failed</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Overview & Tracking */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-mono text-lg font-bold text-slate-900">
                {shipment.id}
              </h2>
              <p className="text-xs text-slate-500">
                Order{' '}
                <strong className="font-mono text-indigo-600">
                  {shipment.orderId}
                </strong>
              </p>
            </div>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
              {shipment.status}
            </span>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Customer</dt>
              <dd className="font-semibold text-slate-900">
                {shipment.customerName}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 shrink-0">Delivery Address</dt>
              <dd className="text-right text-slate-700">
                {shipment.customerAddress}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Dispatch Warehouse</dt>
              <dd className="font-medium text-slate-900">
                {shipment.warehouseName}
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Created Date</dt>
              <dd className="tabular-nums text-slate-700">
                {shipment.createdDate}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Dispatch Date</dt>
              <dd className="tabular-nums text-slate-700">
                {shipment.dispatchDate}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Expected Delivery</dt>
              <dd className="font-medium text-slate-900 tabular-nums">
                {shipment.expectedDeliveryDate}
              </dd>
            </div>
          </dl>
        </div>

        {/* Tracking & Timeline */}
        <div className="xl:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Shipment Tracking
                </h3>
                <p className="text-xs text-slate-500">
                  Simulated carrier telemetry
                </p>
              </div>
              {canAct && (
                <button
                  type="button"
                  onClick={() => onOpenTrackingModal(shipment)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Update Tracking</span>
                </button>
              )}
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Tracking Number</dt>
                <dd className="mt-0.5 font-mono font-semibold text-indigo-600">
                  {shipment.tracking.trackingNumber}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Carrier</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {shipment.tracking.carrierName}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Current Location</dt>
                <dd className="mt-0.5 font-medium text-slate-900 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {shipment.tracking.currentLocation}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Delivery Status</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {shipment.tracking.deliveryStatus}
                </dd>
              </div>
            </dl>
          </div>

          {/* Shipment Timeline */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="text-sm font-semibold text-slate-900">
              Shipment Timeline
            </h3>
            <ol className="mt-4 space-y-3">
              {shipment.timeline.map((evt) => (
                <li key={evt.id} className="flex items-start gap-3 text-xs">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {evt.event}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {evt.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-slate-600">
                      {evt.description}{' '}
                      <span className="text-slate-400">&middot; {evt.actor}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Shipment Items Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Shipment Items
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3 text-right">Qty Reserved</th>
                <th className="px-4 py-3 text-right">Qty Shipped</th>
                <th className="px-4 py-3 text-right">Qty Remaining</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shipment.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {item.productName}
                  </td>
                  <td className="px-4 py-3 font-mono text-indigo-600">
                    {item.sku}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {shipment.warehouseName}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {item.reservedQty}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-600 tabular-nums">
                    {item.shippedQty}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                    {item.remainingQty}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mark as Failed Modal */}
      {failModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fail-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4
                id="fail-modal-title"
                className="text-sm font-semibold text-slate-900"
              >
                Mark Shipment {shipment.id} as Failed
              </h4>
              <button
                type="button"
                onClick={() => setFailModalOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFailSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Failure Reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={failReason}
                  onChange={(e) => {
                    setFailReason(e.target.value);
                    setFailError(null);
                  }}
                  placeholder="e.g. Consignee unreachable / address incomplete / carrier damage..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
                {failError && (
                  <p className="mt-1 text-[11px] text-rose-600">{failError}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setFailModalOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Confirm Failure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
