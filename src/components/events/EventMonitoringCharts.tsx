import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  CopyCheck,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EVENTS_OVER_TIME_DATA } from '../../data/mockEventsData';

export function EventSummaryCards({
  summary,
}: {
  summary: {
    total: number;
    processed: number;
    pending: number;
    duplicates: number;
    failed: number;
    gaps: number;
  };
}) {
  const cards = [
    { label: 'Total Incoming', value: summary.total, icon: Activity, iconCls: 'text-indigo-600', valCls: 'text-slate-900' },
    { label: 'Processed', value: summary.processed, icon: CheckCircle2, iconCls: 'text-emerald-600', valCls: 'text-emerald-600' },
    { label: 'Pending / Buffered', value: summary.pending, icon: Clock, iconCls: 'text-amber-600', valCls: 'text-amber-600' },
    { label: 'Duplicate Events', value: summary.duplicates, icon: CopyCheck, iconCls: 'text-purple-600', valCls: 'text-purple-600' },
    { label: 'Failed Events', value: summary.failed, icon: XCircle, iconCls: 'text-rose-600', valCls: 'text-rose-600' },
    { label: 'Sequence Gaps', value: summary.gaps, icon: AlertTriangle, iconCls: 'text-amber-600', valCls: 'text-amber-600' },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">{c.label}</span>
              <Icon className={`h-4 w-4 ${c.iconCls}`} />
            </div>
            <p className={`mt-2.5 text-2xl font-bold tabular-nums ${c.valCls}`}>
              {c.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function EventMonitoringCharts({
  statusChartData,
  warehouseChartData,
}: {
  statusChartData: Array<{ name: string; count: number; color: string }>;
  warehouseChartData: Array<{ warehouse: string; events: number }>;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <h3 className="text-xs font-semibold text-slate-900">
          Processing Status Distribution
        </h3>
        <div className="mt-3 h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={statusChartData}
              margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
              barSize={24}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {statusChartData.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <h3 className="text-xs font-semibold text-slate-900">
          Incoming Events Over Time
        </h3>
        <div className="mt-3 h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={EVENTS_OVER_TIME_DATA}
              margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="processed" stroke="#4f46e5" fill="#eef2ff" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <h3 className="text-xs font-semibold text-slate-900">
          Events Grouped by Warehouse
        </h3>
        <div className="mt-3 h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={warehouseChartData}
              margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
              barSize={26}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="warehouse" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="events" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
