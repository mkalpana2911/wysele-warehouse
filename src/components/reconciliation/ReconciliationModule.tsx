import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  History,
  Plus,
  Scale,
  Shield,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { INITIAL_PRODUCTS } from '../../data/mockProductsData';
import {
  INITIAL_RECONCILIATION_HISTORY,
  INITIAL_RECONCILIATION_SESSIONS,
} from '../../data/mockReconciliationData';
import type { ProductWarehouseInventory } from '../../types/products';
import type {
  ReconciliationHistoryEntry,
  ReconciliationLineItem,
  ReconciliationRole,
  ReconciliationSession,
} from '../../types/reconciliation';
import type { WarehouseRecord } from '../../types/warehouses';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { CreateReconciliationModal } from './CreateReconciliationModal';
import { ReconciliationDetailsView } from './ReconciliationDetailsView';
import { ReconciliationHistoryPanel } from './ReconciliationHistoryPanel';
import { ReconciliationTable } from './ReconciliationTable';

interface ReconciliationModuleProps {
  globalSearch: string;
  warehouses: WarehouseRecord[];
  inventoryRecords: ProductWarehouseInventory[];
  sessionRole?: ReconciliationRole;
  sessionWarehouseId?: string | null;
  onApplyAdjustment: (
    warehouseId: string,
    items: Array<{ productId: string; physicalQty: number }>
  ) => void;
  onNotify: (message: string) => void;
}

type RecTab = 'sessions' | 'discrepancies' | 'history';

const ROLES: ReconciliationRole[] = [
  'Admin',
  'Fulfilment Manager',
  'Warehouse Operator',
  'Auditor',
];

export function ReconciliationModule({
  globalSearch,
  warehouses,
  inventoryRecords,
  sessionRole,
  sessionWarehouseId,
  onApplyAdjustment,
  onNotify,
}: ReconciliationModuleProps) {
  const [sessions, setSessions] = useState<ReconciliationSession[]>(
    INITIAL_RECONCILIATION_SESSIONS
  );
  const [history, setHistory] = useState<ReconciliationHistoryEntry[]>(
    INITIAL_RECONCILIATION_HISTORY
  );
  const [role, setRole] = useState<ReconciliationRole>(sessionRole ?? 'Admin');
  const assignedWarehouseId = sessionWarehouseId ?? 'wh-01';

  const [activeTab, setActiveTab] = useState<RecTab>('sessions');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null
  );
  const [createOpen, setCreateOpen] = useState(false);

  const [approveConfirm, setApproveConfirm] = useState<{
    session: ReconciliationSession;
    comments: string;
  } | null>(null);

  const canCreate = role === 'Admin' || role === 'Warehouse Operator';

  const summary = useMemo(() => {
    const totalSessions = sessions.length;
    const pendingReconciliations = sessions.filter(
      (s) => s.status === 'Draft' || s.status === 'Submitted'
    ).length;
    const matchedItems = sessions.reduce((sum, s) => sum + s.matchedCount, 0);
    const discrepanciesFound = sessions.reduce(
      (sum, s) => sum + s.discrepancyCount,
      0
    );
    const awaitingApproval = sessions.filter(
      (s) => s.status === 'Submitted' || s.status === 'Under Review'
    ).length;
    const approvedAdjustments = sessions.filter(
      (s) => s.status === 'Adjusted' || s.status === 'Approved'
    ).length;

    return {
      totalSessions,
      pendingReconciliations,
      matchedItems,
      discrepanciesFound,
      awaitingApproval,
      approvedAdjustments,
    };
  }, [sessions]);

  const chartData = useMemo(() => {
    return sessions.slice(0, 6).map((s) => ({
      session: s.id.replace('REC-2026-', 'REC-'),
      matched: s.matchedCount,
      mismatched: s.discrepancyCount,
    }));
  }, [sessions]);

  const selectedSession = useMemo(
    () => sessions.find((s) => s.id === selectedSessionId) ?? null,
    [sessions, selectedSessionId]
  );

  const appendHistory = (
    reconciliationId: string,
    warehouseName: string,
    action: ReconciliationHistoryEntry['action'],
    summaryText: string,
    comments?: string
  ) => {
    setHistory((prev) => [
      {
        id: `RH-${Date.now()}`,
        reconciliationId,
        warehouseName,
        action,
        summary: summaryText,
        actor: role,
        comments,
        timestamp: 'Just now',
      },
      ...prev,
    ]);
  };

  const handleSaveSession = (payload: {
    warehouseId: string;
    warehouseName: string;
    items: ReconciliationLineItem[];
    asDraft: boolean;
  }) => {
    const nextNum = 413 + sessions.length;
    const newId = `REC-2026-0${nextNum}`;
    const matchedCount = payload.items.filter(
      (i) => i.discrepancyType === 'Matched'
    ).length;
    const discrepancyCount = payload.items.length - matchedCount;

    const newSession: ReconciliationSession = {
      id: newId,
      warehouseId: payload.warehouseId,
      warehouseName: payload.warehouseName,
      createdBy: role,
      createdDate: '17 Dec 2026, Just now',
      createdDateIso: new Date().toISOString().slice(0, 10),
      items: payload.items,
      matchedCount,
      discrepancyCount,
      status: payload.asDraft ? 'Draft' : 'Submitted',
      adjustmentApplied: false,
    };

    setSessions((prev) => [newSession, ...prev]);
    appendHistory(
      newId,
      payload.warehouseName,
      payload.asDraft ? 'Session Created' : 'Session Submitted',
      `${matchedCount} matched, ${discrepancyCount} discrepancies detected.`
    );
    setCreateOpen(false);
    onNotify(
      `Reconciliation ${newId} ${
        payload.asDraft ? 'saved as Draft' : 'submitted for manager review'
      }.`
    );
  };

  const handleSubmitDraft = (session: ReconciliationSession) => {
    if (session.status !== 'Draft') return;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === session.id ? { ...s, status: 'Submitted' } : s
      )
    );
    appendHistory(
      session.id,
      session.warehouseName,
      'Session Submitted',
      `Submitted ${session.items.length} SKUs for manager approval.`
    );
    onNotify(`Reconciliation ${session.id} submitted for review.`);
  };

  const handleStartReview = (session: ReconciliationSession) => {
    if (session.status !== 'Submitted') return;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === session.id
          ? { ...s, status: 'Under Review', reviewedBy: role }
          : s
      )
    );
    appendHistory(
      session.id,
      session.warehouseName,
      'Review Started',
      `Discrepancy review started by ${role}.`
    );
    onNotify(`Started review for ${session.id}.`);
  };

  const handleConfirmApproveAndAdjust = () => {
    if (!approveConfirm) return;
    const { session, comments } = approveConfirm;

    if (session.adjustmentApplied) {
      onNotify(`Adjustment for ${session.id} was already applied.`);
      setApproveConfirm(null);
      return;
    }

    onApplyAdjustment(
      session.warehouseId,
      session.items.map((i) => ({
        productId: i.productId,
        physicalQty: i.physicalQty,
      }))
    );

    setSessions((prev) =>
      prev.map((s) =>
        s.id === session.id
          ? {
              ...s,
              status: 'Adjusted',
              adjustmentApplied: true,
              reviewedBy: role,
              reviewedAt: 'Just now',
              reviewComments: comments.trim() || 'Approved & adjusted.',
            }
          : s
      )
    );

    appendHistory(
      session.id,
      session.warehouseName,
      'Adjustment Approved',
      `Approved and applied adjustments for ${session.discrepancyCount} discrepant SKU(s).`,
      comments.trim() || undefined
    );

    onNotify(
      `Approved ${session.id}: warehouse on-hand stock updated (reserved stock preserved).`
    );
    setApproveConfirm(null);
  };

  const handleReject = (session: ReconciliationSession, comments: string) => {
    if (
      session.adjustmentApplied ||
      (session.status !== 'Submitted' && session.status !== 'Under Review')
    ) {
      return;
    }

    setSessions((prev) =>
      prev.map((s) =>
        s.id === session.id
          ? {
              ...s,
              status: 'Rejected',
              reviewedBy: role,
              reviewedAt: 'Just now',
              reviewComments: comments.trim() || 'Rejected by manager.',
            }
          : s
      )
    );

    appendHistory(
      session.id,
      session.warehouseName,
      'Adjustment Rejected',
      'Rejected variance; warehouse inventory remains unchanged.',
      comments.trim() || undefined
    );
    onNotify(`Reconciliation ${session.id} rejected (inventory unchanged).`);
  };

  const discrepancyRows = useMemo(() => {
    return sessions.flatMap((sess) =>
      sess.items
        .filter((item) => item.discrepancy !== 0)
        .map((item) => ({ session: sess, item }))
    );
  }, [sessions]);

  return (
    <div className="space-y-6">
      {/* Header & Role Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Stock Reconciliation
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Conduct cycle counts, review physical-to-system variances, and
            approve auditable inventory adjustments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs">
            <Shield className="h-3.5 w-3.5 text-indigo-600" />
            <span className="text-slate-500">Role:</span>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value as ReconciliationRole);
                setSelectedSessionId(null);
              }}
              aria-label="Simulated reconciliation role"
              className="font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {canCreate && !selectedSession && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>New Reconciliation</span>
            </button>
          )}
        </div>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Sessions
            </span>
            <Scale className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summary.totalSessions}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Pending Reconciliations
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-amber-600 tabular-nums">
            {summary.pendingReconciliations}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Matched Items
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-emerald-600 tabular-nums">
            {summary.matchedItems}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Discrepancies Found
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-rose-600 tabular-nums">
            {summary.discrepanciesFound}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Awaiting Approval
            </span>
            <ClipboardCheck className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-sky-600 tabular-nums">
            {summary.awaitingApproval}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Approved Adjustments
            </span>
            <CheckCircle2 className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-indigo-600 tabular-nums">
            {summary.approvedAdjustments}
          </p>
        </div>
      </div>

      {/* Details View OR Tabbed Views */}
      {selectedSession ? (
        <ReconciliationDetailsView
          session={selectedSession}
          role={role}
          onBack={() => setSelectedSessionId(null)}
          onSubmitDraft={handleSubmitDraft}
          onStartReview={handleStartReview}
          onApproveAndAdjust={(sess, comments) =>
            setApproveConfirm({ session: sess, comments })
          }
          onReject={handleReject}
        />
      ) : (
        <>
          <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('sessions')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'sessions'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Reconciliation Sessions</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('discrepancies')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'discrepancies'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Discrepancy Queue ({discrepancyRows.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'history'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>Reconciliation History</span>
            </button>
          </div>

          {activeTab === 'sessions' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                <h3 className="text-sm font-semibold text-slate-900">
                  Matched vs. Mismatched Inventory by Session
                </h3>
                <p className="text-xs text-slate-500">
                  SKU count comparison across recent cycle-count sessions
                </p>
                <div className="mt-4 h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                      barSize={24}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#e2e8f0"
                      />
                      <XAxis
                        dataKey="session"
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        axisLine={{ stroke: '#e2e8f0' }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderColor: '#e2e8f0',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar
                        dataKey="matched"
                        name="Matched SKUs"
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="mismatched"
                        name="Mismatched SKUs"
                        fill="#f59e0b"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <ReconciliationTable
                sessions={sessions}
                warehouses={warehouses}
                globalSearch={globalSearch}
                role={role}
                assignedWarehouseId={assignedWarehouseId}
                onViewDetails={(sess) => setSelectedSessionId(sess.id)}
              />
            </div>
          )}

          {activeTab === 'discrepancies' && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Session ID</th>
                    <th className="px-4 py-3">Product / SKU</th>
                    <th className="px-4 py-3">Warehouse</th>
                    <th className="px-4 py-3 text-right">System</th>
                    <th className="px-4 py-3 text-right">Physical</th>
                    <th className="px-4 py-3 text-right">Difference</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Approval Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {discrepancyRows.map(({ session, item }) => (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-mono font-semibold text-indigo-600">
                        {session.id}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {item.productName}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {item.sku}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {session.warehouseName}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {item.systemQty}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {item.physicalQty}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-bold tabular-nums ${
                          item.discrepancy > 0
                            ? 'text-sky-600'
                            : 'text-rose-600'
                        }`}
                      >
                        {item.discrepancy > 0
                          ? `+${item.discrepancy}`
                          : item.discrepancy}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.reason}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                          {session.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedSessionId(session.id)}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 cursor-pointer"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'history' && (
            <ReconciliationHistoryPanel history={history} />
          )}
        </>
      )}

      {/* Create Reconciliation Modal */}
      {createOpen && (
        <CreateReconciliationModal
          open={createOpen}
          warehouses={warehouses}
          products={INITIAL_PRODUCTS}
          inventoryRecords={inventoryRecords}
          role={role}
          assignedWarehouseId={assignedWarehouseId}
          onClose={() => setCreateOpen(false)}
          onSaveSession={handleSaveSession}
        />
      )}

      {/* Confirm Approval & Adjustment */}
      <ConfirmDialog
        open={Boolean(approveConfirm)}
        title={
          approveConfirm
            ? `Approve & Apply Adjustment for ${approveConfirm.session.id}?`
            : 'Approve Adjustment'
        }
        description="This will update on-hand quantities in the shared warehouse inventory to match the counted physical stock while preserving all existing reserved quantities."
        confirmLabel="Approve & Apply"
        variant="warning"
        onConfirm={handleConfirmApproveAndAdjust}
        onCancel={() => setApproveConfirm(null)}
      />
    </div>
  );
}
