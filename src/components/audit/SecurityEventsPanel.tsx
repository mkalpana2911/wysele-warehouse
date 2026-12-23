import { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { AuditLogEntry } from '../../types/audit';

interface SecurityEventsPanelProps {
  logs: AuditLogEntry[];
  onViewDetails: (entry: AuditLogEntry) => void;
}

export function SecurityEventsPanel({
  logs,
  onViewDetails,
}: SecurityEventsPanelProps) {
  const [userFilter, setUserFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const securityLogs = useMemo(
    () =>
      logs.filter(
        (l) =>
          l.category === 'Authentication' ||
          l.result === 'Failed' ||
          l.result === 'Denied'
      ),
    [logs]
  );

  const users = useMemo(
    () => [
      'All',
      ...Array.from(new Set(securityLogs.map((l) => l.username))).sort(),
    ],
    [securityLogs]
  );

  const eventTypes = useMemo(
    () => [
      'All',
      ...Array.from(new Set(securityLogs.map((l) => l.action))).sort(),
    ],
    [securityLogs]
  );

  const filtered = useMemo(() => {
    return securityLogs.filter((l) => {
      if (userFilter !== 'All' && l.username !== userFilter) return false;
      if (typeFilter !== 'All' && l.action !== typeFilter) return false;
      if (dateFilter && l.dateIso !== dateFilter) return false;
      return true;
    });
  }, [securityLogs, userFilter, typeFilter, dateFilter]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Security &amp; Access Monitoring (Simulated)
            </h3>
            <p className="text-xs text-slate-500">
              Failed logins, role permission violations, invalid warehouse
              access, and rejected signatures
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            {users.map((u) => (
              <option key={u} value={u}>
                {u === 'All' ? 'All Users' : u}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            {eventTypes.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Event Types' : t}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Audit ID</th>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Event Type</th>
              <th className="px-4 py-3">IP Address</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-xs text-slate-500"
                >
                  No security events match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-600">
                    <button
                      type="button"
                      onClick={() => onViewDetails(entry)}
                      className="hover:underline cursor-pointer"
                    >
                      {entry.id}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-slate-500 tabular-nums whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {entry.username}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {entry.action}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                    {entry.ipAddress}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {entry.description}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        entry.result === 'Success'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : entry.result === 'Failed'
                            ? 'border-amber-200 bg-amber-50 text-amber-700'
                            : 'border-rose-200 bg-rose-50 text-rose-700'
                      }`}
                    >
                      {entry.result}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
