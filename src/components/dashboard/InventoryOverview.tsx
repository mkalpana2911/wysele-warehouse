import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle } from 'lucide-react';
import type { InventorySummaryData } from '../../types/dashboard';

interface InventoryOverviewProps {
  summary: InventorySummaryData;
}

export function InventoryOverview({ summary }: InventoryOverviewProps) {
  const availablePct = Math.round(
    (summary.availableStock / summary.totalOnHand) * 100
  );
  const reservedPct = 100 - availablePct;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Inventory Overview
          </h3>
          <p className="text-xs text-slate-500">
            Stock allocation and warehouse distribution across active nodes
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
          <span className="tabular-nums">{summary.lowStockItems}</span>
          <span>low-stock items</span>
        </div>
      </div>

      {/* Summary stat strip */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Total On-Hand
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
            {summary.totalOnHand.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500">Units</p>
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Available Stock
          </p>
          <p className="mt-1 text-lg font-bold text-indigo-600 tabular-nums">
            {summary.availableStock.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500">{availablePct}% of on-hand</p>
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Reserved Stock
          </p>
          <p className="mt-1 text-lg font-bold text-sky-600 tabular-nums">
            {summary.reservedStock.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500">{reservedPct}% allocated</p>
        </div>

        <div className="rounded-lg border border-amber-100 bg-amber-50/50 p-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-amber-700">
            Low-Stock Items
          </p>
          <p className="mt-1 text-lg font-bold text-amber-700 tabular-nums">
            {summary.lowStockItems}
          </p>
          <p className="text-[11px] text-amber-600">Below reorder level</p>
        </div>
      </div>

      {/* Distribution bar + Legend */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
          <span className="font-medium">Global Stock Distribution</span>
          <span className="tabular-nums text-slate-500">
            {summary.totalOnHand.toLocaleString()} total units
          </span>
        </div>
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="bg-indigo-600 transition-all"
            style={{ width: `${availablePct}%` }}
            title={`Available: ${summary.availableStock.toLocaleString()} units`}
          />
          <div
            className="bg-sky-500 transition-all"
            style={{ width: `${reservedPct}%` }}
            title={`Reserved: ${summary.reservedStock.toLocaleString()} units`}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
          {summary.distribution.map((item) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-xs"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.name}:</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {item.units.toLocaleString()} ({item.percentage}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recharts stacked bar chart by warehouse */}
      <div className="mt-5 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={summary.warehouseBreakdown}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            barSize={32}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="warehouse"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: '#f8fafc' }}
              contentStyle={{
                backgroundColor: '#ffffff',
                borderColor: '#e2e8f0',
                borderRadius: '8px',
                fontSize: '12px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.06)',
              }}
            />
            <Bar
              dataKey="available"
              name="Available Units"
              stackId="stock"
              fill="#4f46e5"
              radius={[0, 0, 4, 4]}
            />
            <Bar
              dataKey="reserved"
              name="Reserved Units"
              stackId="stock"
              fill="#0ea5e9"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
