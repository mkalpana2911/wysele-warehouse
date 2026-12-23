'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type {
  TenantAccount,
  TenantWarehouse,
} from '../../types/saas';
import type { OwnerNavId } from '../../types/ownerPortal';
import { useSuppliersApi } from '../../hooks/useSuppliersApi';
import { useOwnerErpState } from '../../hooks/useOwnerErpState';
import {
  INITIAL_AUDIT_SESSIONS,
  INITIAL_CORRECTIVE_ACTIONS,
} from '../../data/mockAuditorData';
import { OwnerWarehousesView } from './OwnerWarehousesView';
import { WarehouseOwnerLayout } from '../warehouse-owner/WarehouseOwnerLayout';
import { OwnerExecutiveDashboard } from '../warehouse-owner/OwnerExecutiveDashboard';
import {
  OwnerAuditComplianceView,
  OwnerFinanceOverviewView,
  OwnerSettingsAndProfileView,
} from '../warehouse-owner/OwnerBusinessAndGovernanceView';
import { OwnerHelpSupportView } from '../warehouse-owner/OwnerHelpSupportView';
import { OwnerEmployeesRolesView } from '../warehouse-owner/OwnerOperationsView';
import {
  OwnerActivityLogsView,
  OwnerInventoryOverviewView,
} from '../warehouse-owner/OwnerInventoryAndLogsView';
import { ErpPurchaseView, ErpSuppliersView } from '../erp/ErpSuppliersAndPurchaseView';
import { ErpCustomersView, ErpOrdersView } from '../erp/ErpCustomersAndOrdersView';
import { ErpShipmentsView } from '../erp/ErpShipmentsAndWorkforceView';
import {
  ErpBillingView,
  ErpNotificationsView,
  ErpReportsView,
} from '../erp/ErpNotifyReportsBillingSupportView';
import { AgreementContractModal } from '../super-admin/AgreementContractModal';
import { RegisterWarehouseModal } from '../warehouse-owner/RegisterWarehouseModal';
import {
  getScopedOwnerData,
  type WarehouseOwnerPortalProps,
} from '../warehouse-owner/ownerWarehouseScoping';

export type { WarehouseOwnerPortalProps };

export function WarehouseOwnerPortal({
  currentUser,
  tenant,
  warehouses,
  employees,
  roles,
  inventory,
  tasks,
  audits,
  onAddWarehouse,
  onAddEmployee,
  onToggleEmployeeStatus,
  onUpdateEmployeeAccess,
  onResendEmployeeInvite,
  onCreateCustomRole,
  onUpdateRolePermission,
  onAdjustInventory,
  onLogout,
}: WarehouseOwnerPortalProps) {
  const [activeNav, setActiveNav] = useState<OwnerNavId>('dashboard');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>(
    currentUser.allWarehouses ? 'ALL' : currentUser.assignedWarehouseId ?? 'ALL'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{ msg: string; tone?: 'success' | 'error' } | null>(null);
  const [showAddWarehouse, setShowAddWarehouse] = useState(false);
  const [signedTenantOverride, setSignedTenantOverride] =
    useState<TenantAccount | null>(null);
  const liveTenant = signedTenantOverride ?? tenant;
  const needsOwnerSignature =
    liveTenant.agreementStatus === 'Sent to Owner' &&
    liveTenant.status !== 'Active';
  const [showAgreementGate, setShowAgreementGate] = useState<boolean>(
    needsOwnerSignature
  );

  const notify = (msg: string, tone: 'success' | 'error' = 'success') => {
    setToast({ msg, tone });
    window.setTimeout(() => setToast(null), tone === 'error' ? 5000 : 3200);
  };

  const { suppliers, addSupplier, toggleSupplierStatus, addSupplierNote } = useSuppliersApi(tenant.id);
  const {
    profile,
    setProfile,
    purchaseRequests,
    setPurchaseRequests,
    purchaseOrders,
    setPurchaseOrders,
    purchaseReturns,
    setPurchaseReturns,
    customers,
    setCustomers,
    salesOrders,
    shipments,
    setShipments,
    attendance,
    setAttendance,
    leaves,
    setLeaves,
    shifts,
    setShifts,
    invoices,
    setInvoices,
    notifications,
    setNotifications,
    expenses,
    setExpenses,
    observations,
    setObservations,
    handleAdvancePo,
    handleCreateOrder,
    handleAdvanceOrder,
    handleAdvanceShipment,
  } = useOwnerErpState({
    tenant,
    warehouses,
    inventory,
    onAdjustInventory,
    notify,
  });

  const scoped = useMemo(
    () =>
      getScopedOwnerData({
        selectedWarehouseId,
        warehouses,
        inventory,
        employees,
        purchaseOrders,
        salesOrders,
        shipments,
        expenses,
        audits,
        tasks,
        invoices,
        sessions: INITIAL_AUDIT_SESSIONS,
        observations,
        correctiveActions: INITIAL_CORRECTIVE_ACTIONS,
      }),
    [
      selectedWarehouseId,
      warehouses,
      inventory,
      employees,
      purchaseOrders,
      salesOrders,
      shipments,
      expenses,
      audits,
      tasks,
      invoices,
      observations,
    ]
  );

  const handleAddWarehouseSubmit = (wh: Omit<TenantWarehouse, 'id' | 'tenantId'>) => {
    onAddWarehouse(wh);
    notify(`Registered warehouse ${wh.name}`);
  };

  const isOwner = currentUser.role === 'Warehouse Owner';
  const isAuditor = currentUser.role === 'Auditor';
  const canEdit = !isAuditor;

  return (
    <>
      <WarehouseOwnerLayout
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        businessName={profile.businessName}
        tenantId={tenant.id}
        warehouses={warehouses}
        selectedWarehouseId={selectedWarehouseId}
        onChangeWarehouse={setSelectedWarehouseId}
        allowAllWarehouses={currentUser.allWarehouses}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        unreadAlerts={notifications.filter((n) => !n.read).length}
        notificationItems={notifications}
        onMarkNotificationRead={(id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))}
        onMarkAllNotificationsRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
        ownerName={currentUser.name}
        ownerRole={currentUser.role}
        onCreateWarehouse={() => setShowAddWarehouse(true)}
        onLogout={onLogout}
      >
        {activeNav === 'dashboard' && (
          <OwnerExecutiveDashboard
            tenant={tenant}
            ownerName={currentUser.name}
            warehouses={scoped.warehouses}
            employees={scoped.employees}
            inventory={scoped.inventory}
            purchaseOrders={scoped.purchaseOrders}
            purchaseRequests={purchaseRequests}
            salesOrders={scoped.salesOrders}
            shipments={scoped.shipments}
            expenses={scoped.expenses}
            audits={scoped.audits}
            pendingFindingsCount={scoped.observations.filter((o) => o.status !== 'Closed').length}
            scopeLabel={scoped.scopeLabel}
            isScoped={scoped.isScoped}
            revenueShareRatio={scoped.revenueShareRatio}
            canManageWarehouses={isOwner}
            onNavigate={setActiveNav}
            onOpenAddWarehouse={() => setShowAddWarehouse(true)}
          />
        )}

        {activeNav === 'warehouses' && (
          <OwnerWarehousesView warehouses={scoped.warehouses} canCreate={isOwner} onOpenAddWarehouse={() => setShowAddWarehouse(true)} />
        )}

        {activeNav === 'employees-roles' && (
          <OwnerEmployeesRolesView
            tenantId={tenant.id}
            employees={scoped.employees}
            roles={roles}
            warehouses={warehouses}
            tasks={scoped.tasks}
            attendance={attendance}
            leaves={leaves}
            shifts={shifts}
            onAddEmployee={async (emp) => {
              const res = await onAddEmployee(emp);
              const sent = res?.emailSent ?? res?.invite?.ok ?? false;
              if (sent) {
                notify(`Invitation email sent to ${emp.email}`);
              } else {
                notify(
                  res?.emailError ||
                    res?.invite?.error ||
                    `Employee saved, but invitation email failed for ${emp.email}.`,
                  'error'
                );
              }
              return res;
            }}
            onToggleEmployeeStatus={onToggleEmployeeStatus}
            onUpdateEmployeeAccess={async (empId, patch) => {
              if (!onUpdateEmployeeAccess) return;
              const res = await onUpdateEmployeeAccess(empId, patch);
              notify('Employee access updated');
              return res;
            }}
            onResendEmployeeInvite={async (empId) => {
              if (!onResendEmployeeInvite) return;
              const res = await onResendEmployeeInvite(empId);
              const sent = res?.emailSent ?? res?.invite?.ok ?? false;
              if (sent) {
                notify('Employee invitation email resent');
              } else {
                notify(
                  res?.emailError ||
                    res?.invite?.error ||
                    'Failed to resend employee invitation email.',
                  'error'
                );
              }
              return res;
            }}
            onCreateCustomRole={async (role) => {
              await onCreateCustomRole(role);
              notify(`Created role ${role.name}`);
            }}
            onUpdateRolePermission={onUpdateRolePermission}
            onCheckInOut={(empId) => { setAttendance((prev) => prev.map((a) => (a.employeeId === empId ? { ...a, checkOut: a.checkOut === '—' ? new Date().toTimeString().slice(0, 5) : a.checkOut } : a))); notify('Attendance updated'); }}
            onDecideLeave={(id, decision) => { setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: decision } : l))); notify(`Leave ${id} ${decision}`); }}
            onCreateShift={(name, timing, supervisor, weekOffDays) => { setShifts((prev) => [...prev, { id: `SHF-${Date.now()}`, name, timing, assignedCount: 0, supervisor, weekOffDays }]); notify(`Created shift ${name}`); }}
          />
        )}

        {activeNav === 'inventory' && (
          <OwnerInventoryOverviewView
            inventory={scoped.inventory}
            globalSearch={searchQuery}
            onRequestAdjustment={(itemId, delta, reason) => { onAdjustInventory(itemId, delta, reason); notify(`Posted ledger adjustment (${delta > 0 ? `+${delta}` : delta})`); }}
          />
        )}

        {activeNav === 'purchases' && (
          <ErpPurchaseView
            suppliers={suppliers}
            warehouses={warehouses}
            inventory={inventory}
            requests={purchaseRequests}
            orders={scoped.purchaseOrders}
            returns={purchaseReturns}
            canApprove={canEdit}
            onCreateRequest={(sku, productName, qty, reason, priority) => { setPurchaseRequests((prev) => [{ id: `PR-${Date.now().toString().slice(-3)}`, sku, productName, qty, reason, priority, requestedBy: currentUser.name, status: 'Pending Approval', date: new Date().toISOString().slice(0, 10) }, ...prev]); notify('Purchase request submitted'); }}
            onDecideRequest={(id, decision) => { setPurchaseRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: decision } : r))); notify(`Request ${id} ${decision}`); }}
            onCreatePo={(supplierId, warehouseId, sku, qty, unitPrice, extras) => {
              const sup = suppliers.find((s) => s.id === supplierId);
              const wh = warehouses.find((w) => w.id === warehouseId);
              const item = inventory.find((i) => i.sku === sku);
              const poNumber = `PO-2026-${902 + purchaseOrders.length}`;
              const taxPct = extras?.taxPct ?? 18;
              setPurchaseOrders((prev) => [{ id: `PO-${Date.now()}`, poNumber, supplierId, supplierName: sup?.companyName ?? 'Supplier', warehouseId, warehouseName: wh?.name ?? 'Warehouse', sku, productName: item?.name ?? sku, qty, unitPrice, taxPct, totalAmount: Math.round(qty * unitPrice * (1 + taxPct / 100)), expectedDelivery: extras?.expectedDelivery ?? '2026-12-24', paymentTerms: extras?.paymentTerms ?? 'Net 30', status: 'Approved' }, ...prev]);
              notify(`Created ${poNumber}`);
            }}
            onAdvancePo={handleAdvancePo}
            onCreateReturn={(poNumber, supplierName, sku, productName, qty, reason) => { setPurchaseReturns((prev) => [{ id: `PRET-${Date.now().toString().slice(-3)}`, poNumber, supplierName, sku, productName, qty, reason, status: 'Requested', date: new Date().toISOString().slice(0, 10) }, ...prev]); notify(`Purchase return created`); }}
          />
        )}

        {activeNav === 'suppliers' && (
          <ErpSuppliersView
            suppliers={suppliers}
            canEdit={canEdit}
            onAddSupplier={(s) => { addSupplier(s); notify(`Registered ${s.companyName}`); }}
            onToggleSupplierStatus={(id, next) => { toggleSupplierStatus(id, next); notify(`Supplier → ${next}`); }}
            onAddNote={(id, note) => { addSupplierNote(id, note); notify('Note saved'); }}
          />
        )}

        {activeNav === 'customers' && (
          <ErpCustomersView
            customers={customers}
            orders={scoped.salesOrders}
            canEdit={canEdit}
            onAddCustomer={(c) => { setCustomers((prev) => [{ ...c, id: `CUST-${Date.now().toString().slice(-3)}`, outstandingBalance: 0 }, ...prev]); notify(`Added customer ${c.businessName}`); }}
            onToggleCustomerStatus={(id) => { setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' } : c))); notify('Customer status updated'); }}
          />
        )}

        {activeNav === 'orders' && (
          <ErpOrdersView orders={scoped.salesOrders} customers={customers} warehouses={warehouses} inventory={inventory} canEdit={canEdit} onCreateOrder={handleCreateOrder} onAdvanceOrder={handleAdvanceOrder} />
        )}

        {activeNav === 'shipments' && (
          <ErpShipmentsView
            shipments={scoped.shipments}
            orders={scoped.salesOrders}
            canEdit={canEdit}
            onCreateShipment={(orderNumber, provider, method, weightKg, shippingCost, extras) => {
              const ord = salesOrders.find((o) => o.orderNumber === orderNumber);
              const shipmentNumber = `SHP-2026-${302 + shipments.length}`;
              setShipments((prev) => [{ id: `SHP-${Date.now()}`, shipmentNumber, trackingCode: extras?.awbRef || `WF-${Date.now().toString().slice(-6)}`, orderNumber, customerName: ord?.customerName ?? 'Customer', warehouseId: ord?.warehouseId ?? '', warehouseName: ord?.warehouseName ?? 'Warehouse', provider, method, shippingCost, weightKg, dimensions: extras?.dimensions || 'Standard Box', status: 'Shipment Created', eta: extras?.eta || '2026-12-22' }, ...prev]);
              notify(`Created shipment ${shipmentNumber}`);
            }}
            onAdvanceShipment={handleAdvanceShipment}
          />
        )}

        {activeNav === 'finance' && (
          <OwnerFinanceOverviewView
            salesOrders={scoped.salesOrders}
            purchaseOrders={scoped.purchaseOrders}
            invoices={scoped.invoices}
            expenses={scoped.expenses}
            onAddExpense={(exp) => { setExpenses((prev) => [{ ...exp, id: `EXP-${Date.now()}`, date: new Date().toISOString().slice(0, 10) }, ...prev]); notify('Business expense recorded'); }}
          />
        )}

        {activeNav === 'invoices' && (
          <ErpBillingView
            tenant={tenant}
            invoices={scoped.invoices}
            canEdit={canEdit}
            onMarkInvoicePaid={(id) => { setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Paid' } : i))); notify('Payment recorded'); }}
          />
        )}

        {activeNav === 'audit-compliance' && (
          <OwnerAuditComplianceView
            sessions={scoped.sessions}
            observations={scoped.observations}
            correctiveActions={scoped.correctiveActions}
            onSubmitResponse={(findingId) => {
              setObservations((prev) => prev.map((o) => (o.id === findingId ? { ...o, status: 'Under Review' } : o)));
              notify(`Submitted management response for ${findingId}`);
            }}
          />
        )}

        {activeNav === 'reports' && (
          <ErpReportsView warehouses={scoped.warehouses} inventory={scoped.inventory} purchases={scoped.purchaseOrders} orders={scoped.salesOrders} shipments={scoped.shipments} />
        )}

        {activeNav === 'notifications' && (
          <ErpNotificationsView
            notifications={notifications}
            canSend={canEdit}
            onSendNotification={(category, targetAudience, title, message) => { setNotifications((prev) => [{ id: `ENOT-${Date.now()}`, category, priority: 'Normal', targetAudience, title, message, read: false, deliveryStatus: 'Delivered', timestamp: 'Just now' }, ...prev]); notify(`Notification sent to ${targetAudience}`); }}
            onMarkRead={(id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))}
            onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
          />
        )}

        {activeNav === 'activity-logs' && <OwnerActivityLogsView audits={scoped.audits} globalSearch={searchQuery} />}

        {activeNav === 'help-support' && (
          <OwnerHelpSupportView ownerName={currentUser.name} onNotify={notify} />
        )}

        {(activeNav === 'settings' || activeNav === 'profile' || activeNav === 'business-profile') && (
          <OwnerSettingsAndProfileView
            mode={activeNav === 'settings' ? 'settings' : 'profile'}
            currentUser={currentUser}
            tenant={tenant}
            profile={profile}
            warehouses={warehouses}
            onSaveProfile={(next) => { setProfile(next); notify('Business profile updated'); }}
            onSaveSettings={notify}
          />
        )}
      </WarehouseOwnerLayout>

      {showAddWarehouse && (
        <RegisterWarehouseModal
          plan={liveTenant.plan}
          currentCount={warehouses.length}
          onClose={() => setShowAddWarehouse(false)}
          onSubmit={handleAddWarehouseSubmit}
        />
      )}

      {showAgreementGate && (
        <AgreementContractModal
          owner={liveTenant}
          viewerRole="owner"
          onClose={() => {
            if (liveTenant.agreementStatus === 'Auto-Approved') {
              setShowAgreementGate(false);
            }
          }}
          onAgreementUpdated={(updated) => {
            setSignedTenantOverride(updated);
            if (updated.agreementStatus === 'Auto-Approved') {
              notify(
                `Agreement signed & auto-approved! ${updated.businessName} workspace is now Active.`
              );
            }
          }}
        />
      )}

      {toast && (
        <div
          role={toast.tone === 'error' ? 'alert' : 'status'}
          className={`fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-white shadow-lg ${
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
    </>
  );
}
