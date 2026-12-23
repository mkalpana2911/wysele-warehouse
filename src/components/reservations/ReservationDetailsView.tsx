import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import type {
  ReservationRole,
  StockReservation,
} from '../../types/reservations';

interface ReservationDetailsViewProps {
  reservation: StockReservation;
  role: ReservationRole;
  onBack: () => void;
  onRequestRelease: (reservation: StockReservation) => void;
  onProcessExpired: (reservation: StockReservation) => void;
}

export function ReservationDetailsView({
  reservation,
  role,
  onBack,
  onRequestRelease,
  onProcessExpired,
}: ReservationDetailsViewProps) {
  const canManage = role === 'Admin' || role === 'Fulfilment Manager';
  const canRelease =
    canManage &&
    (reservation.status === 'Active' ||
      reservation.status === 'Partially Fulfilled') &&
    reservation.remainingReservedQty > 0;
  const canProcessExpired =
    canManage &&
    reservation.status === 'Expired' &&
    !reservation.expiredProcessed &&
    reservation.remainingReservedQty > 0;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 self-start cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Reservations</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {canRelease && (
            <button
              type="button"
              onClick={() => onRequestRelease(reservation)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Release Reservation</span>
            </button>
          )}
          {canProcessExpired && (
            <button
              type="button"
              onClick={() => onProcessExpired(reservation)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Process Expired &amp; Release</span>
            </button>
          )}
        </div>
      </div>

      {/* Overview & Timeline */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-mono text-lg font-bold text-slate-900">
                {reservation.id}
              </h2>
              <p className="text-xs text-slate-500">
                Linked Order:{' '}
                <strong className="font-mono text-indigo-600">
                  {reservation.orderId}
                </strong>
              </p>
            </div>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
              {reservation.status}
            </span>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Customer</dt>
              <dd className="font-semibold text-slate-900">
                {reservation.customerName}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Customer ID</dt>
              <dd className="font-mono text-slate-700">
                {reservation.customerId}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Email</dt>
              <dd className="text-slate-700">{reservation.customerEmail}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Phone</dt>
              <dd className="text-slate-700">{reservation.customerPhone}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Created Date</dt>
              <dd className="text-slate-700 tabular-nums">
                {reservation.createdDate}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Expiry Date</dt>
              <dd className="font-medium text-slate-900 tabular-nums flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {reservation.expiryDate}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Remaining Reserved</dt>
              <dd className="font-bold text-indigo-600 tabular-nums">
                {reservation.remainingReservedQty} units
              </dd>
            </div>
          </dl>
        </div>

        {/* Reservation Timeline */}
        <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900">
            Reservation Timeline
          </h3>
          <p className="text-xs text-slate-500">
            Lifecycle events for {reservation.id}
          </p>

          <ol className="mt-4 space-y-3.5">
            {reservation.timeline.map((evt) => (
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

      {/* Reserved Items Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Reserved Items
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3 text-right">Reserved Qty</th>
                <th className="px-4 py-3 text-right">Fulfilled Qty</th>
                <th className="px-4 py-3 text-right">Remaining Reserved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reservation.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {item.productName}
                  </td>
                  <td className="px-4 py-3 font-mono text-indigo-600">
                    {item.sku}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {item.warehouseName}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {item.reservedQty}
                  </td>
                  <td className="px-4 py-3 text-right text-emerald-600 font-medium tabular-nums">
                    {item.fulfilledQty}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-sky-600 tabular-nums">
                    {item.remainingReservedQty}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Warehouse Allocation Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h3 className="text-sm font-semibold text-slate-900">
          Warehouse Allocation
        </h3>
        <p className="text-xs text-slate-500">
          Facility holding reserved stock for this reservation
        </p>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {reservation.items.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
            >
              <p className="font-semibold text-slate-900">
                {item.warehouseName}
              </p>
              <p className="mt-0.5 text-slate-600">
                {item.productName} ({item.sku})
              </p>
              <p className="mt-2 font-semibold text-indigo-600 tabular-nums">
                Holding {item.remainingReservedQty} reserved units
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
