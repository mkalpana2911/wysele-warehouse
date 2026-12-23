import { useState } from 'react';
import { Calendar, FileDown } from 'lucide-react';

interface WelcomeHeaderProps {
  onGenerateReport: () => void;
}

export function WelcomeHeader({ onGenerateReport }: WelcomeHeaderProps) {
  const [formattedDate] = useState(() =>
    new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date())
  );

  return (
    <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
          Good morning, Admin!
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Here&apos;s what&apos;s happening across your warehouses today.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-2xs">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>{formattedDate}</span>
        </div>
        <button
          type="button"
          onClick={onGenerateReport}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 cursor-pointer"
        >
          <FileDown className="h-3.5 w-3.5" />
          <span>Generate Report</span>
        </button>
      </div>
    </section>
  );
}
