import dynamic from 'next/dynamic';
import type { useSaasTenantStore } from '../../hooks/useSaasTenantStore';
import type { DemoSessionUser } from '../../types/auth';

const PortalLoading = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FBF6ED] text-xs font-semibold text-[#6B5D4D]">
    Loading workspace...
  </div>
);

const AuditorPortal = dynamic(
  () => import('../auditor/AuditorPortal').then((m) => m.AuditorPortal),
  { loading: PortalLoading }
);
const InventoryModulePortal = dynamic(
  () =>
    import('../inventory-wms/InventoryModulePortal').then(
      (m) => m.InventoryModulePortal
    ),
  { loading: PortalLoading }
);
const WarehouseManagerPortal = dynamic(
  () =>
    import('../warehouse-manager/WarehouseManagerPortal').then(
      (m) => m.WarehouseManagerPortal
    ),
  { loading: PortalLoading }
);
const WarehouseOperatorPortal = dynamic(
  () =>
    import('../warehouse-operator/WarehouseOperatorPortal').then(
      (m) => m.WarehouseOperatorPortal
    ),
  { loading: PortalLoading }
);
const SaasAdminPortal = dynamic(
  () => import('./SaasAdminPortal').then((m) => m.SaasAdminPortal),
  { loading: PortalLoading }
);
const WarehouseOwnerPortal = dynamic(
  () => import('./WarehouseOwnerPortal').then((m) => m.WarehouseOwnerPortal),
  { loading: PortalLoading }
);

interface SaasPortalRouterProps {
  currentUser: DemoSessionUser;
  store: ReturnType<typeof useSaasTenantStore>;
  onLogout: () => void;
}

export function SaasPortalRouter({
  currentUser,
  store,
  onLogout,
}: SaasPortalRouterProps) {
  if (currentUser.role === 'SaaS Super Admin') {
    return (
      <SaasAdminPortal
        currentUser={currentUser}
        tenants={store.tenants}
        warehouses={store.warehouses}
        employees={store.employees}
        tickets={store.tickets}
        announcements={store.announcements}
        onApproveTenant={store.approveTenant}
        onUpdateTenantStatus={(id, status, reason) =>
          store.updateTenantStatus(id, status, reason)
        }
        onUpdateTenantPlan={store.updateTenantPlan}
        onMarkTenantPaid={store.markTenantPaid}
        onRefreshTenants={store.refresh}
        onCreateTenant={store.createTenant}
        onReplyTicket={store.replyTicket}
        onPublishAnnouncement={store.publishAnnouncement}
        onLogout={onLogout}
      />
    );
  }

  if (currentUser.tenantId) {
    if (store.isLoading && store.tenants.length === 0) {
      return <PortalLoading />;
    }
    if (store.error && store.tenants.length === 0) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#101B2D] p-6 text-white">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-6 text-[#101B2D] shadow-2xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
              Session Verification Failed
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {store.error}
            </p>
            <button
              type="button"
              onClick={onLogout}
              className="w-full rounded-xl bg-[#101B2D] py-2.5 text-xs font-semibold text-[#D6B779] cursor-pointer"
            >
              Return to Sign In
            </button>
          </div>
        </div>
      );
    }
    const activeTenant = store.tenants.find(
      (t) => t.id === currentUser.tenantId
    );
    if (activeTenant) {
      if (activeTenant.status !== 'Active') {
        return (
          <div className="min-h-screen flex items-center justify-center bg-[#101B2D] p-6 text-white">
            <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-6 text-[#101B2D] shadow-2xl space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Access Restricted &middot; {activeTenant.status}
              </p>
              <h2 className="text-lg font-bold">
                {activeTenant.businessName} ({activeTenant.id})
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {activeTenant.statusReason ||
                  `Your tenant workspace is currently ${activeTenant.status}. Contact the WareFlow SaaS Administrator to activate or restore access.`}
              </p>
              <button
                type="button"
                onClick={onLogout}
                className="w-full rounded-xl bg-[#101B2D] py-2.5 text-xs font-semibold text-[#D6B779] cursor-pointer"
              >
                Return to Sign In
              </button>
            </div>
          </div>
        );
      }

      const tenantId = activeTenant.id;
      const tenantWarehouses = store.warehouses.filter(
        (w) => w.tenantId === tenantId
      );
      const assignedSet = new Set(
        currentUser.assignedWarehouseIds?.length
          ? currentUser.assignedWarehouseIds
          : currentUser.assignedWarehouseId
            ? [currentUser.assignedWarehouseId]
            : []
      );
      const scopedWarehouses =
        currentUser.allWarehouses || assignedSet.size === 0
          ? tenantWarehouses
          : tenantWarehouses.filter((w) => assignedSet.has(w.id));

      if (currentUser.role === 'Auditor') {
        return (
          <AuditorPortal
            currentUser={currentUser}
            tenantId={tenantId}
            warehouses={scopedWarehouses}
            employees={store.employees.filter((e) => e.tenantId === tenantId)}
            onLogout={onLogout}
          />
        );
      }
      if (currentUser.role === 'Inventory Manager') {
        return (
          <InventoryModulePortal
            currentUser={currentUser}
            tenant={activeTenant}
            onLogout={onLogout}
          />
        );
      }
      if (currentUser.role === 'Warehouse Operator') {
        return (
          <WarehouseOperatorPortal
            currentUser={currentUser}
            tenant={activeTenant}
            warehouses={scopedWarehouses}
            inventory={store.inventory.filter((i) => i.tenantId === tenantId)}
            tasks={store.tasks.filter((t) => t.tenantId === tenantId)}
            onUpdateTaskStatus={(taskId, status) =>
              store.updateTaskStatus(tenantId, taskId, status)
            }
            onLogout={onLogout}
          />
        );
      }
      if (currentUser.role === 'Warehouse Manager') {
        return (
          <WarehouseManagerPortal
            currentUser={currentUser}
            tenant={activeTenant}
            warehouses={scopedWarehouses}
            employees={store.employees.filter((e) => e.tenantId === tenantId)}
            inventory={store.inventory.filter((i) => i.tenantId === tenantId)}
            onToggleEmployeeStatus={(empId) =>
              store.toggleEmployeeStatus(tenantId, empId)
            }
            onLogout={onLogout}
          />
        );
      }
      return (
        <WarehouseOwnerPortal
          currentUser={currentUser}
          tenant={activeTenant}
          warehouses={tenantWarehouses}
          employees={store.employees.filter((e) => e.tenantId === tenantId)}
          roles={store.roles.filter((r) => r.tenantId === tenantId)}
          inventory={store.inventory.filter((i) => i.tenantId === tenantId)}
          tasks={store.tasks.filter((t) => t.tenantId === tenantId)}
          audits={store.audits.filter((a) => a.tenantId === tenantId)}
          announcements={store.announcements}
          onAddWarehouse={(wh) =>
            store.addWarehouse(tenantId, currentUser, wh)
          }
          onAddEmployee={(emp) =>
            store.addEmployee(tenantId, currentUser, emp)
          }
          onToggleEmployeeStatus={(empId) =>
            store.toggleEmployeeStatus(tenantId, empId)
          }
          onUpdateEmployeeAccess={(empId, patch) =>
            store.updateEmployeeAccess(tenantId, empId, patch)
          }
          onResendEmployeeInvite={(empId) =>
            store.resendEmployeeInvite(tenantId, empId)
          }
          onCreateCustomRole={(role) =>
            store.createCustomRole(tenantId, role)
          }
          onUpdateRolePermission={(roleId, moduleKey, action, value) =>
            store.updateRolePermission(
              tenantId,
              roleId,
              moduleKey,
              action,
              value
            )
          }
          onAdjustInventory={(itemId, delta, reason) =>
            store.adjustInventory(
              tenantId,
              currentUser,
              itemId,
              delta,
              reason
            )
          }
          onAddInventoryItem={(item) =>
            store.addInventoryItem(tenantId, item)
          }
          onUpdateTaskStatus={(taskId, status) =>
            store.updateTaskStatus(tenantId, taskId, status)
          }
          onCreateTask={(task) => store.createTask(tenantId, task)}
          onLogout={onLogout}
        />
      );
    }
  }

  if (currentUser.role === 'Auditor') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBF6ED] p-6 text-[#493722]">
        <div className="max-w-md rounded-2xl border border-[#EDE3D4] bg-white p-6 text-center shadow-xs space-y-3">
          <p className="text-sm font-bold text-rose-700">Tenant Scope Required</p>
          <p className="text-xs text-[#6B5D4D]">
            Auditor accounts must be associated with an active company tenant.
          </p>
          <button
            type="button"
            onClick={onLogout}
            className="cursor-pointer rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-bold text-white"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return null;
}
