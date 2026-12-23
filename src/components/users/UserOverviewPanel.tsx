import { useMemo } from 'react';
import {
  Ban,
  Briefcase,
  CheckCircle2,
  Clock,
  PauseCircle,
  Shield,
  ShoppingBag,
  UserCheck,
  Users,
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
import type { AuditLogEntry } from '../../types/audit';
import type { SystemRole, SystemUser } from '../../types/users';
import type { WarehouseRecord } from '../../types/warehouses';

interface UserOverviewPanelProps {
  users: SystemUser[];
  warehouses: WarehouseRecord[];
  auditLogs: AuditLogEntry[];
  onSelectUser: (user: SystemUser) => void;
}

const ROLES: SystemRole[] = [
  'Admin',
  'Fulfilment Manager',
  'Warehouse Operator',
  'Auditor',
  'Customer',
];

export function UserOverviewPanel({
  users,
  warehouses: _warehouses,
  auditLogs,
  onSelectUser,
}: UserOverviewPanelProps) {
  const stats = useMemo(() => {
    return {
      total: users.length,
      active: users.filter((u) => u.status === 'Active').length,
      inactive: users.filter((u) => u.status === 'Inactive').length,
      suspended: users.filter((u) => u.status === 'Suspended').length,
      pending: users.filter((u) => u.status === 'Pending Invitation').length,
      admins: users.filter((u) => u.role === 'Admin').length,
      managers: users.filter((u) => u.role === 'Fulfilment Manager').length,
      operators: users.filter((u) => u.role === 'Warehouse Operator').length,
      auditors: users.filter((u) => u.role === 'Auditor').length,
      customers: users.filter((u) => u.role === 'Customer').length,
    };
  }, [users]);

  const roleChartData = useMemo(
    () =>
      ROLES.map((r) => ({
        role: r
          .replace('Warehouse ', 'WH ')
          .replace('Fulfilment ', 'Fulfil. '),
        count: users.filter((u) => u.role === r).length,
      })),
    [users]
  );

  const statusChartData = useMemo(
    () => [
      { status: 'Active', count: stats.active, color: '#10b981' },
      { status: 'Pending', count: stats.pending, color: '#f59e0b' },
      { status: 'Inactive', count: stats.inactive, color: '#64748b' },
      { status: 'Suspended', count: stats.suspended, color: '#e11d48' },
    ],
    [stats]
  );

  const registrationTrendData = useMemo(() => {
    const countsByMonth: Record<string, number> = {};
    for (const u of users) {
      const monthKey = u.createdDateIso ? u.createdDateIso.slice(0, 7) : '2026-12';
      countsByMonth[monthKey] = (countsByMonth[monthKey] ?? 0) + 1;
    }
    return Object.entries(countsByMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, count }));
  }, [users]);

  const recentlyAdded = useMemo(
    () =>
      [...users]
        .sort((a, b) => b.createdDateIso.localeCompare(a.createdDateIso))
        .slice(0, 4),
    [users]
  );

  const recentLogins = useMemo(
    () =>
      auditLogs
        .filter((l) => l.action === 'Login' || l.action === 'Failed Login')
        .slice(0, 4),
    [auditLogs]
  );

  const recentChanges = useMemo(
    () =>
      auditLogs
        .filter((l) => l.category === 'User Management')
        .slice(0, 4),
    [auditLogs]
  );

  const cards = [
    { label: 'Total Users', value: stats.total, icon: Users, color: 'text-indigo-600' },
    { label: 'Active Users', value: stats.active, icon: CheckCircle2, color: 'text-emerald-600' },
    { label: 'Inactive Users', value: stats.inactive, icon: PauseCircle, color: 'text-slate-500' },
    { label: 'Suspended Users', value: stats.suspended, icon: Ban, color: 'text-rose-600' },
    { label: 'Pending Invitations', value: stats.pending, icon: Clock, color: 'text-amber-600' },
    { label: 'Total Roles', value: ROLES.length, icon: Shield, color: 'text-indigo-600' },
    { label: 'Fulfilment Managers', value: stats.managers, icon: Briefcase, color: 'text-sky-600' },
    { label: 'WH Operators', value: stats.operators, icon: UserCheck, color: 'text-indigo-600' },
    { label: 'Auditors', value: stats.auditors, icon: Users, color: 'text-slate-600' },
    { label: 'Customers', value: stats.customers, icon: ShoppingBag, color: 'text-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      {/* 10 Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 truncate">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${card.color}`} />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* 3 Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <h3 className="text-xs font-semibold text-slate-900">
            Users by Role
          </h3>
          <div className="mt-3 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={roleChartData}
                margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                barSize={22}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="role"
                  tick={{ fill: '#64748b', fontSize: 10 }}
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
            Account Status Distribution
          </h3>
          <div className="mt-3 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusChartData}
                margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                barSize={24}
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
            User Registration Trends
          </h3>
          <div className="mt-3 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={registrationTrendData}
                margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                barSize={24}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3 Activity Lists */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <h3 className="text-xs font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Recently Added Users
          </h3>
          <ul className="mt-3 divide-y divide-slate-100 text-xs">
            {recentlyAdded.map((u) => (
              <li
                key={u.id}
                className="flex items-center justify-between py-2 first:pt-0 last:pb-0"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectUser(u)}
                    className="font-semibold text-slate-900 hover:text-indigo-600 cursor-pointer"
                  >
                    {u.fullName}
                  </button>
                  <p className="text-[11px] text-slate-500">{u.role}</p>
                </div>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {u.createdDate}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <h3 className="text-xs font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Recent Login Activity
          </h3>
          <ul className="mt-3 divide-y divide-slate-100 text-xs">
            {recentLogins.length === 0 ? (
              <li className="py-4 text-center text-slate-400">
                No recent login events.
              </li>
            ) : (
              recentLogins.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center justify-between py-2 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{l.username}</p>
                    <p className="text-[11px] text-slate-500">
                      {l.action} ({l.result})
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {l.timestamp}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <h3 className="text-xs font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Recent Account Changes
          </h3>
          <ul className="mt-3 divide-y divide-slate-100 text-xs">
            {recentChanges.length === 0 ? (
              <li className="py-4 text-center text-slate-400">
                No account changes recorded yet.
              </li>
            ) : (
              recentChanges.map((c) => (
                <li key={c.id} className="py-2 first:pt-0 last:pb-0">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-900">
                      {c.action}
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {c.timestamp}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 truncate">
                    {c.description}
                  </p>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
