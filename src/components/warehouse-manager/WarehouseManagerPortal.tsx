'use client';

import React, { useMemo, useState } from 'react';
import type { DemoSessionUser } from '../../types/auth';
import type {
  TenantAccount,
  TenantEmployee,
  TenantInventoryItem,
  TenantWarehouse,
} from '../../types/saas';
import type { WmDamageRecord, WmNavId } from '../../types/warehouseManager';
import { WarehouseManagerLayout } from './WarehouseManagerLayout';
import { WmDashboardView, WmWarehouseOverviewView } from './WmDashboardAndOverview';
import { WmInventoryMonitoringView, WmStorageLocationsView } from './WmInventoryAndStorageView';
import { WmInwardManagementView, WmOutwardManagementView } from './WmInwardOutwardView';
import { WmQualityDamageView, WmStockVerificationView, WmTransfersView } from './WmTransfersAndControlView';
import { WmEmployeesView, WmTaskManagementView } from './WmWorkforceView';
import { WmActivityLogsView, WmNotificationsView, WmReportsView } from './WmAnalyticsAdminView';
import { useSharedWorkspace } from '../../hooks/useSharedWorkspace';
import { mapWorkspaceToManager } from '../../utils/sharedWorkspaceAdapters';
import { useOperatorWorkspace } from '../warehouse-operator/useOperatorWorkspace';
import { useWmOperations } from './useWmOperations';

export function WarehouseManagerPortal({
  currentUser,
  tenant,
  warehouses,
  employees,
  inventory,
  onToggleEmployeeStatus,
  onLogout,
}: {
  currentUser: DemoSessionUser;
  tenant: TenantAccount;
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  inventory: TenantInventoryItem[];
  onToggleEmployeeStatus: (empId: string) => void;
  onLogout: () => void;
}) {
  const [activeNav, setActiveNav] = useState<WmNavId>('dashboard');
  const [activeWarehouseId, setActiveWarehouseId] = useState(
    currentUser.assignedWarehouseId ?? warehouses[0]?.id ?? ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const opWorkspace = useOperatorWorkspace(tenant.id);
  const sharedWorkspace = useSharedWorkspace(tenant.id);
  const mappedManager = useMemo(
    () => (sharedWorkspace.data ? mapWorkspaceToManager(sharedWorkspace.data) : null),
    [sharedWorkspace.data]
  );

  const isAuditor = currentUser.role === 'Auditor';
  const canApprove = !isAuditor;
  const activeWarehouse = warehouses.find((w) => w.id === activeWarehouseId) ?? warehouses[0];
  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const liveInvSource = sharedWorkspace.data?.inventory ?? inventory;
  const liveEmpSource = sharedWorkspace.data?.employees ?? employees;
  const whInventory = useMemo(
    () => liveInvSource.filter((i) => !activeWarehouse || i.warehouseId === activeWarehouse.id),
    [liveInvSource, activeWarehouse]
  );
  const whEmployees = useMemo(
    () => liveEmpSource.filter((e) => e.allWarehouses || !activeWarehouse || e.assignedWarehouseIds.includes(activeWarehouse.id)),
    [liveEmpSource, activeWarehouse]
  );

  const {
    bins,
    setBins,
    inward,
    outward,
    transfers,
    tasks,
    setTasks,
    verifications,
    setVerifications,
    damages,
    setDamages,
    notifications,
    setNotifications,
    activities,
    logActivity,
    handleAssignBin,
    handleAdvanceInward,
    handleAdvanceOutward,
    handleCreateTransfer,
    handleAdvanceTransfer,
    handleDecideVerification,
  } = useWmOperations({
    tenantId: tenant.id,
    userName: currentUser.name,
    warehouses,
    activeWarehouse,
    whInventory,
    runSharedAction: (p) => sharedWorkspace.runAction(p),
    notify,
  });

  const liveInward = mappedManager?.inward.length ? mappedManager.inward : inward;
  const liveOutward = mappedManager?.outward.length ? mappedManager.outward : outward;
  const liveTasks = mappedManager?.tasks.length ? mappedManager.tasks : tasks;
  const liveActivities = mappedManager?.activities.length ? mappedManager.activities : activities;
  const whBins = useMemo(
    () => (mappedManager?.bins.length ? mappedManager.bins : bins).filter((b) => !activeWarehouse || b.warehouseId === activeWarehouse.id || b.warehouseId === 'wh-abc-hyd'),
    [mappedManager, bins, activeWarehouse]
  );

  return (
    <WarehouseManagerLayout
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      warehouses={warehouses}
      activeWarehouseId={activeWarehouse?.id ?? ''}
      onChangeWarehouse={setActiveWarehouseId}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      unreadAlerts={notifications.filter((n) => !n.read).length}
      notificationItems={notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        timestamp: n.timestamp,
        read: n.read,
        priority:
          n.type === 'Discrepancy' || n.type === 'Overdue Task' || n.type === 'Damaged Stock'
            ? ('High' as const)
            : ('Normal' as const),
      }))}
      onMarkNotificationRead={(id) =>
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        )
      }
      onMarkAllNotificationsRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      }
      userName={currentUser.name}
      userRole={currentUser.role}
      tenantName={tenant.businessName}
      onLogout={onLogout}
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-[#E5C98E] bg-[#FAF3E6] px-4 py-2.5 text-xs font-semibold text-[#493722] shadow-xs">
          {toast}
        </div>
      )}

      {activeNav === 'dashboard' && (
        <WmDashboardView warehouse={activeWarehouse} inventory={whInventory} employees={whEmployees} inward={liveInward} outward={liveOutward} tasks={liveTasks} activities={liveActivities} notifications={notifications} onNavigate={setActiveNav} />
      )}
      {activeNav === 'warehouse-overview' && (
        <WmWarehouseOverviewView warehouse={activeWarehouse} bins={whBins} onNavigateStorage={() => setActiveNav('storage-locations')} />
      )}
      {activeNav === 'inventory-monitoring' && (
        <WmInventoryMonitoringView inventory={whInventory} globalSearch={searchQuery} />
      )}
      {activeNav === 'inward-management' && (
        <WmInwardManagementView
          shipments={liveInward}
          canApprove={canApprove}
          onAdvanceInward={handleAdvanceInward}
          onCreateInward={(poNumber, supplier, sku, productName, expectedQty, assignedBin) => {
            void sharedWorkspace
              .runAction({
                action: 'recordInwardPo',
                warehouseId: activeWarehouse?.id,
                poNumber,
                supplierName: supplier,
                sku,
                productName,
                expectedQty,
                targetBin: assignedBin,
              })
              .then(() => notify(`Scheduled inward ${poNumber} for Operator receiving`));
          }}
        />
      )}
      {activeNav === 'outward-management' && (
        <WmOutwardManagementView orders={liveOutward} canApprove={canApprove} onAdvanceOutward={handleAdvanceOutward} />
      )}
      {activeNav === 'stock-transfers' && (
        <WmTransfersView transfers={transfers} warehouses={warehouses} inventory={whInventory} activeWarehouseId={activeWarehouse?.id ?? ''} canApprove={canApprove} onCreateTransfer={handleCreateTransfer} onAdvanceTransfer={handleAdvanceTransfer} />
      )}
      {activeNav === 'storage-locations' && (
        <WmStorageLocationsView
          bins={whBins}
          canManage={canApprove}
          onAssignBin={handleAssignBin}
          onAddBin={(zone, rack, shelf, bin, capacity) => {
            setBins((prev) => [{ id: `BIN-${Date.now()}`, warehouseId: activeWarehouse?.id ?? 'wh-abc-hyd', zone, rack, shelf, bin, capacity, occupied: 0, status: 'Available' }, ...prev]);
            notify(`Added bin ${zone} / ${bin}`);
          }}
        />
      )}
      {activeNav === 'employees' && (
        <WmEmployeesView employees={whEmployees} tasks={liveTasks} globalSearch={searchQuery} canManage={canApprove} onToggleEmployee={onToggleEmployeeStatus} />
      )}
      {activeNav === 'task-management' && (
        <WmTaskManagementView
          tasks={liveTasks}
          employees={whEmployees}
          canManage={canApprove}
          onCreateTask={(t) => {
            const id = `TSK-${Date.now().toString().slice(-4)}`;
            setTasks((prev) => [{ ...t, id, comments: [] }, ...prev]);
            const mappedType =
              t.category === 'Stock Counting' ||
              t.category === 'Inventory Verification'
                ? 'Cycle Count'
                : t.category === 'Receiving'
                  ? 'Receiving'
                  : t.category === 'Picking'
                    ? 'Picking'
                    : t.category === 'Dispatch'
                      ? 'Dispatch'
                      : 'Packing';
            void opWorkspace.runAction({
              action: 'assignTask',
              warehouseId: activeWarehouse?.id,
              task: {
                warehouseId: activeWarehouse?.id ?? '',
                title: t.title,
                description: t.description,
                type: mappedType,
                assignedToId: t.assigneeId,
                assignedToName: t.assigneeName,
                priority: t.priority,
                status: 'Pending',
                dueDate: t.dueDateTime.slice(0, 10),
              },
            });
            logActivity('Created Task', 'Task Management', `${t.title} assigned to ${t.assigneeName}`, id);
            notify(`Assigned ${id}`);
          }}
          onUpdateTaskStatus={(taskId, status) => {
            setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
            notify(`Task ${taskId} → ${status}`);
          }}
          onAddComment={(taskId, text) => {
            setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, comments: [...t.comments, { author: currentUser.name, text, time: 'Just now' }] } : t)));
            notify('Comment added');
          }}
        />
      )}
      {activeNav === 'stock-verification' && (
        <div className="space-y-4">
          {(opWorkspace.data?.stockCounts ?? []).filter(
            (c) => c.status === 'Submitted for Approval'
          ).length > 0 && (
            <div className="rounded-2xl border border-[#E5C98E] bg-[#FAF3E6] p-4 text-xs">
              <p className="font-bold text-[#2B1E12]">
                Pending Operator Stock Count Approvals
              </p>
              <div className="mt-2 space-y-2">
                {(opWorkspace.data?.stockCounts ?? [])
                  .filter((c) => c.status === 'Submitted for Approval')
                  .map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDE3D4] bg-white px-3 py-2"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#8A611E]">
                          {c.countNumber}
                        </span>{' '}
                        · <strong>{c.productName}</strong> ({c.sku}) — Physical:{' '}
                        <strong>{c.countedQty}</strong> vs System: {c.systemQty} (Variance:{' '}
                        <strong className={c.discrepancy === 0 ? 'text-emerald-700' : 'text-rose-700'}>
                          {c.discrepancy >= 0 ? `+${c.discrepancy}` : c.discrepancy}
                        </strong>
                        ) by {c.assignedToName}
                      </div>
                      {canApprove && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void opWorkspace
                                .runAction({
                                  action: 'approveStockCount',
                                  countId: c.id,
                                  decision: 'Approved',
                                })
                                .then(() => notify(`Approved ${c.countNumber}`))
                            }
                            className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void opWorkspace
                                .runAction({
                                  action: 'approveStockCount',
                                  countId: c.id,
                                  decision: 'Rejected',
                                })
                                .then(() => notify(`Rejected ${c.countNumber}`))
                            }
                            className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1 font-bold text-white"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}
          {(sharedWorkspace.data?.auditDiscrepancies ?? []).filter(
            (d) => d.status === 'Submitted for Review'
          ).length > 0 && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs">
              <p className="font-bold text-rose-900">
                Pending Auditor Discrepancy Reviews
              </p>
              <div className="mt-2 space-y-2">
                {(sharedWorkspace.data?.auditDiscrepancies ?? [])
                  .filter((d) => d.status === 'Submitted for Review')
                  .map((d) => (
                    <div
                      key={d.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2"
                    >
                      <div>
                        <span className="font-mono font-bold text-rose-700">{d.id}</span> ·{' '}
                        <strong>{d.productName}</strong> ({d.sku}) — Physical:{' '}
                        <strong>{d.physicalQty}</strong> vs System: {d.systemQty} (Variance:{' '}
                        <strong>{d.variance >= 0 ? `+${d.variance}` : d.variance}</strong>) by {d.reportedBy}
                      </div>
                      {canApprove && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void sharedWorkspace
                                .runAction({
                                  action: 'resolveDiscrepancy',
                                  discrepancyId: d.id,
                                  decision: 'Approved & Adjusted',
                                })
                                .then(() => notify(`Approved & adjusted ${d.id}`))
                            }
                            className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white"
                          >
                            Approve &amp; Adjust
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void sharedWorkspace
                                .runAction({
                                  action: 'resolveDiscrepancy',
                                  discrepancyId: d.id,
                                  decision: 'Rejected',
                                })
                                .then(() => notify(`Rejected ${d.id}`))
                            }
                            className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1 font-bold text-white"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}
          <WmStockVerificationView
            sessions={verifications}
            inventory={whInventory}
            canApprove={canApprove}
            onCreateSession={(title, type, sku) => {
              const item = whInventory.find((i) => i.sku === sku);
              setVerifications((prev) => [{ id: `VER-${Date.now().toString().slice(-4)}`, title, type, locationCode: item?.location ?? 'Zone A', assignedTo: currentUser.name, sku, productName: item?.name ?? sku, systemQty: item?.onHand ?? 0, countedQty: null, reason: 'Scheduled check', status: 'Scheduled', date: new Date().toISOString().slice(0, 10) }, ...prev]);
              notify(`Initiated ${title}`);
            }}
            onUpdateCount={(id, countedQty, reason) => {
              setVerifications((prev) => prev.map((v) => (v.id === id ? { ...v, countedQty, reason, status: 'Pending Approval' } : v)));
            }}
            onDecideSession={handleDecideVerification}
          />
        </div>
      )}
      {activeNav === 'quality-damage' && (
        <WmQualityDamageView
          records={damages}
          inventory={whInventory}
          canApprove={canApprove}
          onReportDamage={(sku, productName, qty, category, remarks) => {
            const id = `DMG-${Date.now().toString().slice(-4)}`;
            setDamages((prev) => [{ id, sku, productName, qty, category, remarks, quarantineBin: 'Zone Q / Q-01', status: 'Under Inspection', reportedBy: currentUser.name, date: new Date().toISOString().slice(0, 10) }, ...prev]);
            logActivity('Reported Damage', 'Quality & Damage', `${qty} units ${sku}: ${remarks}`, id);
            notify(`Logged ${id}`);
          }}
          onAdvanceDamage={(id, next: WmDamageRecord['status']) => {
            setDamages((prev) => prev.map((d) => (d.id === id ? { ...d, status: next } : d)));
            logActivity(`Damage ${next}`, 'Quality & Damage', `${id} updated to ${next}`, id);
            notify(`${id} → ${next}`);
          }}
        />
      )}
      {activeNav === 'reports-analytics' && (
        <WmReportsView inventory={whInventory} tasks={tasks} warehouseName={activeWarehouse?.name ?? 'Warehouse'} />
      )}
      {activeNav === 'notifications' && (
        <WmNotificationsView
          notifications={notifications}
          onMarkRead={(id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))}
          onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
        />
      )}
      {activeNav === 'activity-logs' && <WmActivityLogsView activities={activities} globalSearch={searchQuery} />}
    </WarehouseManagerLayout>
  );
}
