import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import type {
  Product,
  ProductWarehouseInventory,
} from '../../types/products';
import type { StockTransfer, WarehouseRecord } from '../../types/warehouses';

interface WarehouseOperationsViewProps {
  warehouses: WarehouseRecord[];
  products: Product[];
  inventoryRecords: ProductWarehouseInventory[];
  transfers: StockTransfer[];
  onSelectWarehouse: (warehouse: WarehouseRecord) => void;
}

export function WarehouseOperationsView({
  warehouses,
  products,
  inventoryRecords,
  transfers,
  onSelectWarehouse,
}: WarehouseOperationsViewProps) {
  const reorderByProductId: Record<string, number> = {};
  for (const p of products) {
    reorderByProductId[p.id] = p.reorderLevel;
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-slate-900">
          Warehouse Operations &amp; Sync Telemetry
        </h3>
        <p className="text-xs text-slate-500">
          Live operational workload, outbound queues, and edge synchronization
          status across facilities
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {warehouses.map((wh) => {
          const pendingTransfers = transfers.filter(
            (t) =>
              (t.sourceWarehouseId === wh.id ||
                t.destinationWarehouseId === wh.id) &&
              t.status !== 'Received' &&
              t.status !== 'Cancelled'
          ).length;

          const lowStockAlerts = inventoryRecords.filter((inv) => {
            if (inv.warehouseId !== wh.id) return false;
            const reorder = reorderByProductId[inv.productId] ?? 20;
            return inv.onHand <= reorder;
          }).length;

          return (
            <div
              key={wh.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">
                    {wh.name}
                  </h4>
                  <p className="font-mono text-[11px] text-slate-500">
                    {wh.code}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    wh.status === 'Operational'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : wh.status === 'Maintenance'
                        ? 'border-amber-200 bg-amber-50 text-amber-700'
                        : 'border-slate-200 bg-slate-100 text-slate-600'
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {wh.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <ShoppingCart className="h-3.5 w-3.5 text-indigo-500" />
                    <span>Active Orders</span>
                  </div>
                  <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                    {wh.activeOrders}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Truck className="h-3.5 w-3.5 text-sky-500" />
                    <span>Pending Shipments</span>
                  </div>
                  <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                    {wh.pendingShipments}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <ArrowLeftRight className="h-3.5 w-3.5 text-indigo-500" />
                    <span>Pending Transfers</span>
                  </div>
                  <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                    {pendingTransfers}
                  </p>
                </div>

                <div
                  className={`rounded-lg border p-3 ${
                    lowStockAlerts > 0
                      ? 'border-amber-200 bg-amber-50/60'
                      : 'border-slate-100 bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <AlertTriangle
                      className={`h-3.5 w-3.5 ${
                        lowStockAlerts > 0
                          ? 'text-amber-600'
                          : 'text-slate-400'
                      }`}
                    />
                    <span>Low-Stock Alerts</span>
                  </div>
                  <p
                    className={`mt-1 text-base font-bold tabular-nums ${
                      lowStockAlerts > 0 ? 'text-amber-700' : 'text-slate-900'
                    }`}
                  >
                    {lowStockAlerts}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <RefreshCw className="h-3 w-3 text-emerald-600" />
                  Last sync: {wh.lastSync}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectWarehouse(wh)}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  <Clock className="h-3 w-3" />
                  <span>Inspect Node</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
