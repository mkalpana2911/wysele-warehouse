import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Search, X } from 'lucide-react';
import type { AuditLogEntry } from '../../types/audit';

interface EntityActivityTimelineProps {
  logs: AuditLogEntry[];
}

const QUICK_EXAMPLES = [
  'ORD-2026-4812',
  'RES-2026-3012',
  'SHP-2026-3021',
  'REC-2026-0410',
  'STR-SSD-0005',
];

export function EntityActivityTimeline({ logs }: EntityActivityTimelineProps) {
  const [entityQuery, setEntityQuery] = useState('ORD-2026-4812');

  const matchingLogs = useMemo(() => {
    const q = entityQuery.trim().toLowerCase();
    if (!q) return [];
    return logs
      .filter(
        (l) =>
          l.entityId.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          (l.reason && l.reason.toLowerCase().includes(q))
      )
      .sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  }, [logs, entityQuery]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Entity Activity Timeline
          </h3>
          <p className="text-xs text-slate-500">
            Trace chronological operations for an Order ID, SKU, Reservation
            ID, or Shipment ID
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={entityQuery}
            onChange={(e) => setEntityQuery(e.target.value)}
            placeholder="Enter Order ID, SKU, Shipment ID..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          {entityQuery && (
            <button
              type="button"
              onClick={() => setEntityQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-slate-500">Quick lookup:</span>
        {QUICK_EXAMPLES.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setEntityQuery(id)}
            className={`rounded-md px-2 py-1 font-mono text-[11px] cursor-pointer ${
              entityQuery === id
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {id}
          </button>
        ))}
      </div>

      {matchingLogs.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">
          No audit timeline events found for &ldquo;{entityQuery}&rdquo;.
        </div>
      ) : (
        <ol className="space-y-4">
          {matchingLogs.map((entry, idx) => (
            <li key={entry.id} className="flex items-start gap-3 text-xs">
              <div className="flex flex-col items-center">
                {entry.result === 'Success' ? (
                  <CheckCircle2 className="h-5 w-5 text-indigo-600 shrink-0" />
                ) : (
                  <Clock className="h-5 w-5 text-rose-500 shrink-0" />
                )}
                {idx < matchingLogs.length - 1 && (
                  <div className="mt-1 h-8 w-0.5 bg-slate-200" />
                )}
              </div>

              <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {entry.action}
                    </span>
                    <span className="font-mono text-[11px] text-indigo-600">
                      {entry.entityId}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {entry.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-slate-700">{entry.description}</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  By <strong>{entry.username}</strong> ({entry.userRole})
                  &middot; Audit ID{' '}
                  <span className="font-mono">{entry.id}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
