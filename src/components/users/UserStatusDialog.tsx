import { X } from 'lucide-react';
import type { AccountStatus, SystemUser } from '../../types/users';
import { ConfirmDialog } from '../common/ConfirmDialog';

export function UserStatusDialog({
  statusTarget,
  statusBlockedReason,
  suspensionReason,
  suspensionError,
  onSuspensionReasonChange,
  onConfirm,
  onCancel,
}: {
  statusTarget: { user: SystemUser; nextStatus: AccountStatus } | null;
  statusBlockedReason: string | null;
  suspensionReason: string;
  suspensionError: string | null;
  onSuspensionReasonChange: (v: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!statusTarget) return null;

  if (statusTarget.nextStatus !== 'Suspended') {
    return (
      <ConfirmDialog
        open
        title={`Change status for ${statusTarget.user.fullName}?`}
        description={`Set account status from ${statusTarget.user.status} to ${statusTarget.nextStatus}.`}
        confirmLabel={`Set ${statusTarget.nextStatus}`}
        variant="warning"
        blockedReason={statusBlockedReason}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h4 className="text-sm font-semibold text-slate-900">
            Suspend {statusTarget.user.fullName}?
          </h4>
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-xs">
          {statusBlockedReason ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
              {statusBlockedReason}
            </div>
          ) : (
            <>
              <p className="text-slate-600">
                Suspended users cannot log in to StockFlow. Provide a reason for
                the audit log:
              </p>
              <textarea
                rows={3}
                value={suspensionReason}
                onChange={(e) => onSuspensionReasonChange(e.target.value)}
                placeholder="Reason for suspension..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              {suspensionError && (
                <p className="text-[11px] text-rose-600">{suspensionError}</p>
              )}
            </>
          )}
        </div>
        <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700"
          >
            Cancel
          </button>
          {!statusBlockedReason && (
            <button
              type="button"
              onClick={onConfirm}
              className="cursor-pointer rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Confirm Suspension
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
