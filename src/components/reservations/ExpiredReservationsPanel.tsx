import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import type {
  ReservationRole,
  StockReservation,
} from '../../types/reservations';

interface ExpiredReservationsPanelProps {
  reservations: StockReservation[];
  role: ReservationRole;
  assignedWarehouseId: string;
  onProcessExpired: (reservation: StockReservation) => void;
  onViewDetails: (reservation: StockReservation) => void;
}

export function ExpiredReservationsPanel({
  reservations,
  role,
  assignedWarehouseId,
  onProcessExpired,
  onViewDetails,
}: ExpiredReservationsPanelProps) {
  const canManage = role === 'Admin' || role === 'Fulfilment Manager';

  const expiredList = reservations.filter((r) => {
    if (role === 'Warehouse Operator' && r.warehouseId !== assignedWarehouseId) {
      return false;
    }
    return r.status === 'Expired';
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Expired Reservations
            </h3>
            <p className="text-xs text-slate-500">
              Reservations past expiry window awaiting one-time stock release
            </p>
          </div>
        </div>
        <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 tabular-nums self-start sm:self-auto">
          {expiredList.filter((r) => !r.expiredProcessed).length} unprocessed
        </span>
      </div>

      {expiredList.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-500">
          No expired reservations found.
        </div>
      ) : (
        <div className="space-y-2.5">
          {expiredList.map((res) => (
            <div
              key={res.id}
              className={`flex flex-col gap-3 rounded-lg border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                res.expiredProcessed
                  ? 'border-slate-200 bg-slate-50/70'
                  : 'border-rose-200 bg-rose-50/40'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewDetails(res)}
                    className="font-mono text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    {res.id}
                  </button>
                  <span className="text-xs text-slate-500">
                    Order <strong className="font-mono">{res.orderId}</strong>
                  </span>
                  <span className="text-xs font-medium text-slate-800">
                    &middot; {res.customerName}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {res.warehouseName} &middot; Expired on {res.expiryDate} &middot;{' '}
                  <strong className="tabular-nums">
                    {res.remainingReservedQty} units
                  </strong>{' '}
                  remaining reserved
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {res.expiredProcessed || res.remainingReservedQty === 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Processed &amp; Released</span>
                  </span>
                ) : canManage ? (
                  <button
                    type="button"
                    onClick={() => onProcessExpired(res)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Process &amp; Release Stock</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    Manager action required
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
