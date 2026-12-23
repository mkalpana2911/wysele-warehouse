import { useMemo, useState } from 'react';
import {
  Activity,
  CopyCheck,
  GitCommitHorizontal,
  Plus,
} from 'lucide-react';
import {
  INITIAL_SEQUENCE_STATES,
  INITIAL_WAREHOUSE_EVENTS,
} from '../../data/mockEventsData';
import { EventMonitoringCharts, EventSummaryCards } from './EventMonitoringCharts';
import { INITIAL_PRODUCTS } from '../../data/mockProductsData';
import type {
  WarehouseEventRecord,
  WarehouseEventType,
  WarehouseSequenceState,
} from '../../types/events';
import type { WarehouseRecord } from '../../types/warehouses';
import { DuplicateDetectionPanel } from './DuplicateDetectionPanel';
import { EventDetailsView } from './EventDetailsView';
import { IncomingEventsTable } from './IncomingEventsTable';
import { SequenceMonitoringPanel } from './SequenceMonitoringPanel';
import { SimulateEventModal } from './SimulateEventModal';

interface EventMonitoringModuleProps {
  globalSearch: string;
  warehouses: WarehouseRecord[];
  onApplyEventDelta: (
    warehouseId: string,
    productId: string,
    delta: number
  ) => void;
  onNotify: (message: string) => void;
}

type EventTab = 'stream' | 'sequence' | 'duplicates';

export function EventMonitoringModule({
  globalSearch,
  warehouses,
  onApplyEventDelta,
  onNotify,
}: EventMonitoringModuleProps) {
  const [events, setEvents] = useState<WarehouseEventRecord[]>(
    INITIAL_WAREHOUSE_EVENTS
  );
  const [sequences, setSequences] = useState<WarehouseSequenceState[]>(
    INITIAL_SEQUENCE_STATES
  );
  const [activeTab, setActiveTab] = useState<EventTab>('stream');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [simulateOpen, setSimulateOpen] = useState(false);

  const summary = useMemo(() => {
    const total = events.length;
    const processed = events.filter((e) => e.status === 'Processed').length;
    const pending = events.filter(
      (e) =>
        e.status === 'Pending' ||
        e.status === 'Received' ||
        e.status === 'Validating' ||
        e.status === 'Processing' ||
        e.status === 'Waiting for Previous Event'
    ).length;
    const duplicates = events.filter((e) => e.status === 'Duplicate').length;
    const failed = events.filter(
      (e) => e.status === 'Failed' || e.status === 'Dead Letter'
    ).length;
    const gaps = sequences.reduce(
      (sum, s) => sum + s.missingSequences.length,
      0
    );

    return { total, processed, pending, duplicates, failed, gaps };
  }, [events, sequences]);

  const statusChartData = useMemo(
    () => [
      { name: 'Processed', count: summary.processed, color: '#10b981' },
      { name: 'Pending/Buffered', count: summary.pending, color: '#f59e0b' },
      { name: 'Duplicate', count: summary.duplicates, color: '#8b5cf6' },
      { name: 'Failed', count: summary.failed, color: '#e11d48' },
    ],
    [summary]
  );

  const warehouseChartData = useMemo(() => {
    return warehouses.map((wh) => ({
      warehouse: wh.code,
      events: events.filter((e) => e.warehouseId === wh.id).length,
    }));
  }, [warehouses, events]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const handleSimulateEvent = (payload: {
    eventId: string;
    warehouseId: string;
    warehouseCode: string;
    eventType: WarehouseEventType;
    sequenceNumber: number;
    productId: string;
    sku: string;
    quantity: number;
  }) => {
    const isDuplicate = events.some(
      (e) =>
        e.id === payload.eventId ||
        (e.payload.eventId && e.payload.eventId === payload.eventId)
    );

    if (isDuplicate) {
      const dupRecord: WarehouseEventRecord = {
        id: `${payload.eventId}-DUP-${Date.now().toString().slice(-3)}`,
        warehouseId: payload.warehouseId,
        warehouseCode: payload.warehouseCode,
        eventType: payload.eventType,
        sequenceNumber: payload.sequenceNumber,
        productId: payload.productId,
        sku: payload.sku,
        quantity: payload.quantity,
        receivedAt: '17 Dec 2026, Just now',
        receivedDateIso: new Date().toISOString().slice(0, 10),
        processedAt: '17 Dec 2026, Just now',
        status: 'Duplicate',
        retryCount: 0,
        payload: { ...payload },
        history: [
          {
            id: `eh-${Date.now()}`,
            stage: 'Duplicate check',
            status: 'failed',
            description: `Event ID ${payload.eventId} already exists; skipped stock mutation.`,
            timestamp: 'Just now',
          },
        ],
      };
      setEvents((prev) => [dupRecord, ...prev]);
      onNotify(
        `Duplicate event ${payload.eventId} blocked by idempotency guard.`
      );
      return;
    }

    const seqState = sequences.find(
      (s) => s.warehouseId === payload.warehouseId
    );
    const expectedNext = (seqState?.lastProcessedSeq ?? 0) + 1;

    // Out-of-sequence arrival
    if (payload.sequenceNumber > expectedNext) {
      const missing: number[] = [];
      for (let n = expectedNext; n < payload.sequenceNumber; n += 1) {
        missing.push(n);
      }

      const bufferedRecord: WarehouseEventRecord = {
        id: payload.eventId,
        warehouseId: payload.warehouseId,
        warehouseCode: payload.warehouseCode,
        eventType: payload.eventType,
        sequenceNumber: payload.sequenceNumber,
        productId: payload.productId,
        sku: payload.sku,
        quantity: payload.quantity,
        receivedAt: '17 Dec 2026, Just now',
        receivedDateIso: new Date().toISOString().slice(0, 10),
        status: 'Waiting for Previous Event',
        retryCount: 0,
        payload: { ...payload },
        history: [
          {
            id: `eh-${Date.now()}`,
            stage: 'Sequence validation',
            status: 'waiting',
            description: `Expected #${expectedNext}, received #${payload.sequenceNumber}. Buffered until missing sequence arrives.`,
            timestamp: 'Just now',
          },
        ],
      };

      setEvents((prev) => [bufferedRecord, ...prev]);
      setSequences((prev) =>
        prev.map((s) =>
          s.warehouseId === payload.warehouseId
            ? {
                ...s,
                latestIncomingSeq: Math.max(
                  s.latestIncomingSeq,
                  payload.sequenceNumber
                ),
                missingSequences: Array.from(
                  new Set([...s.missingSequences, ...missing])
                ).sort((a, b) => a - b),
                gapDetectedAt: 'Just now',
                resolutionStatus: 'Gap Detected',
              }
            : s
        )
      );
      onNotify(
        `Out-of-sequence event #${payload.sequenceNumber} buffered (missing #${missing.join(', ')}).`
      );
      return;
    }

    // In-sequence processing
    const processedRecord: WarehouseEventRecord = {
      id: payload.eventId,
      warehouseId: payload.warehouseId,
      warehouseCode: payload.warehouseCode,
      eventType: payload.eventType,
      sequenceNumber: payload.sequenceNumber,
      productId: payload.productId,
      sku: payload.sku,
      quantity: payload.quantity,
      receivedAt: '17 Dec 2026, Just now',
      receivedDateIso: new Date().toISOString().slice(0, 10),
      processedAt: '17 Dec 2026, Just now',
      status: 'Processed',
      retryCount: 0,
      payload: { ...payload },
      history: [
        {
          id: `eh-${Date.now()}-1`,
          stage: 'Sequence validation',
          status: 'completed',
          description: `Sequence #${payload.sequenceNumber} validated.`,
          timestamp: 'Just now',
        },
        {
          id: `eh-${Date.now()}-2`,
          stage: 'Processing completed',
          status: 'completed',
          description: 'Inventory ledger updated.',
          timestamp: 'Just now',
        },
      ],
    };

    onApplyEventDelta(payload.warehouseId, payload.productId, payload.quantity);
    setEvents((prev) => [processedRecord, ...prev]);
    setSequences((prev) =>
      prev.map((s) =>
        s.warehouseId === payload.warehouseId
          ? {
              ...s,
              lastProcessedSeq: Math.max(
                s.lastProcessedSeq,
                payload.sequenceNumber
              ),
              latestIncomingSeq: Math.max(
                s.latestIncomingSeq,
                payload.sequenceNumber
              ),
            }
          : s
      )
    );
    onNotify(`Event ${payload.eventId} (#${payload.sequenceNumber}) processed.`);
  };

  const handleResolveGap = (warehouseId: string, missingSeq: number) => {
    const seqState = sequences.find((s) => s.warehouseId === warehouseId);
    if (!seqState) return;

    const missingEvent: WarehouseEventRecord = {
      id: `EVT-2026-${9110 + events.length}`,
      warehouseId,
      warehouseCode: seqState.warehouseCode,
      eventType: 'STOCK_RECEIVED',
      sequenceNumber: missingSeq,
      productId: 'prod-1',
      sku: 'ELEC-LAP-0001',
      quantity: 5,
      receivedAt: '17 Dec 2026, Just now',
      receivedDateIso: new Date().toISOString().slice(0, 10),
      processedAt: '17 Dec 2026, Just now',
      status: 'Processed',
      retryCount: 0,
      payload: {
        warehouseCode: seqState.warehouseCode,
        sequenceNumber: missingSeq,
        eventType: 'STOCK_RECEIVED',
        sku: 'ELEC-LAP-0001',
        quantity: 5,
      },
      history: [
        {
          id: `eh-${Date.now()}-1`,
          stage: 'Sequence validation',
          status: 'completed',
          description: `Missing sequence #${missingSeq} arrived and processed.`,
          timestamp: 'Just now',
        },
      ],
    };

    onApplyEventDelta(warehouseId, 'prod-1', 5);

    const remainingMissing = seqState.missingSequences.filter(
      (m) => m !== missingSeq
    );

    // Flush buffered events if no more missing sequences precede them
    const bufferedForWh = events
      .filter(
        (e) =>
          e.warehouseId === warehouseId &&
          e.status === 'Waiting for Previous Event'
      )
      .sort((a, b) => a.sequenceNumber - b.sequenceNumber);

    let newLastProcessed = missingSeq;
    const flushedIds = new Set<string>();
    if (remainingMissing.length === 0) {
      for (const buf of bufferedForWh) {
        onApplyEventDelta(buf.warehouseId, buf.productId, buf.quantity);
        flushedIds.add(buf.id);
        newLastProcessed = Math.max(newLastProcessed, buf.sequenceNumber);
      }
    }

    setEvents((prev) => [
      missingEvent,
      ...prev.map((e) =>
        flushedIds.has(e.id)
          ? {
              ...e,
              status: 'Processed' as const,
              processedAt: '17 Dec 2026, Just now',
              history: [
                ...e.history,
                {
                  id: `eh-flush-${Date.now()}`,
                  stage: 'Processing completed' as const,
                  status: 'completed' as const,
                  description: `Buffered event flushed in order after #${missingSeq}.`,
                  timestamp: 'Just now',
                },
              ],
            }
          : e
      ),
    ]);

    setSequences((prev) =>
      prev.map((s) =>
        s.warehouseId === warehouseId
          ? {
              ...s,
              lastProcessedSeq: newLastProcessed,
              missingSequences: remainingMissing,
              resolutionStatus:
                remainingMissing.length === 0 ? 'In Sync' : 'Gap Detected',
            }
          : s
      )
    );

    onNotify(
      `Ingested #${missingSeq} and flushed ${flushedIds.size} buffered event(s) in sequence.`
    );
  };

  const handleRetryFailed = (evt: WarehouseEventRecord) => {
    if (evt.status !== 'Failed') return;
    onApplyEventDelta(evt.warehouseId, evt.productId, evt.quantity);
    setEvents((prev) =>
      prev.map((e) =>
        e.id === evt.id
          ? {
              ...e,
              status: 'Processed',
              retryCount: e.retryCount + 1,
              processedAt: '17 Dec 2026, Just now',
              history: [
                ...e.history,
                {
                  id: `eh-retry-${Date.now()}`,
                  stage: 'Processing completed',
                  status: 'completed',
                  description: 'Manual retry succeeded; inventory updated.',
                  timestamp: 'Just now',
                },
              ],
            }
          : e
      )
    );
    onNotify(`Retried ${evt.id}: processed successfully.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Event Monitoring
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor incoming warehouse stock events, sequence ordering,
            deduplication, and processing health.
          </p>
        </div>

        {!selectedEvent && (
          <button
            type="button"
            onClick={() => setSimulateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 self-start sm:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Simulate Event</span>
          </button>
        )}
      </div>

      <EventSummaryCards summary={summary} />

      {/* Details View OR Tabs */}
      {selectedEvent ? (
        <EventDetailsView
          event={selectedEvent}
          onBack={() => setSelectedEventId(null)}
          onRetryFailed={handleRetryFailed}
        />
      ) : (
        <>
          <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('stream')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'stream'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Incoming Events</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('sequence')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'sequence'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <GitCommitHorizontal className="h-3.5 w-3.5" />
              <span>Sequence Monitoring ({summary.gaps})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('duplicates')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'duplicates'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <CopyCheck className="h-3.5 w-3.5" />
              <span>Duplicate Detection ({summary.duplicates})</span>
            </button>
          </div>

          {activeTab === 'stream' && (
            <div className="space-y-6">
              <EventMonitoringCharts
                statusChartData={statusChartData}
                warehouseChartData={warehouseChartData}
              />

              <IncomingEventsTable
                events={events}
                warehouses={warehouses}
                globalSearch={globalSearch}
                onViewDetails={(evt) => setSelectedEventId(evt.id)}
                onRetryFailed={handleRetryFailed}
              />
            </div>
          )}

          {activeTab === 'sequence' && (
            <SequenceMonitoringPanel
              sequences={sequences}
              onResolveGap={handleResolveGap}
            />
          )}

          {activeTab === 'duplicates' && (
            <DuplicateDetectionPanel
              events={events}
              onViewDetails={(evt) => setSelectedEventId(evt.id)}
            />
          )}
        </>
      )}

      {simulateOpen && (
        <SimulateEventModal
          open={simulateOpen}
          warehouses={warehouses}
          products={INITIAL_PRODUCTS}
          existingEventIds={events.map((e) => e.id)}
          onClose={() => setSimulateOpen(false)}
          onSimulate={handleSimulateEvent}
        />
      )}
    </div>
  );
}
