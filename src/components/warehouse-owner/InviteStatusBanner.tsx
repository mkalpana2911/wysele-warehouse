'use client';

import React from 'react';
import { AlertTriangle, MailCheck, RefreshCw, X } from 'lucide-react';

export interface InviteNoticeState {
  email: string;
  empId?: string;
  emailSent: boolean;
  deliveredVia?: string;
  error?: string;
  missingConfig?: string[];
}

export function InviteStatusBanner({
  notice,
  resending,
  onResend,
  onDismiss,
}: {
  notice: InviteNoticeState;
  resending?: boolean;
  onResend?: (empId: string) => void;
  onDismiss: () => void;
}) {
  if (notice.emailSent) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
        <div className="flex items-start gap-2.5">
          <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <div>
            <p className="font-bold">
              Invitation email sent to {notice.email}
              {notice.deliveredVia ? ` via ${notice.deliveredVia.toUpperCase()}` : ''}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-800">
              The employee must open the email link to create a password and activate their account.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="cursor-pointer rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div>
          <p className="font-bold">
            Employee saved (PENDING), but invitation email failed for {notice.email}
          </p>
          <p className="mt-0.5 text-[11px] text-rose-800">
            {notice.error || 'Email delivery failed. Check your server email settings and retry.'}
          </p>
          {notice.missingConfig && notice.missingConfig.length > 0 && (
            <p className="mt-1 font-mono text-[11px] font-semibold text-rose-700">
              Required .env variables: {notice.missingConfig.join(', ')}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {notice.empId && onResend && (
          <button
            type="button"
            disabled={resending}
            onClick={() => onResend(notice.empId!)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-rose-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3 w-3 ${resending ? 'animate-spin' : ''}`} />
            <span>{resending ? 'Sending...' : 'Retry Email'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          className="cursor-pointer rounded-lg p-1 text-rose-700 hover:bg-rose-100"
          aria-label="Dismiss error"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
