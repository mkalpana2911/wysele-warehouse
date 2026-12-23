import { MapPin, RefreshCw } from 'lucide-react';
import type { WarehouseInfo } from '../../types/dashboard';

interface WarehouseOverviewProps {
  warehouses: WarehouseInfo[];
}

export function WarehouseOverview({ warehouses }: WarehouseOverviewProps) {
  return (
    <section aria-label="Warehouse Overview">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Warehouse Overview
          </h3>
          <p className="text-xs text-slate-500">
            Real-time stock capacity and reservation utilization by facility
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {warehouses.map((wh) => {
          const utilizationPct = Math.round(
            (wh.totalUnits / wh.capacityUnits) * 100
          );
          const reservedPct = Math.round(
            (wh.reservedUnits / wh.totalUnits) * 100
          );

          return (
            <div
              key={wh.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-slate-900 truncate">
                    {wh.name}
                  </h4>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3 w-3 text-slate-400" />
                    <span>{wh.city} Fulfilment Node</span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {wh.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center">
                <div>
                  <p className="text-[11px] text-slate-500">Total units</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                    {wh.totalUnits.toLocaleString()}
                  </p>
                </div>
                <div className="border-x border-slate-200">
                  <p className="text-[11px] text-slate-500">Available</p>
                  <p className="mt-0.5 text-sm font-bold text-indigo-600 tabular-nums">
                    {wh.availableUnits.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Reserved</p>
                  <p className="mt-0.5 text-sm font-bold text-sky-600 tabular-nums">
                    {wh.reservedUnits.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Capacity utilization progress bar */}
              <div className="mt-4 space-y-2.5">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">
                      Capacity Utilization
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {utilizationPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${utilizationPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500">Reserved Share</span>
                    <span className="font-medium text-slate-700 tabular-nums">
                      {reservedPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-sky-500"
                      style={{ width: `${reservedPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <RefreshCw className="h-3 w-3" />
                  Synced {wh.lastSync}
                </span>
                <span className="tabular-nums">
                  Cap: {wh.capacityUnits.toLocaleString()}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
