import {
  ArrowDownLeft,
  ArrowUpRight,
  Bookmark,
  SlidersHorizontal,
  Undo2,
} from 'lucide-react';
import type { InventoryMovement, MovementType } from '../../types/dashboard';

interface RecentMovementsProps {
  movements: InventoryMovement[];
  globalSearch: string;
}

const MOVEMENT_STYLES: Record<
  MovementType,
  {
    icon: React.ComponentType<{ className?: string }>;
    badgeClass: string;
    iconWrapClass: string;
  }
> = {
  'Stock received': {
    icon: ArrowDownLeft,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconWrapClass: 'bg-emerald-50 text-emerald-600',
  },
  'Stock reserved': {
    icon: Bookmark,
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    iconWrapClass: 'bg-sky-50 text-sky-600',
  },
  'Stock shipped': {
    icon: ArrowUpRight,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconWrapClass: 'bg-indigo-50 text-indigo-600',
  },
  'Stock adjusted': {
    icon: SlidersHorizontal,
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    iconWrapClass: 'bg-amber-50 text-amber-600',
  },
  'Stock released': {
    icon: Undo2,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    iconWrapClass: 'bg-slate-100 text-slate-600',
  },
};

export function RecentMovements({
  movements,
  globalSearch,
}: RecentMovementsProps) {
  const query = globalSearch.trim().toLowerCase();
  const filtered = query
    ? movements.filter(
        (m) =>
          m.productName.toLowerCase().includes(query) ||
          m.sku.toLowerCase().includes(query) ||
          m.warehouse.toLowerCase().includes(query) ||
          m.movementType.toLowerCase().includes(query)
      )
    : movements;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Recent Inventory Movements
          </h3>
          <p className="text-xs text-slate-500">
            Ledger events across receiving, reservation, and dispatch
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400 tabular-nums">
          {filtered.length} events
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          No inventory movements match &ldquo;{globalSearch}&rdquo;.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {filtered.map((item) => {
            const style = MOVEMENT_STYLES[item.movementType];
            const Icon = style.icon;
            const isPositive = item.quantityDelta > 0;

            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconWrapClass}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {item.productName}
                      </p>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                        {item.sku}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {item.warehouse} &middot; Ref{' '}
                      <span className="font-medium text-slate-700">
                        {item.reference}
                      </span>{' '}
                      &middot; By {item.userResponsible}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-1 shrink-0 pl-11 sm:pl-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${style.badgeClass}`}
                    >
                      {item.movementType}
                    </span>
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        isPositive ? 'text-emerald-600' : 'text-slate-800'
                      }`}
                    >
                      {isPositive ? `+${item.quantityDelta}` : item.quantityDelta}{' '}
                      units
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {item.timestamp}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
