'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  INITIAL_AUDITOR_NOTIFICATIONS,
  INITIAL_AUDITOR_TICKETS,
  INITIAL_INSPECTIONS,
} from '../../data/mockAuditorData';
import type {
  AuditObservation, AuditSession, AuditorNavId,
  AuditorNotification, AuditorSupportTicket, WarehouseInspectionRecord,
} from '../../types/auditor';
import type { DemoSessionUser } from '../../types/auth';
import type { TenantEmployee, TenantWarehouse } from '../../types/saas';
import { useSharedWorkspace } from '../../hooks/useSharedWorkspace';
import { useTenantNamespaceSync } from '../../hooks/useOwnerErpSync';
import { mapWorkspaceToAuditor } from '../../utils/sharedWorkspaceAdapters';
import { buildAuditorNotifications } from './auditorConstants';
import { AuditorComplianceView } from './AuditorComplianceView';
import { AuditorCorrectiveActionsView } from './AuditorCorrectiveActionsView';
import { AuditorDashboardView } from './AuditorDashboardView';
import { AuditorEvidenceView } from './AuditorEvidenceView';
import { AuditorActivityLogsView, AuditorCalendarView, AuditorScheduleView } from './AuditorExtendedViews';
import { AuditorFindingsView } from './AuditorFindingsView';
import { AuditorInventoryAuditView, AuditorMovementAuditView } from './AuditorInventoryAndMovementsView';
import { AuditorLayout } from './AuditorLayout';
import { AuditorDiscrepancyView, AuditorEmployeeActivityView, AuditorTransactionHistoryView } from './AuditorMonitoringView';
import {
  AuditorInspectionsView,
  AuditorPurchaseOrderAuditView,
} from './AuditorPurchaseOrderInspectionView';
import { AuditorAccountAndSupportView } from './AuditorReportingAndAccountView';
import { AuditorReportsView } from './AuditorReportsView';
import { AuditorSessionsView } from './AuditorSessionsView';

interface AuditorPortalProps {
  currentUser: DemoSessionUser;
  tenantId?: string;
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  onLogout: () => void;
}

export function AuditorPortal({
  currentUser,
  tenantId,
  warehouses,
  employees,
  onLogout,
}: AuditorPortalProps) {
  const [activeNav, setActiveNav] = useState<AuditorNavId>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const resolvedTenantId = tenantId ?? currentUser.tenantId ?? '';
  const workspace = useSharedWorkspace(resolvedTenantId);
  const mapped = useMemo(
    () => (workspace.data ? mapWorkspaceToAuditor(workspace.data) : null),
    [workspace.data]
  );

  const [inspections, setInspections] =
    useState<WarehouseInspectionRecord[]>(INITIAL_INSPECTIONS);
  const [draftFindingForAction, setDraftFindingForAction] =
    useState<AuditObservation | null>(null);

  const { persistPatch: persistAuditorExtra } = useTenantNamespaceSync(
    resolvedTenantId || undefined,
    'auditorExtra',
    (saved) => {
      if (Array.isArray(saved.inspections)) setInspections(saved.inspections as WarehouseInspectionRecord[]);
    }
  );
  const [notifications, setNotifications] = useState<AuditorNotification[]>(
    INITIAL_AUDITOR_NOTIFICATIONS
  );
  const [tickets, setTickets] = useState<AuditorSupportTicket[]>(
    INITIAL_AUDITOR_TICKETS
  );

  const sessions = mapped?.sessions ?? [];
  const inventoryAudits = mapped?.inventoryAudits ?? [];
  const movements = mapped?.movements ?? [];
  const purchases = mapped?.purchases ?? [];
  const orders = mapped?.orders ?? [];
  const discrepancies = mapped?.discrepancies ?? [];
  const observations = mapped?.observations ?? [];
  const evidence = mapped?.evidence ?? [];
  const correctiveActions = mapped?.correctiveActions ?? [];
  const reports = mapped?.reports ?? [];
  const activityLogs = mapped?.activityLogs ?? [];

  const primaryWhId = warehouses[0]?.id ?? workspace.data?.warehouses[0]?.id ?? '';
  const assignedWarehouses =
    warehouses.length > 0
      ? warehouses.map((w) => ({ id: w.id, name: w.name }))
      : (workspace.data?.warehouses ?? []).map((w) => ({ id: w.id, name: w.name }));

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const [readNotifs, setReadNotifs] = useState<Record<string, boolean>>({});
  const combinedNotifications = useMemo(
    () => buildAuditorNotifications(workspace.data?.notifications ?? [], notifications, readNotifs),
    [workspace.data?.notifications, notifications, readNotifs]
  );
  const unreadCount = combinedNotifications.filter((n) => !n.read).length;

  return (
    <>
      <AuditorLayout
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        unreadNotifications={unreadCount}
        notificationItems={combinedNotifications}
        onMarkNotificationRead={(id) => {
          setReadNotifs((prev) => ({ ...prev, [id]: true }));
          setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
        }}
        onMarkAllNotificationsRead={() => {
          setReadNotifs(Object.fromEntries(combinedNotifications.map((n) => [n.id, true])));
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        }}
        auditorName={currentUser.name}
        organizationName={currentUser.tenantName ?? 'WareFlow Workspace'}
        onLogout={onLogout}
      >
        {workspace.isLoading && !workspace.data ? (
          <div className="py-16 text-center text-xs font-semibold text-[#7A634A]">
            Loading shared audit &amp; verification records...
          </div>
        ) : workspace.error && !workspace.data ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-xs font-semibold text-rose-700">
            Could not load audit workspace: {workspace.error}
          </div>
        ) : (
          <>
            {activeNav === 'dashboard' && (
              <AuditorDashboardView
                assignedWarehousesCount={assignedWarehouses.length}
                workspaceData={workspace.data}
                employees={employees}
                sessions={sessions}
                inventoryAudits={inventoryAudits}
                discrepancies={discrepancies}
                observations={observations}
                correctiveActions={correctiveActions}
                reports={reports}
                isMutating={workspace.isMutating}
                onNavigate={setActiveNav}
                onStartAudit={() => {
                  void workspace
                    .runAction({
                      action: 'createAuditSession',
                      warehouseId: primaryWhId,
                      title: `Cycle Count & Compliance Audit (${new Date().toISOString().slice(0, 10)})`,
                      auditType: 'Cycle Count',
                      warehouseName: assignedWarehouses[0]?.name ?? 'Primary Hub',
                      scheduledDate: new Date().toISOString().slice(0, 10),
                    })
                    .then(() => notify('Created new audit session'));
                }}
                onCreateFinding={async (f) => {
                  await workspace.runAction({
                    action: 'createAuditFinding',
                    warehouseId: primaryWhId,
                    title: f.title,
                    category: f.category,
                    severity: f.severity === 'Critical' ? 'High' : f.severity,
                    description: f.evidenceNote
                      ? `${f.description} (Evidence: ${f.evidenceNote})`
                      : f.description,
                  });
                  notify(`Recorded audit finding "${f.title}"`);
                }}
                onGenerateReport={() => {
                  void workspace
                    .runAction({
                      action: 'generateAuditReport',
                      warehouseId: primaryWhId,
                      title: `Compliance Audit Report (${new Date().toISOString().slice(0, 10)})`,
                      period: new Date().toISOString().slice(0, 10),
                    })
                    .then(() => notify('Generated compliance audit report'));
                }}
              />
            )}

            {activeNav === 'sessions' && (
              <AuditorSessionsView
                sessions={sessions}
                discrepancies={discrepancies}
                assignedWarehouses={assignedWarehouses}
                globalSearch={searchQuery}
                onCreateSession={(s: AuditSession) => {
                  void workspace
                    .runAction({
                      action: 'createAuditSession',
                      warehouseId: s.warehouseId || primaryWhId,
                      title: s.title,
                      auditType: s.auditType,
                      warehouseName: s.warehouseName,
                      scheduledDate: s.startDate,
                    })
                    .then(() => notify(`Scheduled audit session ${s.title}`));
                }}
                onUpdateSession={(updated) => notify(`Session ${updated.id} reviewed`)}
              />
            )}

            {activeNav === 'schedule-audits' && (
              <AuditorScheduleView
                warehouses={warehouses}
                auditorName={currentUser.name}
                onScheduleAudit={(draft) => {
                  void workspace
                    .runAction({
                      action: 'createAuditSession',
                      warehouseId: draft.warehouseId || primaryWhId,
                      title: draft.title,
                      auditType: draft.auditType,
                      warehouseName: draft.warehouseName,
                      scheduledDate: draft.startDate,
                    })
                    .then(() => {
                      notify(`Scheduled audit "${draft.title}"`);
                      setActiveNav('sessions');
                    });
                }}
              />
            )}

            {activeNav === 'audit-calendar' && (
              <AuditorCalendarView
                sessions={sessions}
                auditorName={currentUser.name}
                onOpenSessions={() => setActiveNav('sessions')}
              />
            )}

            {activeNav === 'inventory-audits' && (
              <AuditorInventoryAuditView
                items={inventoryAudits}
                globalSearch={searchQuery}
                onSubmitCount={(id, physicalQty, status, reason) => {
                  const item = inventoryAudits.find((i) => i.id === id);
                  if (!item) return;
                  if (physicalQty !== item.systemQty) {
                    void workspace
                      .runAction({
                        action: 'recordAuditDiscrepancy',
                        warehouseId: item.warehouseId || primaryWhId,
                        sku: item.sku,
                        physicalQty,
                        severity: Math.abs(physicalQty - item.systemQty) > 5 ? 'High' : 'Medium',
                        reason: reason || `Auditor physical count flagged ${status}`,
                      })
                      .then(() =>
                        notify(
                          `Discrepancy submitted for ${item.sku} (Manager review required; stock not directly altered)`
                        )
                      );
                  } else {
                    notify(`Verified ${item.sku}: physical stock matches system (${physicalQty})`);
                  }
                }}
              />
            )}

            {activeNav === 'movement-audits' && (
              <AuditorMovementAuditView
                movements={movements}
                globalSearch={searchQuery}
                onUpdateStatus={(id, status) => notify(`Movement ${id} marked ${status}`)}
              />
            )}

            {(activeNav === 'purchase-order-audits' ||
              activeNav === 'purchase-audits' ||
              activeNav === 'order-audits') && (
              <AuditorPurchaseOrderAuditView
                purchases={purchases}
                orders={orders}
                lockedTab={
                  activeNav === 'purchase-audits'
                    ? 'purchase'
                    : activeNav === 'order-audits'
                      ? 'order'
                      : undefined
                }
                onFlagPurchase={(id) => notify(`Flagged purchase record ${id}`)}
                onVerifyOrder={(id) => notify(`Verified order audit ${id}`)}
              />
            )}

            {activeNav === 'inspections' && (
              <AuditorInspectionsView
                inspections={inspections}
                onUpdateInspection={(updated) => {
                  const next = inspections.map((i) => (i.id === updated.id ? updated : i));
                  setInspections(next);
                  persistAuditorExtra({ inspections: next });
                  notify(`Saved inspection ${updated.id}`);
                }}
              />
            )}

            {activeNav === 'discrepancies' && (
              <AuditorDiscrepancyView
                discrepancies={discrepancies}
                warehouses={assignedWarehouses}
                globalSearch={searchQuery}
                onCreateDiscrepancy={(d) => {
                  const inv = workspace.data?.inventory.find((i) => i.sku === d.relatedRef) ?? workspace.data?.inventory[0];
                  if (!inv) return;
                  void workspace
                    .runAction({
                      action: 'recordAuditDiscrepancy',
                      warehouseId: inv.warehouseId || primaryWhId,
                      sku: inv.sku,
                      physicalQty: Math.max(0, inv.onHand - 1),
                      severity: d.severity === 'Critical' ? 'High' : d.severity,
                      reason: d.description || d.title,
                    })
                    .then(() => notify(`Discrepancy submitted for Manager approval`));
                }}
                onUpdateStatus={(id, status) => notify(`Discrepancy ${id} status: ${status}`)}
              />
            )}

            {activeNav === 'employee-activity' && (
              <AuditorEmployeeActivityView employees={employees} movements={movements} />
            )}

            {activeNav === 'transaction-history' && (
              <AuditorTransactionHistoryView movements={movements} globalSearch={searchQuery} />
            )}

            {activeNav === 'observations' && (
              <AuditorFindingsView
                observations={observations}
                warehouses={assignedWarehouses}
                employees={employees}
                sessions={sessions}
                discrepancies={discrepancies}
                movements={movements}
                evidence={evidence}
                correctiveActions={correctiveActions}
                globalSearch={searchQuery}
                onCreateFinding={async (payload) => {
                  await workspace.runAction({ action: 'createAuditFinding', ...payload });
                  notify(`Recorded audit finding "${payload.title}"`);
                }}
                onUpdateFinding={async (payload) => {
                  await workspace.runAction({ action: 'updateAuditFinding', ...payload });
                  notify(`Updated finding ${payload.findingId}`);
                }}
                onCreateActionFromFinding={(finding) => {
                  setDraftFindingForAction(finding);
                  setActiveNav('corrective-actions');
                }}
              />
            )}

            {activeNav === 'evidence' && (
              <AuditorEvidenceView
                evidence={evidence}
                sessions={sessions}
                observations={observations}
                warehouses={assignedWarehouses}
                tenantId={resolvedTenantId}
                canDelete={['Auditor', 'Warehouse Owner', 'SaaS Super Admin'].includes(currentUser.role)}
                globalSearch={searchQuery}
                onUploaded={async () => {
                  await workspace.refetch();
                  notify('Uploaded audit evidence securely');
                }}
                onDeleted={async () => {
                  await workspace.refetch();
                  notify('Deleted evidence record');
                }}
              />
            )}

            {activeNav === 'corrective-actions' && (
              <AuditorCorrectiveActionsView
                actions={correctiveActions}
                observations={observations}
                employees={employees}
                tenantId={resolvedTenantId}
                defaultFinding={draftFindingForAction}
                globalSearch={searchQuery}
                onCreateAction={async (payload) => {
                  await workspace.runAction({
                    action: 'createCorrectiveAction',
                    ...payload,
                  });
                  setDraftFindingForAction(null);
                  notify(`Assigned corrective action "${payload.title}"`);
                }}
                onUpdateAction={async (payload) => {
                  await workspace.runAction({
                    action: 'updateCorrectiveAction',
                    ...payload,
                  });
                  notify(`Updated corrective action ${payload.actionId}`);
                }}
                onProofUploaded={async () => {
                  await workspace.refetch();
                }}
              />
            )}

            {activeNav === 'reports' && (
              <AuditorReportsView
                reports={reports}
                sessions={sessions}
                observations={observations}
                discrepancies={discrepancies}
                correctiveActions={correctiveActions}
                warehouses={assignedWarehouses}
                auditorName={currentUser.name}
                onGenerateReport={async (r) => {
                  await workspace.runAction({
                    action: 'generateAuditReport',
                    warehouseId: r.warehouseId || primaryWhId,
                    title: r.title,
                    period: r.period,
                  });
                  notify(`Saved audit report "${r.title}"`);
                }}
              />
            )}

            {activeNav === 'compliance' && (
              <AuditorComplianceView
                warehouses={warehouses}
                workspaceData={workspace.data}
                discrepancies={discrepancies}
                observations={observations}
                correctiveActions={correctiveActions}
                purchases={purchases}
                evidence={evidence}
                inspections={inspections}
              />
            )}

            {activeNav === 'activity-logs' && (
              <AuditorActivityLogsView logs={activityLogs} globalSearch={searchQuery} />
            )}

            {(activeNav === 'notifications' ||
              activeNav === 'profile' ||
              activeNav === 'settings' ||
              activeNav === 'support') && (
              <AuditorAccountAndSupportView
                mode={activeNav}
                currentUser={currentUser}
                notifications={notifications}
                tickets={tickets}
                onMarkRead={(id) =>
                  setNotifications((prev) =>
                    prev.map((n) => (n.id === id ? { ...n, read: true } : n))
                  )
                }
                onMarkAllRead={() =>
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                }
                onCreateTicket={(t) => {
                  setTickets((prev) => [t, ...prev]);
                  notify(`Support ticket ${t.id} submitted`);
                }}
              />
            )}
          </>
        )}
      </AuditorLayout>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#493722] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-[#E5C98E]" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
