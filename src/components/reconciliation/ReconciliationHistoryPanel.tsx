import { CheckCircle2, ClipboardList, XCircle } from 'lucide-react';
import type { ReconciliationHistoryEntry } from '../../types/reconciliation';

interface ReconciliationHistoryPanelProps {
  history: ReconciliationHistoryEntry[];
}

export function ReconciliationHistoryPanel({
  history,
}: ReconciliationHistoryPanelProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Reconciliation History
          </h3>
          <p className="text-xs text-slate-500">
            Audit trail of sessions, approved adjustments, rejections, and
            reviewer comments
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400 tabular-nums">
          {history.length} entries
        </span>
      </div>

      {history.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          No reconciliation history recorded.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {history.map((entry) => {
            const isApproved = entry.action === 'Adjustment Approved';
            const isRejected = entry.action === 'Adjustment Rejected';

            return (
              <li
                key={entry.id}
                className="flex flex-col gap-2 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isApproved
                        ? 'bg-emerald-50 text-emerald-600'
                        : isRejected
                          ? 'bg-rose-50 text-rose-600'
                          : 'bg-indigo-50 text-indigo-600'
                    }`}
                  >
                    {isApproved ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : isRejected ? (
                      <XCircle className="h-4 w-4" />
                    ) : (
                      <ClipboardList className="h-4 w-4" />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-indigo-600">
                        {entry.reconciliationId}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {entry.action}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        &middot; {entry.warehouseName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700">
                      {entry.summary}
                    </p>
                    {entry.comments && (
                      <p className="mt-0.5 text-[11px] italic text-slate-500">
                        &ldquo;{entry.comments}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-11 text-[11px] text-slate-500 sm:flex-col sm:items-end sm:gap-0.5 sm:pl-0 shrink-0">
                  <span className="font-medium text-slate-700">
                    {entry.actor}
                  </span>
                  <span className="tabular-nums">{entry.timestamp}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
