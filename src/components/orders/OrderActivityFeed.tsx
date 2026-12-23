import {
  AlertCircle,
  CheckCircle2,
  PackageCheck,
  ShoppingCart,
  Truck,
  XCircle,
} from 'lucide-react';
import type { OrderActivityLog } from '../../types/orders';

interface OrderActivityFeedProps {
  activities: OrderActivityLog[];
}

function getActionStyle(action: OrderActivityLog['action']) {
  switch (action) {
    case 'New order received':
      return {
        icon: ShoppingCart,
        bg: 'bg-indigo-50 text-indigo-600',
        badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      };
    case 'Reservation completed':
      return {
        icon: PackageCheck,
        bg: 'bg-sky-50 text-sky-600',
        badge: 'bg-sky-50 text-sky-700 border-sky-200',
      };
    case 'Order rejected due to insufficient stock':
      return {
        icon: AlertCircle,
        bg: 'bg-rose-50 text-rose-600',
        badge: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    case 'Order cancelled':
      return {
        icon: XCircle,
        bg: 'bg-amber-50 text-amber-600',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    case 'Shipment created':
      return {
        icon: Truck,
        bg: 'bg-blue-50 text-blue-600',
        badge: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    case 'Order delivered':
      return {
        icon: CheckCircle2,
        bg: 'bg-emerald-50 text-emerald-600',
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    default:
      return {
        icon: ShoppingCart,
        bg: 'bg-slate-100 text-slate-600',
        badge: 'bg-slate-100 text-slate-700 border-slate-200',
      };
  }
}

export function OrderActivityFeed({ activities }: OrderActivityFeedProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Order Activity &amp; Notifications
          </h3>
          <p className="text-xs text-slate-500">
            Real-time audit log of order intake, reservations, rejections, and
            fulfilment
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400 tabular-nums">
          {activities.length} events
        </span>
      </div>

      {activities.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          No order activity recorded yet.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {activities.map((item) => {
            const style = getActionStyle(item.action);
            const Icon = style.icon;

            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.bg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-indigo-600">
                        {item.orderId}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${style.badge}`}
                      >
                        {item.action}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-11 text-[11px] text-slate-500 sm:flex-col sm:items-end sm:gap-0.5 sm:pl-0 shrink-0">
                  <span className="font-medium text-slate-700">
                    {item.performedBy}
                  </span>
                  <span className="tabular-nums">{item.timestamp}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
