import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';
import type { AlertSeverity, SystemAlert } from '../../types/dashboard';

interface SystemAlertsPanelProps {
  alerts: SystemAlert[];
  onToggleAcknowledge: (id: string) => void;
}

const SEVERITY_CONFIG: Record<
  AlertSeverity,
  {
    icon: React.ComponentType<{ className?: string }>;
    border: string;
    bg: string;
    iconColor: string;
    badge: string;
  }
> = {
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-200',
    bg: 'bg-amber-50/50',
    iconColor: 'text-amber-600',
    badge: 'bg-amber-100 text-amber-800',
  },
  critical: {
    icon: AlertCircle,
    border: 'border-rose-200',
    bg: 'bg-rose-50/50',
    iconColor: 'text-rose-600',
    badge: 'bg-rose-100 text-rose-800',
  },
  info: {
    icon: Info,
    border: 'border-sky-200',
    bg: 'bg-sky-50/50',
    iconColor: 'text-sky-600',
    badge: 'bg-sky-100 text-sky-800',
  },
  healthy: {
    icon: CheckCircle2,
    border: 'border-emerald-200',
    bg: 'bg-emerald-50/40',
    iconColor: 'text-emerald-600',
    badge: 'bg-emerald-100 text-emerald-800',
  },
};

export function SystemAlertsPanel({
  alerts,
  onToggleAcknowledge,
}: SystemAlertsPanelProps) {
  const activeCount = alerts.filter(
    (a) => a.severity !== 'healthy' && !a.acknowledged
  ).length;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            System Activity &amp; Alerts
          </h3>
          <p className="text-xs text-slate-500">
            Operational warnings, sync health, and worker queues
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 tabular-nums">
          {activeCount} active
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        {alerts.map((alert) => {
          const cfg = SEVERITY_CONFIG[alert.severity];
          const Icon = cfg.icon;

          return (
            <div
              key={alert.id}
              className={`rounded-lg border p-3 transition-opacity ${cfg.border} ${cfg.bg} ${
                alert.acknowledged ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.iconColor}`} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        {alert.category}
                      </span>
                      {alert.metric && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${cfg.badge}`}
                        >
                          {alert.metric}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-slate-900">
                      {alert.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600 leading-relaxed">
                      {alert.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between pl-6.5 text-[11px] text-slate-500">
                <span>{alert.timestamp}</span>
                {alert.severity !== 'healthy' && (
                  <button
                    type="button"
                    onClick={() => onToggleAcknowledge(alert.id)}
                    className="font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    {alert.acknowledged ? 'Reopen' : 'Acknowledge'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
