import { useMemo } from 'react';
import {
  Boxes,
  Building2,
  CheckCircle2,
  PauseCircle,
  Users,
  Wrench,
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
import type { SystemUser } from '../../types/users';
import type {
  WarehouseActivity,
  WarehouseRecord,
} from '../../types/warehouses';

interface WarehouseOverviewPanelProps {
  warehouses: WarehouseRecord[];
  users: SystemUser[];
  activities: WarehouseActivity[];
  onSelectWarehouse: (warehouse: WarehouseRecord) => void;
}

export function WarehouseOverviewPanel({
  warehouses,
  users,
  activities,
  onSelectWarehouse,
}: WarehouseOverviewPanelProps) {
  const stats = useMemo(() => {
    const total = warehouses.length;
    const active = warehouses.filter((w) => w.status === 'Active').length;
    const inactive = warehouses.filter((w) => w.status === 'Inactive').length;
    const maintenance = warehouses.filter(
      (w) => w.status === 'Maintenance'
    ).length;
    const assignedOperators = users.filter(
      (u) =>
        u.role === 'Warehouse Operator' &&
        u.assignedWarehouseIds.some((id) =>
          warehouses.some((w) => w.id === id)
        )
    ).length;
    const totalCapacity = warehouses.reduce(
      (sum, w) => sum + w.capacityUnits,
      0
    );

    return {
      total,
      active,
      inactive,
      maintenance,
      assignedOperators,
      totalCapacity,
    };
  }, [warehouses, users]);

  const cityChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const wh of warehouses) {
      counts[wh.city] = (counts[wh.city] ?? 0) + 1;
    }
    return Object.entries(counts).map(([city, count]) => ({ city, count }));
  }, [warehouses]);

  const statusChartData = useMemo(
    () => [
      { status: 'Active', count: stats.active, color: '#10b981' },
      { status: 'Maintenance', count: stats.maintenance, color: '#f59e0b' },
      { status: 'Inactive', count: stats.inactive, color: '#64748b' },
    ],
    [stats]
  );

  const capacityChartData = useMemo(
    () =>
      warehouses.map((wh) => ({
        code: wh.code,
        used: wh.totalUnits,
        capacity: wh.capacityUnits,
      })),
    [warehouses]
  );

  const cards = [
    {
      label: 'Total Warehouses',
      value: stats.total.toLocaleString(),
      icon: Building2,
      color: 'text-indigo-600',
    },
    {
      label: 'Active Warehouses',
      value: stats.active.toLocaleString(),
      icon: CheckCircle2,
      color: 'text-emerald-600',
    },
    {
      label: 'Inactive Warehouses',
      value: stats.inactive.toLocaleString(),
      icon: PauseCircle,
      color: 'text-slate-500',
    },
    {
      label: 'Under Maintenance',
      value: stats.maintenance.toLocaleString(),
      icon: Wrench,
      color: 'text-amber-600',
    },
    {
      label: 'Assigned Operators',
      value: stats.assignedOperators.toLocaleString(),
      icon: Users,
      color: 'text-sky-600',
    },
    {
      label: 'Total Storage Capacity',
      value: stats.totalCapacity.toLocaleString(),
      icon: Boxes,
      color: 'text-indigo-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 6 Statistic Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 truncate">
                  {c.label}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${c.color}`} />
              </div>
              <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
                {c.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* 3 Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <h3 className="text-xs font-semibold text-slate-900">
            Warehouse Distribution by City
          </h3>
          <div className="mt-3 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={cityChartData}
                margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                barSize={26}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="city"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <h3 className="text-xs font-semibold text-slate-900">
            Warehouse Status Overview
          </h3>
          <div className="mt-3 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusChartData}
                margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                barSize={28}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="status"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {statusChartData.map((d) => (
                    <Cell key={d.status} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <h3 className="text-xs font-semibold text-slate-900">
            Warehouse Capacity Overview
          </h3>
          <div className="mt-3 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={capacityChartData}
                margin={{ top: 5, right: 5, left: -12, bottom: 0 }}
                barSize={18}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="code"
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Bar
                  dataKey="used"
                  name="On-Hand Stock"
                  fill="#4f46e5"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="capacity"
                  name="Total Capacity"
                  fill="#cbd5e1"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recently Added & Recent Activities */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2.5">
            Recently Added Warehouses
          </h3>
          <ul className="mt-3 divide-y divide-slate-100 text-xs">
            {[...warehouses]
              .reverse()
              .slice(0, 4)
              .map((wh) => (
                <li
                  key={wh.id}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectWarehouse(wh)}
                      className="font-semibold text-slate-900 hover:text-indigo-600 cursor-pointer"
                    >
                      {wh.name}
                    </button>
                    <p className="text-[11px] text-slate-500">
                      <span className="font-mono">{wh.code}</span> &middot;{' '}
                      {wh.city}, {wh.state}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {wh.createdDate}
                  </span>
                </li>
              ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2.5">
            Recent Warehouse Activities
          </h3>
          <ul className="mt-3 divide-y divide-slate-100 text-xs">
            {activities.slice(0, 4).map((act) => (
              <li
                key={act.id}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 pr-3">
                  <p className="font-semibold text-slate-900">{act.type}</p>
                  <p className="text-[11px] text-slate-600 truncate">
                    {act.description} &middot; {act.actor}
                  </p>
                </div>
                <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                  {act.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
