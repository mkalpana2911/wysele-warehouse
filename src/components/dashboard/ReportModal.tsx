import { CheckCircle2, Download, FileSpreadsheet, X } from 'lucide-react';
import type {
  InventorySummaryData,
  OrderRecord,
  WarehouseInfo,
} from '../../types/dashboard';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  summary: InventorySummaryData;
  warehouses: WarehouseInfo[];
  orders: OrderRecord[];
  onDownloadComplete: (filename: string) => void;
}

export function ReportModal({
  open,
  onClose,
  summary,
  warehouses,
  orders,
  onDownloadComplete,
}: ReportModalProps) {
  if (!open) return null;

  const handleDownloadCsv = () => {
    const header = [
      'Warehouse',
      'Total Units',
      'Available Units',
      'Reserved Units',
      'Capacity',
      'Status',
    ].join(',');
    const rows = warehouses.map((wh) =>
      [
        `"${wh.name}"`,
        wh.totalUnits,
        wh.availableUnits,
        wh.reservedUnits,
        wh.capacityUnits,
        wh.status,
      ].join(',')
    );
    const csvContent = [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const filename = `stockflow-overview-report-${new Date().toISOString().slice(0, 10)}.csv`;

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onDownloadComplete(filename);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div>
              <h4
                id="report-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Generate Inventory &amp; Fulfilment Report
              </h4>
              <p className="text-xs text-slate-500">
                Snapshot compiled from current warehouse and order state
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Close report modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 flex items-center gap-2 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              Report dataset ready: 3 warehouses, {orders.length} recent orders,
              and {summary.totalOnHand.toLocaleString()} total units.
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
            <div>
              <p className="text-[11px] text-slate-500">Total Stock</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">
                {summary.totalOnHand.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Available</p>
              <p className="text-sm font-bold text-indigo-600 tabular-nums">
                {summary.availableStock.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Reserved</p>
              <p className="text-sm font-bold text-sky-600 tabular-nums">
                {summary.reservedStock.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
