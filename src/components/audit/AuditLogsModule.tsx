import { useMemo, useState } from 'react';
import {
  Activity,
  Boxes,
  Calendar,
  FileClock,
  GitBranch,
  Shield,
  ShieldAlert,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AUDIT_ACTIVITY_OVER_TIME } from '../../data/mockAuditData';
import type { AuditLogEntry, AuditRole } from '../../types/audit';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { AuditLogDetailsView } from './AuditLogDetailsView';
import { AuditLogsTable } from './AuditLogsTable';
import { DateRangeReportModal } from './DateRangeReportModal';
import { EntityActivityTimeline } from './EntityActivityTimeline';
import { SecurityEventsPanel } from './SecurityEventsPanel';

interface AuditLogsModuleProps {
  logs: AuditLogEntry[];
  globalSearch: string;
  sessionRole?: AuditRole;
  sessionWarehouseId?: string | null;
  onNotify: (message: string) => void;
}

type AuditTab = 'logs' | 'timeline' | 'security';

const ROLES: AuditRole[] = [
  'Admin',
  'Fulfilment Manager',
  'Warehouse Operator',
  'Auditor',
];

function downloadCsvFile(records: AuditLogEntry[], filename: string) {
  const header = [
    'Audit ID',
    'Timestamp',
    'User',
    'Role',
    'Action',
    'Category',
    'Module',
    'Entity ID',
    'Description',
    'IP Address',
    'Result',
  ].join(',');

  const rows = records.map((r) =>
    [
      r.id,
      `"${r.timestamp}"`,
      `"${r.username}"`,
      `"${r.userRole}"`,
      `"${r.action}"`,
      `"${r.category}"`,
      `"${r.module}"`,
      r.entityId,
      `"${r.description.replace(/"/g, '""')}"`,
      r.ipAddress,
      r.result,
    ].join(',')
  );

  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AuditLogsModule({
  logs,
  globalSearch,
  sessionRole,
  sessionWarehouseId,
  onNotify,
}: AuditLogsModuleProps) {
  const [role, setRole] = useState<AuditRole>(sessionRole ?? 'Admin');
  const assignedWarehouseId = sessionWarehouseId ?? 'wh-01';
  const [activeTab, setActiveTab] = useState<AuditTab>('logs');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [pendingCsvExport, setPendingCsvExport] = useState<
    AuditLogEntry[] | null
  >(null);

  // Role-based visibility scope
  const scopedLogs = useMemo(() => {
    if (role === 'Warehouse Operator') {
      return logs.filter(
        (l) => !l.warehouseId || l.warehouseId === assignedWarehouseId
      );
    }
    if (role === 'Fulfilment Manager') {
      return logs.filter((l) => l.category !== 'User Management');
    }
    return logs;
  }, [logs, role, assignedWarehouseId]);

  const summary = useMemo(() => {
    const todayIso = '2026-12-18';
    const total = scopedLogs.length;
    const today = scopedLogs.filter((l) => l.dateIso === todayIso).length;
    const userActions = scopedLogs.filter(
      (l) => !l.userId.startsWith('SYS-')
    ).length;
    const inventoryChanges = scopedLogs.filter(
      (l) => l.category === 'Inventory' || l.category === 'Reconciliation'
    ).length;
    const securityEvents = scopedLogs.filter(
      (l) =>
        l.category === 'Authentication' ||
        l.result === 'Failed' ||
        l.result === 'Denied'
    ).length;
    const failedOrDenied = scopedLogs.filter(
      (l) => l.result === 'Failed' || l.result === 'Denied'
    ).length;

    return {
      total,
      today,
      userActions,
      inventoryChanges,
      securityEvents,
      failedOrDenied,
    };
  }, [scopedLogs]);

  const categoryChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const l of scopedLogs) {
      counts[l.category] = (counts[l.category] ?? 0) + 1;
    }
    return Object.entries(counts).map(([category, count]) => ({
      category,
      count,
    }));
  }, [scopedLogs]);

  const userChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const l of scopedLogs) {
      counts[l.username] = (counts[l.username] ?? 0) + 1;
    }
    return Object.entries(counts)
      .map(([user, count]) => ({ user, count }))
      .slice(0, 6);
  }, [scopedLogs]);

  const selectedEntry = useMemo(
    () => scopedLogs.find((l) => l.id === selectedEntryId) ?? null,
    [scopedLogs, selectedEntryId]
  );

  const handleConfirmCsvExport = () => {
    if (!pendingCsvExport) return;
    const filename = `stockflow-audit-logs-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    downloadCsvFile(pendingCsvExport, filename);
    onNotify(`Exported ${pendingCsvExport.length} audit record(s) to ${filename}.`);
    setPendingCsvExport(null);
  };

  const handleExportSingleRecord = (entry: AuditLogEntry) => {
    const filename = `${entry.id}.csv`;
    downloadCsvFile([entry], filename);
    onNotify(`Exported audit record ${entry.id}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Role Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Audit Logs
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Immutable, read-only audit trail of user actions, inventory
            mutations, and security events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs">
            <Shield className="h-3.5 w-3.5 text-indigo-600" />
            <span className="text-slate-500">Role:</span>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value as AuditRole);
                setSelectedEntryId(null);
              }}
              aria-label="Simulated audit role"
              className="font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {!selectedEntry && (
            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 cursor-pointer"
            >
              <Calendar className="h-4 w-4" />
              <span>Date-Range Report</span>
            </button>
          )}
        </div>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Audit Events
            </span>
            <FileClock className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summary.total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Today&apos;s Activities
            </span>
            <Activity className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-sky-600 tabular-nums">
            {summary.today}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              User Actions
            </span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summary.userActions}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Inventory Changes
            </span>
            <Boxes className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summary.inventoryChanges}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Security Events
            </span>
            <ShieldAlert className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-amber-600 tabular-nums">
            {summary.securityEvents}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Failed / Denied
            </span>
            <XCircle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-rose-600 tabular-nums">
            {summary.failedOrDenied}
          </p>
        </div>
      </div>

      {/* Details View OR Tabs */}
      {selectedEntry ? (
        <AuditLogDetailsView
          entry={selectedEntry}
          onBack={() => setSelectedEntryId(null)}
          onExportRecord={handleExportSingleRecord}
        />
      ) : (
        <>
          <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'logs'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileClock className="h-3.5 w-3.5" />
              <span>Audit Logs</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'timeline'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>Activity Timeline</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'security'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Security Events ({summary.securityEvents})</span>
            </button>
          </div>

          {activeTab === 'logs' && (
            <div className="space-y-6">
              {/* 3 Charts */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <h3 className="text-xs font-semibold text-slate-900">
                    Audit Activity Over Time
                  </h3>
                  <div className="mt-3 h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={AUDIT_ACTIVITY_OVER_TIME}
                        margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#e2e8f0"
                        />
                        <XAxis
                          dataKey="day"
                          tick={{ fill: '#64748b', fontSize: 11 }}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: '#64748b', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="events"
                          stroke="#4f46e5"
                          fill="#eef2ff"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <h3 className="text-xs font-semibold text-slate-900">
                    Events by Category
                  </h3>
                  <div className="mt-3 h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={categoryChartData}
                        margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                        barSize={20}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#e2e8f0"
                        />
                        <XAxis
                          dataKey="category"
                          tick={{ fill: '#64748b', fontSize: 9 }}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: '#64748b', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          fill="#0ea5e9"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <h3 className="text-xs font-semibold text-slate-900">
                    Activity Grouped by User
                  </h3>
                  <div className="mt-3 h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={userChartData}
                        margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                        barSize={20}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#e2e8f0"
                        />
                        <XAxis
                          dataKey="user"
                          tick={{ fill: '#64748b', fontSize: 9 }}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: '#64748b', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          fill="#4f46e5"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <AuditLogsTable
                logs={scopedLogs}
                globalSearch={globalSearch}
                onViewDetails={(entry) => setSelectedEntryId(entry.id)}
                onRequestExportCsv={(filtered) => setPendingCsvExport(filtered)}
              />
            </div>
          )}

          {activeTab === 'timeline' && (
            <EntityActivityTimeline logs={scopedLogs} />
          )}

          {activeTab === 'security' && (
            <SecurityEventsPanel
              logs={scopedLogs}
              onViewDetails={(entry) => setSelectedEntryId(entry.id)}
            />
          )}
        </>
      )}

      {/* Export Filtered CSV Confirmation */}
      <ConfirmDialog
        open={Boolean(pendingCsvExport)}
        title="Export Filtered Audit Logs?"
        description={`Export ${pendingCsvExport?.length ?? 0} filtered audit record(s) to CSV?`}
        confirmLabel="Export CSV"
        variant="warning"
        onConfirm={handleConfirmCsvExport}
        onCancel={() => setPendingCsvExport(null)}
      />

      {/* Date Range Report Modal */}
      <DateRangeReportModal
        open={reportModalOpen}
        logs={scopedLogs}
        onClose={() => setReportModalOpen(false)}
        onExportCsv={(records, filename) => {
          downloadCsvFile(records, filename);
          onNotify(`Generated report ${filename} (${records.length} records).`);
        }}
      />
    </div>
  );
}
