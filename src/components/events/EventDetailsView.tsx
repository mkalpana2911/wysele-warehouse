import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { EVENT_STATUS_EXPLANATIONS } from '../../data/mockEventsData';
import type { WarehouseEventRecord } from '../../types/events';

interface EventDetailsViewProps {
  event: WarehouseEventRecord;
  onBack: () => void;
  onRetryFailed: (event: WarehouseEventRecord) => void;
}

export function EventDetailsView({
  event,
  onBack,
  onRetryFailed,
}: EventDetailsViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 self-start cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Event Stream</span>
        </button>

        {event.status === 'Failed' && (
          <button
            type="button"
            onClick={() => onRetryFailed(event)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 self-start sm:self-auto cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry Processing</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Event Information */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-mono text-lg font-bold text-slate-900">
                {event.id}
              </h2>
              <p className="font-mono text-xs text-indigo-600">
                {event.eventType}
              </p>
            </div>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
              {event.status}
            </span>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <strong>Status Meaning:</strong>{' '}
            {EVENT_STATUS_EXPLANATIONS[event.status]}
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Warehouse ID</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {event.warehouseCode}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Sequence Number</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                #{event.sequenceNumber}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">SKU</dt>
              <dd className="font-mono text-slate-800">{event.sku}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Quantity</dt>
              <dd className="font-bold text-slate-900 tabular-nums">
                {event.quantity > 0 ? `+${event.quantity}` : event.quantity}
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Received Timestamp</dt>
              <dd className="tabular-nums text-slate-700">
                {event.receivedAt}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Processing Timestamp</dt>
              <dd className="tabular-nums text-slate-700">
                {event.processedAt ?? 'Pending'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Retry Count</dt>
              <dd className="tabular-nums text-slate-700">
                {event.retryCount}
              </dd>
            </div>
          </dl>
        </div>

        {/* Payload Preview & Processing History */}
        <div className="xl:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="text-sm font-semibold text-slate-900">
              Payload Preview
            </h3>
            <p className="text-xs text-slate-500">
              Raw JSON message envelope received from warehouse edge collector
            </p>
            <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-4 font-mono text-xs text-slate-100 leading-relaxed">
              {JSON.stringify(event.payload, null, 2)}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="text-sm font-semibold text-slate-900">
              Processing History
            </h3>
            <ol className="mt-4 space-y-3">
              {event.history.map((step) => (
                <li key={step.id} className="flex items-start gap-3 text-xs">
                  {step.status === 'completed' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : step.status === 'failed' ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  ) : (
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  )}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {step.stage}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {step.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-slate-600">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
