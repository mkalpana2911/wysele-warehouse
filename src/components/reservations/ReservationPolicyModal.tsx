import { useState } from 'react';
import { Clock, Edit3, Info, ShieldCheck, X } from 'lucide-react';
import type {
  ReservationPolicy,
  ReservationRole,
} from '../../types/reservations';

interface ReservationPolicyPanelProps {
  policy: ReservationPolicy;
  role: ReservationRole;
  onUpdateDuration: (hours: number) => void;
}

export function ReservationPolicyPanel({
  policy,
  role,
  onUpdateDuration,
}: ReservationPolicyPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [hoursInput, setHoursInput] = useState(
    String(policy.defaultDurationHours)
  );
  const [error, setError] = useState<string | null>(null);

  const canEditPolicy = role === 'Admin';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(hoursInput);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 720) {
      setError('Duration must be a whole number between 1 and 720 hours.');
      return;
    }
    onUpdateDuration(parsed);
    setModalOpen(false);
  };

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Reservation Policy
              </h3>
              <p className="text-[11px] text-slate-500">
                Frontend demo settings stored in local state
              </p>
            </div>
          </div>

          {canEditPolicy && (
            <button
              type="button"
              onClick={() => {
                setHoursInput(String(policy.defaultDurationHours));
                setError(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 self-start sm:self-auto cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit Duration</span>
            </button>
          )}
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-slate-500 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-indigo-500" />
              <span>Default Duration</span>
            </dt>
            <dd className="mt-1 font-bold text-slate-900 tabular-nums">
              {policy.defaultDurationHours} hours
            </dd>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-slate-500">Automatic Expiry</dt>
            <dd className="mt-1 font-semibold text-emerald-700">
              {policy.autoExpiryEnabled ? 'Enabled (Demo)' : 'Disabled'}
            </dd>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-slate-500">Expiry Rule</dt>
            <dd className="mt-1 text-slate-700">{policy.expiryRule}</dd>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-slate-500">Release Policy</dt>
            <dd className="mt-1 text-slate-700">{policy.releasePolicy}</dd>
          </div>
        </dl>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="policy-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4
                id="policy-modal-title"
                className="text-sm font-semibold text-slate-900"
              >
                Edit Reservation Duration
              </h4>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-sky-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                <span>
                  This setting updates local frontend demo state only. Backend
                  policy persistence will be connected later.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Default Reservation Duration (Hours)
                </label>
                <input
                  type="number"
                  min={1}
                  max={720}
                  value={hoursInput}
                  onChange={(e) => {
                    setHoursInput(e.target.value);
                    setError(null);
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                />
                {error && (
                  <p className="mt-1 text-[11px] text-rose-600">{error}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Save Duration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
