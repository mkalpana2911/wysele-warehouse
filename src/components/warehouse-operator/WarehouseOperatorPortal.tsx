'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import type { DemoSessionUser } from '../../types/auth';
import type { OperatorNavId } from '../../types/operator';
import type {
  TenantAccount,
  TenantInventoryItem,
  TenantTask,
  TenantWarehouse,
} from '../../types/saas';
import { OperatorAttendanceView } from './OperatorAttendanceView';
import {
  OperatorCountingView,
  OperatorTransfersView,
} from './OperatorCountingTransfersView';
import { OperatorDashboardView } from './OperatorDashboardView';
import {
  OperatorBinsView,
  OperatorInventoryView,
} from './OperatorInventoryBinsView';
import { OperatorPickingPackingView } from './OperatorPickingPackingView';
import { OperatorReceivingView } from './OperatorReceivingView';
import { OperatorTasksView } from './OperatorTasksView';
import { useOperatorWorkspace } from './useOperatorWorkspace';
import { WarehouseOperatorLayout } from './WarehouseOperatorLayout';

export function WarehouseOperatorPortal({
  currentUser,
  tenant,
  warehouses,
  inventory: fallbackInventory,
  tasks: fallbackTasks,
  onLogout,
}: {
  currentUser: DemoSessionUser;
  tenant: TenantAccount;
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  tasks: TenantTask[];
  onUpdateTaskStatus?: (taskId: string, status: TenantTask['status']) => void;
  onLogout: () => void;
}) {
  const [nav, setNav] = useState<OperatorNavId>('dashboard');
  const [toast, setToast] = useState<{ msg: string; tone?: 'success' | 'error' } | null>(null);
  const workspace = useOperatorWorkspace(tenant.id);

  const primaryWarehouse = warehouses[0];
  const notify = (msg: string, tone: 'success' | 'error' = 'success') => {
    setToast({ msg, tone });
    window.setTimeout(() => setToast(null), 3500);
  };

  const executeAction = async (
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    try {
      await workspace.runAction({
        warehouseId: primaryWarehouse?.id,
        ...payload,
      });
      notify(successMsg);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Operation failed. Please retry.',
        'error'
      );
    }
  };

  const tasks = workspace.data?.tasks ?? fallbackTasks;
  const inventory = workspace.data?.inventory ?? fallbackInventory;
  const inboundDeliveries = workspace.data?.inboundDeliveries ?? [];
  const outboundOrders = workspace.data?.outboundOrders ?? [];
  const bins = workspace.data?.bins ?? [];
  const stockCounts = workspace.data?.stockCounts ?? [];
  const transfers = workspace.data?.transfers ?? [];
  const shifts = workspace.data?.shifts ?? [];
  const attendance = workspace.data?.attendance ?? [];
  const transactions = workspace.data?.transactions ?? [];
  const audits = workspace.data?.audits ?? [];
  const [readNotifs, setReadNotifs] = useState<Record<string, boolean>>({});
  const rawNotifications = workspace.data?.notifications ?? [];
  const notifications = rawNotifications.map((n) => ({
    ...n,
    read: n.read || Boolean(readNotifs[n.id]),
  }));

  const openTasksCount = tasks.filter((t) => t.status !== 'Completed').length;
  const unreadAlerts = notifications.filter((n) => !n.read).length;

  return (
    <WarehouseOperatorLayout
      activeNav={nav}
      onSelectNav={setNav}
      businessName={tenant.businessName}
      warehouse={primaryWarehouse}
      operatorName={currentUser.name}
      operatorRole={currentUser.role}
      openTasksCount={openTasksCount}
      unreadAlerts={unreadAlerts}
      notificationItems={notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        timestamp: n.createdAt,
        read: n.read,
        priority: n.category === 'Exception' ? ('High' as const) : ('Normal' as const),
      }))}
      onMarkNotificationRead={(id) =>
        setReadNotifs((prev) => ({ ...prev, [id]: true }))
      }
      onMarkAllNotificationsRead={() =>
        setReadNotifs(
          Object.fromEntries(notifications.map((n) => [n.id, true]))
        )
      }
      onLogout={onLogout}
    >
      {workspace.isLoading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-xs font-semibold text-[#7A634A]">
          <Loader2 className="h-4 w-4 animate-spin text-[#C99A45]" />
          <span>Loading operator workspace...</span>
        </div>
      ) : workspace.error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-xs text-rose-800">
          <p className="font-bold">Unable to load operator workspace</p>
          <p className="mt-1">{workspace.error}</p>
          <button
            type="button"
            onClick={() => void workspace.refetch()}
            className="mt-3 cursor-pointer rounded-xl bg-rose-700 px-4 py-2 font-bold text-white"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {nav === 'dashboard' && (
            <OperatorDashboardView
              operatorName={currentUser.name}
              tasks={tasks}
              inboundDeliveries={inboundDeliveries}
              outboundOrders={outboundOrders}
              stockCounts={stockCounts}
              transactions={transactions}
              audits={audits}
              onNavigate={setNav}
            />
          )}

          {nav === 'tasks' && (
            <OperatorTasksView
              tasks={tasks}
              isMutating={workspace.isMutating}
              onUpdateTask={(payload) =>
                executeAction(
                  { action: 'updateTask', ...payload },
                  `Task ${payload.taskId} updated`
                )
              }
              onReportIssue={(payload) =>
                executeAction(
                  { action: 'reportTaskIssue', ...payload },
                  `Issue reported for ${payload.taskId}`
                )
              }
            />
          )}

          {nav === 'receiving' && (
            <OperatorReceivingView
              deliveries={inboundDeliveries}
              bins={bins}
              isMutating={workspace.isMutating}
              onConfirmPutaway={(payload) =>
                executeAction(
                  { action: 'confirmPutaway', ...payload },
                  `Putaway confirmed to ${payload.targetBin}`
                )
              }
            />
          )}

          {nav === 'picking' && (
            <OperatorPickingPackingView
              orders={outboundOrders}
              isMutating={workspace.isMutating}
              onPickLine={(payload) =>
                executeAction(
                  { action: 'pickOrderLine', ...payload },
                  'Picked quantities recorded'
                )
              }
              onCompletePacking={(payload) =>
                executeAction(
                  { action: 'completePacking', ...payload },
                  payload.markReady
                    ? 'Order staged & marked Ready for Dispatch'
                    : 'Carton packing saved'
                )
              }
            />
          )}

          {nav === 'inventory' && <OperatorInventoryView inventory={inventory} />}

          {nav === 'bins' && (
            <OperatorBinsView
              bins={bins}
              isMutating={workspace.isMutating}
              onMoveBinStock={(payload) =>
                executeAction(
                  { action: 'moveBinStock', ...payload },
                  `Moved ${payload.qty} ${payload.sku} to ${payload.targetBinCode}`
                )
              }
            />
          )}

          {nav === 'counting' && (
            <OperatorCountingView
              counts={stockCounts}
              isMutating={workspace.isMutating}
              onSubmitCount={(payload) =>
                executeAction(
                  { action: 'submitStockCount', ...payload },
                  'Stock count submitted for Manager approval'
                )
              }
            />
          )}

          {nav === 'transfers' && (
            <OperatorTransfersView
              transfers={transfers}
              isMutating={workspace.isMutating}
              onConfirmTransfer={(payload) =>
                executeAction(
                  { action: 'confirmTransfer', ...payload },
                  'Stock transfer confirmed'
                )
              }
            />
          )}

          {nav === 'attendance' && (
            <OperatorAttendanceView
              shifts={shifts}
              attendance={attendance}
              notifications={notifications}
              isMutating={workspace.isMutating}
              onClockAction={(action) =>
                executeAction(
                  { action },
                  action === 'clockIn'
                    ? 'Clocked in for today’s shift'
                    : 'Clocked out cleanly'
                )
              }
            />
          )}
        </>
      )}

      {toast && (
        <div
          role={toast.tone === 'error' ? 'alert' : 'status'}
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-white shadow-lg ${
            toast.tone === 'error' ? 'bg-rose-700' : 'bg-[#493722]'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-200" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E5C98E]" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}
    </WarehouseOperatorLayout>
  );
}
