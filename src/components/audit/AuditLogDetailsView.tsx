import { ArrowLeft, Download, Globe, Lock } from 'lucide-react';
import type { AuditLogEntry } from '../../types/audit';

interface AuditLogDetailsViewProps {
  entry: AuditLogEntry;
  onBack: () => void;
  onExportRecord: (entry: AuditLogEntry) => void;
}

export function AuditLogDetailsView({
  entry,
  onBack,
  onExportRecord,
}: AuditLogDetailsViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 self-start cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Audit Logs</span>
        </button>

        <button
          type="button"
          onClick={() => onExportRecord(entry)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-indigo-600" />
          <span>Export Audit Record</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Event Information */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-mono text-lg font-bold text-slate-900">
                {entry.id}
              </h2>
              <p className="text-xs text-slate-500">{entry.timestamp}</p>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                entry.result === 'Success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : entry.result === 'Failed'
                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {entry.result}
            </span>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">User ID</dt>
              <dd className="font-mono text-slate-800">{entry.userId}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Username</dt>
              <dd className="font-semibold text-slate-900">{entry.username}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Role</dt>
              <dd className="text-slate-800">{entry.userRole}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Action</dt>
              <dd className="font-semibold text-indigo-600">{entry.action}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Module</dt>
              <dd className="text-slate-800">{entry.module}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Entity ID</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {entry.entityId}
              </dd>
            </div>
          </dl>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 flex items-start gap-2">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>
              Immutable audit entry. Editing or deleting audit logs is disabled.
            </span>
          </div>
        </div>

        {/* Change Details & Request Information */}
        <div className="xl:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Change Details
            </h3>
            <p className="text-xs text-slate-600">{entry.description}</p>
            {entry.reason && (
              <p className="text-xs text-slate-700">
                <strong>Reason:</strong> {entry.reason}
              </p>
            )}

            {entry.changes && entry.changes.length > 0 ? (
              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-3 py-2">Changed Field</th>
                      <th className="px-3 py-2">Previous Value</th>
                      <th className="px-3 py-2">New Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {entry.changes.map((chg) => (
                      <tr key={chg.field}>
                        <td className="px-3 py-2 font-medium text-slate-900">
                          {chg.field}
                        </td>
                        <td className="px-3 py-2 font-mono text-rose-600">
                          {chg.previousValue}
                        </td>
                        <td className="px-3 py-2 font-mono font-semibold text-emerald-600">
                          {chg.newValue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                No field-level delta recorded for this event.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">
                Request Information
              </h3>
            </div>
            <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Request ID</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900">
                  {entry.requestId}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">IP Address (Mock)</dt>
                <dd className="mt-0.5 font-mono text-slate-800">
                  {entry.ipAddress}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-slate-500">User Agent (Mock)</dt>
                <dd className="mt-0.5 font-mono text-[11px] text-slate-700 break-all">
                  {entry.userAgent}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
