import {
  Boxes,
  CheckCircle2,
  Clock,
  Lock,
  Package,
  Truck,
} from 'lucide-react';
import type { KpiMetric } from '../../types/dashboard';

interface KpiGridProps {
  metrics: KpiMetric[];
}

const KPI_ICON_MAP: Record<
  KpiMetric['iconKey'],
  {
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    iconColor: string;
  }
> = {
  products: {
    icon: Package,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
  },
  'total-stock': {
    icon: Boxes,
    iconBg: 'bg-slate-100',
    iconColor: 'text-slate-700',
  },
  available: {
    icon: CheckCircle2,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
  },
  reserved: {
    icon: Lock,
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-600',
  },
  orders: {
    icon: Clock,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
  shipments: {
    icon: Truck,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
  },
};

export function KpiGrid({ metrics }: KpiGridProps) {
  return (
    <section aria-label="Key Performance Indicators">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {metrics.map((metric) => {
          const style = KPI_ICON_MAP[metric.iconKey];
          const Icon = style.icon;
          return (
            <div
              key={metric.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-slate-300"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 truncate">
                  {metric.label}
                </span>
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconBg}`}
                >
                  <Icon className={`h-4 w-4 ${style.iconColor}`} />
                </div>
              </div>

              <div className="mt-3">
                <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 truncate">
                  {metric.supportingText}
                </p>
              </div>

              <div className="mt-3 border-t border-slate-100 pt-2">
                <span
                  className={`text-[11px] font-medium ${
                    metric.trendPositive ? 'text-emerald-600' : 'text-slate-500'
                  }`}
                >
                  {metric.trendLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
