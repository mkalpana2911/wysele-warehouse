import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  PackageCheck,
  Truck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ShipmentRecord, ShipmentRole } from '../../types/shipments';

export function ShipmentsSummaryCards({
  summary,
}: {
  summary: {
    total: number;
    pendingDispatch: number;
    readyToShip: number;
    inTransit: number;
    delivered: number;
    failed: number;
  };
}) {
  const cards = [
    { label: 'Total Shipments', value: summary.total, icon: Truck, color: 'text-indigo-600', valueCls: 'text-slate-900' },
    { label: 'Pending Dispatch', value: summary.pendingDispatch, icon: Clock, color: 'text-amber-600', valueCls: 'text-amber-600' },
    { label: 'Ready to Ship', value: summary.readyToShip, icon: PackageCheck, color: 'text-sky-600', valueCls: 'text-sky-600' },
    { label: 'In Transit', value: summary.inTransit, icon: Truck, color: 'text-indigo-600', valueCls: 'text-indigo-600' },
    { label: 'Delivered', value: summary.delivered, icon: CheckCircle2, color: 'text-emerald-600', valueCls: 'text-emerald-600' },
    { label: 'Failed Shipments', value: summary.failed, icon: AlertTriangle, color: 'text-rose-600', valueCls: 'text-rose-600' },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">{c.label}</span>
              <Icon className={`h-4 w-4 ${c.color}`} />
            </div>
            <p className={`mt-2.5 text-2xl font-bold tabular-nums ${c.valueCls}`}>
              {c.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function ShipmentsOverviewCharts({
  chartData,
  recentActivities,
}: {
  chartData: Array<{ name: string; count: number; color: string }>;
  recentActivities: Array<{
    id: string;
    shipmentId: string;
    timestamp: string;
    event: string;
    description: string;
  }>;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-7">
        <h3 className="text-sm font-semibold text-slate-900">
          Shipment Status Overview
        </h3>
        <p className="text-xs text-slate-500">
          Current distribution of shipments by lifecycle stage
        </p>
        <div className="mt-4 h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              barSize={32}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" name="Shipments" radius={[4, 4, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Recent Shipment Activity
        </h3>
        <p className="text-xs text-slate-500">
          Latest packing, dispatch, and delivery events
        </p>
        <ul className="mt-3 divide-y divide-slate-100 text-xs">
          {recentActivities.map((act) => (
            <li key={act.id} className="py-2.5 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-indigo-600">
                  {act.shipmentId}
                </span>
                <span className="text-[11px] text-slate-400">
                  {act.timestamp}
                </span>
              </div>
              <p className="mt-0.5 text-slate-700">
                <strong>{act.event}:</strong> {act.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ShipmentsTrackingTable({
  shipments,
  role,
  assignedWarehouseId,
  onUpdateTracking,
}: {
  shipments: ShipmentRecord[];
  role: ShipmentRole;
  assignedWarehouseId: string;
  onUpdateTracking: (shp: ShipmentRecord) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th className="px-4 py-3">Shipment ID</th>
            <th className="px-4 py-3">Tracking Number</th>
            <th className="px-4 py-3">Carrier</th>
            <th className="px-4 py-3">Current Location</th>
            <th className="px-4 py-3">Dispatch Date</th>
            <th className="px-4 py-3">Expected Delivery</th>
            <th className="px-4 py-3">Delivery Status</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {shipments
            .filter(
              (s) =>
                role !== 'Warehouse Operator' ||
                s.warehouseId === assignedWarehouseId
            )
            .map((shp) => (
              <tr key={shp.id} className="hover:bg-slate-50/80">
                <td className="px-4 py-3 font-mono font-semibold text-indigo-600">
                  {shp.id}
                </td>
                <td className="px-4 py-3 font-mono text-slate-800">
                  {shp.tracking.trackingNumber}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {shp.tracking.carrierName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {shp.tracking.currentLocation}
                </td>
                <td className="px-4 py-3 text-slate-500 tabular-nums">
                  {shp.dispatchDate}
                </td>
                <td className="px-4 py-3 text-slate-600 tabular-nums">
                  {shp.expectedDeliveryDate}
                </td>
                <td className="px-4 py-3 font-medium text-slate-800">
                  {shp.tracking.deliveryStatus}
                </td>
                <td className="px-4 py-3 text-right">
                  {role !== 'Auditor' ? (
                    <button
                      type="button"
                      onClick={() => onUpdateTracking(shp)}
                      className="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                    >
                      Update
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      Read-only
                    </span>
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
