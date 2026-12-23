import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import type {
  FailedRecoveryStatus,
  ShipmentRecord,
  ShipmentRole,
} from '../../types/shipments';

interface FailedShipmentsPanelProps {
  shipments: ShipmentRecord[];
  role: ShipmentRole;
  assignedWarehouseId: string;
  onViewDetails: (shipment: ShipmentRecord) => void;
  onRecoverFailed: (
    shipment: ShipmentRecord,
    action: Exclude<FailedRecoveryStatus, 'Pending Action'>
  ) => void;
}

export function FailedShipmentsPanel({
  shipments,
  role,
  assignedWarehouseId,
  onViewDetails,
  onRecoverFailed,
}: FailedShipmentsPanelProps) {
  const canRecover = role === 'Admin' || role === 'Fulfilment Manager';

  const failedList = shipments.filter((s) => {
    if (role === 'Warehouse Operator' && s.warehouseId !== assignedWarehouseId) {
      return false;
    }
    return s.status === 'Failed' || Boolean(s.failureReason);
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Failed Shipments &amp; Recovery
            </h3>
            <p className="text-xs text-slate-500">
              One-time recovery actions for undelivered or returned shipments
            </p>
          </div>
        </div>
      </div>

      {failedList.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500">
          No failed shipments requiring recovery.
        </p>
      ) : (
        <div className="space-y-3">
          {failedList.map((shp) => {
            const isResolved =
              shp.recoveryStatus && shp.recoveryStatus !== 'Pending Action';

            return (
              <div
                key={shp.id}
                className={`rounded-lg border p-4 ${
                  isResolved
                    ? 'border-slate-200 bg-slate-50/70'
                    : 'border-rose-200 bg-rose-50/40'
                }`}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewDetails(shp)}
                        className="font-mono text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                      >
                        {shp.id}
                      </button>
                      <span className="text-xs text-slate-500">
                        Order <strong className="font-mono">{shp.orderId}</strong>
                      </span>
                      <span className="text-xs text-slate-600">
                        &middot; {shp.warehouseName}
                      </span>
                      <span className="rounded bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800 tabular-nums">
                        {shp.totalQuantity} units
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">
                      <strong>Reason:</strong>{' '}
                      {shp.failureReason ?? 'Delivery exception recorded.'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Failed on: {shp.failureDate ?? shp.dispatchDate}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isResolved ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Recovery: {shp.recoveryStatus}</span>
                      </span>
                    ) : canRecover ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onRecoverFailed(shp, 'Retried')}
                          className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Retry Dispatch</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onRecoverFailed(shp, 'Returned to Stock')
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Return to Stock</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRecoverFailed(shp, 'Manual Review')}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <ClipboardCheck className="h-3 w-3" />
                          <span>Manual Review</span>
                        </button>
                      </>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Manager action required
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
