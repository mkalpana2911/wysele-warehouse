import { AlertTriangle, CheckCircle2, Play } from 'lucide-react';
import type { WarehouseSequenceState } from '../../types/events';

interface SequenceMonitoringPanelProps {
  sequences: WarehouseSequenceState[];
  onResolveGap: (warehouseId: string, missingSeq: number) => void;
}

export function SequenceMonitoringPanel({
  sequences,
  onResolveGap,
}: SequenceMonitoringPanelProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Warehouse Sequence Monitoring
          </h3>
          <p className="text-xs text-slate-500">
            Strict per-warehouse monotonic sequence verification and gap
            buffering
          </p>
        </div>

        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3 text-right">Last Processed Seq</th>
              <th className="px-4 py-3 text-right">Incoming Seq</th>
              <th className="px-4 py-3">Missing Sequences</th>
              <th className="px-4 py-3">Gap Detection Time</th>
              <th className="px-4 py-3">Resolution Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sequences.map((seq) => (
              <tr key={seq.warehouseId} className="hover:bg-slate-50/80">
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">
                    {seq.warehouseName}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {seq.warehouseCode}
                  </p>
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                  #{seq.lastProcessedSeq}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-indigo-600 tabular-nums">
                  #{seq.latestIncomingSeq}
                </td>
                <td className="px-4 py-3">
                  {seq.missingSequences.length === 0 ? (
                    <span className="text-slate-400">None</span>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {seq.missingSequences.map((m) => (
                        <span
                          key={m}
                          className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-800"
                        >
                          #{m}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-500 tabular-nums">
                  {seq.gapDetectedAt ?? '—'}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      seq.resolutionStatus === 'Gap Detected'
                        ? 'border-amber-200 bg-amber-50 text-amber-700'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {seq.resolutionStatus === 'Gap Detected' ? (
                      <AlertTriangle className="h-3 w-3" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                    {seq.resolutionStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {seq.missingSequences.length > 0 ? (
                    <button
                      type="button"
                      onClick={() =>
                        onResolveGap(seq.warehouseId, seq.missingSequences[0])
                      }
                      className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      <Play className="h-3 w-3" />
                      <span>Ingest #{seq.missingSequences[0]}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400">Synced</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Visual Sequence Timeline per Warehouse */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {sequences.map((seq) => {
          const start = Math.max(1, seq.lastProcessedSeq - 2);
          const end = Math.max(seq.latestIncomingSeq, seq.lastProcessedSeq + 1);
          const nodes: number[] = [];
          for (let n = start; n <= end; n += 1) {
            nodes.push(n);
          }

          return (
            <div
              key={seq.warehouseId}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs font-semibold text-slate-900">
                  {seq.warehouseCode}
                </span>
                <span className="text-[11px] text-slate-500">
                  Sequence Timeline
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {nodes.map((num) => {
                  const isMissing = seq.missingSequences.includes(num);
                  const isBuffered =
                    !isMissing && num > seq.lastProcessedSeq;
                  const isProcessed = num <= seq.lastProcessedSeq;

                  return (
                    <div
                      key={num}
                      className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums ${
                        isMissing
                          ? 'border-rose-300 bg-rose-50 text-rose-700'
                          : isBuffered
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : isProcessed
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-50 text-slate-500'
                      }`}
                    >
                      #{num}{' '}
                      <span className="text-[10px] font-sans font-normal">
                        {isMissing
                          ? '(Missing)'
                          : isBuffered
                            ? '(Buffered)'
                            : '(OK)'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
