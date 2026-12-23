import { useState } from 'react';
import {
  ArrowLeftRight,
  Download,
  FileText,
  Mail,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
} from 'lucide-react';
import { RECENT_MOVEMENTS } from '../../data/mockDashboardData';
import type { DemoSessionUser } from '../../types/auth';
import type { ManagedOrder } from '../../types/orders';
import type { WarehouseRecord } from '../../types/warehouses';

interface CustomerProfileViewProps {
  currentUser: DemoSessionUser;
  orders: ManagedOrder[];
}

export function CustomerProfileView({
  currentUser,
  orders,
}: CustomerProfileViewProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <User className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {currentUser.name}
              </h2>
              <p className="text-xs text-slate-500">
                Customer Portal Account &middot; ID: {currentUser.id}
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Active Account
          </span>
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Email Address
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <Mail className="h-4 w-4 text-indigo-500" />
              {currentUser.email}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Assigned Role
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {currentUser.role}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Total Tracked Orders
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <ShoppingBag className="h-4 w-4 text-indigo-500" />
              {orders.length} Orders
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

interface StockMovementsViewProps {
  globalSearch: string;
  assignedWarehouseCode: string | null;
  readOnly?: boolean;
}

export function StockMovementsView({
  globalSearch,
  assignedWarehouseCode,
  readOnly = false,
}: StockMovementsViewProps) {
  const [localQuery, setLocalQuery] = useState('');
  const effectiveQuery = (localQuery || globalSearch).trim().toLowerCase();

  const filtered = RECENT_MOVEMENTS.filter((mv) => {
    if (
      assignedWarehouseCode &&
      !mv.warehouse.toLowerCase().includes(assignedWarehouseCode.slice(3, 6).toLowerCase()) &&
      !mv.warehouse.toLowerCase().includes(assignedWarehouseCode.toLowerCase())
    ) {
      // Match city name for HYD/CHE/BLR
      const cityMap: Record<string, string> = {
        'WH-HYD-001': 'hyderabad',
        'WH-CHE-002': 'chennai',
        'WH-BLR-003': 'bangalore',
      };
      const expectedCity = cityMap[assignedWarehouseCode];
      if (expectedCity && !mv.warehouse.toLowerCase().includes(expectedCity)) {
        return false;
      }
    }
    if (!effectiveQuery) return true;
    return (
      mv.productName.toLowerCase().includes(effectiveQuery) ||
      mv.sku.toLowerCase().includes(effectiveQuery) ||
      mv.warehouse.toLowerCase().includes(effectiveQuery) ||
      mv.movementType.toLowerCase().includes(effectiveQuery)
    );
  });

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <ArrowLeftRight className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Stock Movements {assignedWarehouseCode ? `· ${assignedWarehouseCode}` : ''}
            </h2>
            <p className="text-xs text-slate-500">
              {readOnly
                ? 'Read-only inventory movement history across warehouse nodes.'
                : 'Track stock receipts, reservations, dispatches, and adjustments.'}
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Filter by SKU, product, type..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Product / SKU</th>
              <th className="px-5 py-3">Warehouse</th>
              <th className="px-5 py-3">Movement Type</th>
              <th className="px-5 py-3">Quantity</th>
              <th className="px-5 py-3">Timestamp</th>
              <th className="px-5 py-3">Actor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                  No matching stock movements found.
                </td>
              </tr>
            ) : (
              filtered.map((mv) => (
                <tr key={mv.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{mv.productName}</p>
                    <p className="font-mono text-[11px] text-slate-500">{mv.sku}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{mv.warehouse}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {mv.movementType}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold tabular-nums text-slate-900">
                    {mv.quantityDelta > 0 ? `+${mv.quantityDelta}` : mv.quantityDelta}
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">{mv.timestamp}</td>
                  <td className="px-5 py-3.5 text-slate-700">{mv.userResponsible}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

interface FulfilmentReportsViewProps {
  warehouses: WarehouseRecord[];
  orders: ManagedOrder[];
  onOpenExportModal: () => void;
}

export function FulfilmentReportsView({
  warehouses,
  orders,
  onOpenExportModal,
}: FulfilmentReportsViewProps) {
  const totalUnits = warehouses.reduce((sum, w) => sum + w.totalUnits, 0);
  const availableUnits = warehouses.reduce((sum, w) => sum + w.availableUnits, 0);
  const shippedOrders = orders.filter(
    (o) => o.status === 'Shipped' || o.status === 'Delivered'
  ).length;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Fulfilment Operational Reports
            </h2>
            <p className="text-xs text-slate-500">
              Consolidated network capacity, order fulfilment throughput, and exportable snapshots.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenExportModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Generate Report</span>
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Package className="h-4 w-4 text-indigo-600" />
              <span>Total Network Stock</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {totalUnits.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {availableUnits.toLocaleString()} units available for allocation
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <FileText className="h-4 w-4 text-indigo-600" />
              <span>Active Warehouses</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {warehouses.filter((w) => w.status === 'Active').length} / {warehouses.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Operational across regional hubs
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <ShoppingBag className="h-4 w-4 text-indigo-600" />
              <span>Fulfilled Orders</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {shippedOrders} / {orders.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Shipped or delivered in current cycle
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
