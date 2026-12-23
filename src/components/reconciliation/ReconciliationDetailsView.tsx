import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Send,
  XCircle,
} from 'lucide-react';
import type {
  ReconciliationRole,
  ReconciliationSession,
} from '../../types/reconciliation';

interface ReconciliationDetailsViewProps {
  session: ReconciliationSession;
  role: ReconciliationRole;
  onBack: () => void;
  onSubmitDraft: (session: ReconciliationSession) => void;
  onStartReview: (session: ReconciliationSession) => void;
  onApproveAndAdjust: (
    session: ReconciliationSession,
    comments: string
  ) => void;
  onReject: (session: ReconciliationSession, comments: string) => void;
}

export function ReconciliationDetailsView({
  session,
  role,
  onBack,
  onSubmitDraft,
  onStartReview,
  onApproveAndAdjust,
  onReject,
}: ReconciliationDetailsViewProps) {
  const [reviewComments, setReviewComments] = useState(
    session.reviewComments ?? ''
  );

  const canApproveOrReject =
    role === 'Admin' || role === 'Fulfilment Manager';
  const canSubmitDraft =
    (role === 'Admin' || role === 'Warehouse Operator') &&
    session.status === 'Draft';

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 self-start cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Reconciliation Sessions</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {canSubmitDraft && (
            <button
              type="button"
              onClick={() => onSubmitDraft(session)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Submit for Approval</span>
            </button>
          )}

          {canApproveOrReject && session.status === 'Submitted' && (
            <button
              type="button"
              onClick={() => onStartReview(session)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Start Review</span>
            </button>
          )}
        </div>
      </div>

      {/* Session Overview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-mono text-lg font-bold text-slate-900">
                {session.id}
              </h2>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {session.warehouseName}
              </p>
            </div>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
              {session.status}
            </span>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Created By</dt>
              <dd className="font-medium text-slate-900">{session.createdBy}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Date &amp; Time</dt>
              <dd className="tabular-nums text-slate-700">
                {session.createdDate}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Total SKUs Checked</dt>
              <dd className="font-semibold text-slate-900 tabular-nums">
                {session.items.length}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Matched Items</dt>
              <dd className="font-semibold text-emerald-600 tabular-nums">
                {session.matchedCount}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Discrepancies Found</dt>
              <dd className="font-semibold text-amber-600 tabular-nums">
                {session.discrepancyCount}
              </dd>
            </div>
            {session.reviewedBy && (
              <div className="flex justify-between border-t border-slate-100 pt-2.5">
                <dt className="text-slate-500">Reviewed By</dt>
                <dd className="font-medium text-slate-900">
                  {session.reviewedBy}
                </dd>
              </div>
            )}
            {session.reviewedAt && (
              <div className="flex justify-between">
                <dt className="text-slate-500">Reviewed At</dt>
                <dd className="tabular-nums text-slate-700">
                  {session.reviewedAt}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Manager Approval / Rejection Panel */}
        <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Discrepancy Approval &amp; Audit Review
            </h3>
            <p className="text-xs text-slate-500">
              Original system quantities and physical counts are preserved for
              auditability. Adjustments are applied only upon manager approval.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Review Comments
              </label>
              <textarea
                rows={3}
                disabled={
                  !canApproveOrReject ||
                  (session.status !== 'Submitted' &&
                    session.status !== 'Under Review')
                }
                value={reviewComments}
                onChange={(e) => setReviewComments(e.target.value)}
                placeholder="Enter approval or rejection notes for audit log..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 disabled:bg-slate-50 disabled:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {canApproveOrReject &&
          (session.status === 'Submitted' ||
            session.status === 'Under Review') &&
          !session.adjustmentApplied ? (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => onReject(session, reviewComments)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Reject Adjustment</span>
              </button>
              <button
                type="button"
                onClick={() => onApproveAndAdjust(session, reviewComments)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Approve &amp; Apply Adjustment</span>
              </button>
            </div>
          ) : (
            <div className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              {session.adjustmentApplied
                ? 'Inventory adjustment has been applied once and locked.'
                : session.status === 'Rejected'
                  ? 'Session rejected — warehouse inventory was not modified.'
                  : 'Read-only or awaiting authorized manager review.'}
            </div>
          )}
        </div>
      </div>

      {/* SKU-Level Reconciliation Results */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">
            SKU-Level Reconciliation Results
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3 text-right">System On-Hand</th>
                <th className="px-4 py-3 text-right">Physical Count</th>
                <th className="px-4 py-3 text-right">Difference</th>
                <th className="px-4 py-3">Discrepancy Type</th>
                <th className="px-4 py-3">Reason &amp; Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {session.items.map((item) => {
                const isMatched = item.discrepancyType === 'Matched';
                return (
                  <tr
                    key={item.id}
                    className={isMatched ? 'bg-white' : 'bg-amber-50/30'}
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {item.productName}
                    </td>
                    <td className="px-4 py-3 font-mono text-indigo-600">
                      {item.sku}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {item.systemQty}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                      {item.physicalQty}
                    </td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">
                      <span
                        className={
                          item.discrepancy === 0
                            ? 'text-emerald-600'
                            : item.discrepancy > 0
                              ? 'text-sky-600'
                              : 'text-rose-600'
                        }
                      >
                        {item.discrepancy > 0
                          ? `+${item.discrepancy}`
                          : item.discrepancy}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          item.discrepancyType === 'Matched'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : item.discrepancyType === 'Positive'
                              ? 'border-sky-200 bg-sky-50 text-sky-700'
                              : 'border-rose-200 bg-rose-50 text-rose-700'
                        }`}
                      >
                        {item.discrepancyType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <p className="font-medium text-slate-800">
                        {item.reason}
                      </p>
                      {item.notes && (
                        <p className="text-[11px] text-slate-500">
                          {item.notes}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
