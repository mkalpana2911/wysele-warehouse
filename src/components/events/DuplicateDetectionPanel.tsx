import { CopyCheck, ShieldCheck } from 'lucide-react';
import type { WarehouseEventRecord } from '../../types/events';

interface DuplicateDetectionPanelProps {
  events: WarehouseEventRecord[];
  onViewDetails: (event: WarehouseEventRecord) => void;
}

export function DuplicateDetectionPanel({
  events,
  onViewDetails,
}: DuplicateDetectionPanelProps) {
  const duplicates = events.filter((e) => e.status === 'Duplicate');

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <CopyCheck className="h-4 w-4 text-purple-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Duplicate Event Detection (Idempotency Guard)
            </h3>
            <p className="text-xs text-slate-500">
              Repeated Event IDs are safely rejected before any inventory
              mutation occurs
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          Idempotency Active
        </span>
      </div>

      {duplicates.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500">
          No duplicate events detected.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 text-xs">
          {duplicates.map((dup) => (
            <li
              key={dup.id}
              className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewDetails(dup)}
                    className="font-mono font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    {dup.id}
                  </button>
                  <span className="rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[11px] font-medium text-purple-700">
                    Duplicate Blocked
                  </span>
                </div>
                <p className="mt-1 text-slate-600">
                  {dup.warehouseCode} &middot; {dup.eventType} &middot; SKU{' '}
                  <span className="font-mono">{dup.sku}</span> ({dup.quantity}{' '}
                  units ignored)
                </p>
              </div>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {dup.receivedAt}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
