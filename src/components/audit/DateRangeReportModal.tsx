import { useState } from 'react';
import { Download, FileSpreadsheet, X } from 'lucide-react';
import type { AuditLogEntry } from '../../types/audit';

interface DateRangeReportModalProps {
  open: boolean;
  logs: AuditLogEntry[];
  onClose: () => void;
  onExportCsv: (records: AuditLogEntry[], filename: string) => void;
}

export function DateRangeReportModal({
  open,
  logs,
  onClose,
  onExportCsv,
}: DateRangeReportModalProps) {
  const [startDate, setStartDate] = useState('2026-12-14');
  const [endDate, setEndDate] = useState('2026-12-18');

  if (!open) return null;

  const matchingRecords = logs.filter((l) => {
    if (startDate && l.dateIso < startDate) return false;
    if (endDate && l.dateIso > endDate) return false;
    return true;
  });

  const handleDownload = () => {
    const filename = `stockflow-audit-report-${startDate || 'all'}-to-${
      endDate || 'all'
    }.csv`;
    onExportCsv(matchingRecords, filename);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-report-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-indigo-600" />
            <h4
              id="audit-report-title"
              className="text-sm font-semibold text-slate-900"
            >
              Generate Date-Range Activity Report
            </h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700">
            <strong>{matchingRecords.length}</strong> audit event(s) fall within
            the selected date range.
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={matchingRecords.length === 0}
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
