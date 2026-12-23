import { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Play,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { apiRequest, getApiToken } from '../../api/stockflowApi';
import type { DemoAuthRole } from '../../types/auth';

interface LiveBackendBarProps {
  role: DemoAuthRole;
  onNotify: (msg: string) => void;
}

export function LiveBackendBar({ role, onNotify }: LiveBackendBarProps) {
  const [connected, setConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<string>('Listening for SSE events...');
  const [clockIso, setClockIso] = useState<string | null>(null);
  const [replayStatus, setReplayStatus] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { clock?: string } | null) => {
        if (!active || !data) return;
        setConnected(true);
        if (data.clock) setClockIso(data.clock);
      })
      .catch(() => {
        if (active) setConnected(false);
      });

    const source = new EventSource('/api/events/stream');
    source.addEventListener('connected', () => {
      if (active) setConnected(true);
    });
    const trackEvent = (label: string) => () => {
      if (active) {
        setLastEvent(`${label} · ${new Date().toLocaleTimeString()}`);
      }
    };
    source.addEventListener('order.reserved', trackEvent('Order Reserved'));
    source.addEventListener('shipment.updated', trackEvent('Shipment Updated'));
    source.addEventListener('inventory.updated', trackEvent('Stock Adjusted'));
    source.addEventListener('warehouse.event', trackEvent('Warehouse Event'));
    source.addEventListener('outbox.published', trackEvent('Outbox Published'));
    source.addEventListener('reservations.expired', trackEvent('Reservations Expired'));

    return () => {
      active = false;
      source.close();
    };
  }, []);

  if (!connected) return null;

  const isAdmin = role === 'Admin';
  const hasToken = Boolean(getApiToken());

  const handleVerifyReplay = async () => {
    try {
      const res = await apiRequest<{ consistent: boolean; checkedPairs: number }>(
        '/api/inventory/replay'
      );
      setReplayStatus(
        res.consistent
          ? `Verified (${res.checkedPairs} SKU-Warehouse pairs match)`
          : 'Mismatch detected'
      );
      onNotify(
        `Ledger replay: ${res.consistent ? '100% consistent' : 'mismatch'} (${res.checkedPairs} pairs)`
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Replay check failed');
    }
  };

  const handleAdvanceClock = async () => {
    try {
      const res = await apiRequest<{ clock: string }>('/api/admin/clock/advance', {
        method: 'POST',
        body: JSON.stringify({ ms: 35 * 60 * 1000 }),
      });
      setClockIso(res.clock);
      onNotify('Injectable clock advanced by +35m.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Clock advance failed');
    }
  };

  const handleWorkerTick = async () => {
    try {
      const res = await apiRequest<{ expiredCount: number; publishedCount: number }>(
        '/api/admin/worker/tick',
        { method: 'POST' }
      );
      onNotify(
        `Worker tick: expired ${res.expiredCount} reservation(s), published ${res.publishedCount} outbox event(s).`
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Worker tick failed');
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-2.5 text-xs">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 font-semibold text-teal-800">
          <Activity className="h-3.5 w-3.5 text-teal-600" />
          Live SQLite + SSE Backend
        </span>
        <span className="text-teal-700">{lastEvent}</span>
        {clockIso && (
          <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 border border-teal-200">
            <Clock className="h-3 w-3 text-teal-600" />
            {clockIso.slice(0, 19).replace('T', ' ')}Z
          </span>
        )}
        {replayStatus && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {replayStatus}
          </span>
        )}
      </div>

      {hasToken && (
        <div className="flex flex-wrap items-center gap-2">
          {(isAdmin || role === 'Auditor' || role === 'Fulfilment Manager') && (
            <button
              type="button"
              onClick={handleVerifyReplay}
              className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-100/60 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              Replay Ledger
            </button>
          )}
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={handleAdvanceClock}
                className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-100/60 cursor-pointer"
              >
                <ShieldAlert className="h-3 w-3" />
                +35m Clock
              </button>
              <button
                type="button"
                onClick={handleWorkerTick}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-700 cursor-pointer"
              >
                <Play className="h-3 w-3" />
                Run Worker
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
