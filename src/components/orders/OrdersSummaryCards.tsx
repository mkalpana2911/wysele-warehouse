import {
  Clock,
  Package,
  ShoppingCart,
  Sparkles,
  Truck,
  XCircle,
} from 'lucide-react';

export function OrdersSummaryCards({
  summary,
}: {
  summary: {
    total: number;
    newOrders: number;
    pending: number;
    processing: number;
    shipped: number;
    cancelled: number;
  };
}) {
  const cards = [
    { label: 'Total Orders', value: summary.total, sub: 'All-time volume', icon: ShoppingCart, iconCls: 'text-indigo-600', subCls: 'text-slate-500' },
    { label: 'New Orders', value: summary.newOrders, sub: 'Intake & reserved', icon: Sparkles, iconCls: 'text-sky-600', subCls: 'text-sky-600 font-medium' },
    { label: 'Pending Orders', value: summary.pending, sub: 'Awaiting reservation', icon: Clock, iconCls: 'text-amber-600', subCls: 'text-amber-600 font-medium' },
    { label: 'Processing Orders', value: summary.processing, sub: 'Picking & packing', icon: Package, iconCls: 'text-indigo-600', subCls: 'text-indigo-600 font-medium' },
    { label: 'Shipped Orders', value: summary.shipped, sub: 'Dispatched to carriers', icon: Truck, iconCls: 'text-emerald-600', subCls: 'text-emerald-600 font-medium' },
    { label: 'Cancelled Orders', value: summary.cancelled, sub: 'Stock released', icon: XCircle, iconCls: 'text-rose-600', subCls: 'text-rose-600 font-medium' },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">{c.label}</span>
              <Icon className={`h-4 w-4 ${c.iconCls}`} />
            </div>
            <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
              {c.value.toLocaleString()}
            </p>
            <p className={`mt-1 text-[11px] ${c.subCls}`}>{c.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
