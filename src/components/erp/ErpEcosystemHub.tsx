'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CreditCard,
  Headphones,
  PackageCheck,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import type { DemoSessionUser } from '../../types/auth';
import type {
  TenantAccount,
  TenantEmployee,
  TenantInventoryItem,
  TenantTask,
  TenantWarehouse,
} from '../../types/saas';
import type { ErpHubTabId, ErpPurchaseOrder, ErpSalesOrder, ErpShipment } from '../../types/erpModules';
import {
  INITIAL_ERP_ATTENDANCE,
  INITIAL_ERP_CUSTOMERS,
  INITIAL_ERP_INVOICES,
  INITIAL_ERP_LEAVES,
  INITIAL_ERP_NOTIFICATIONS,
  INITIAL_ERP_PURCHASE_ORDERS,
  INITIAL_ERP_PURCHASE_REQUESTS,
  INITIAL_ERP_PURCHASE_RETURNS,
  INITIAL_ERP_SALES_ORDERS,
  INITIAL_ERP_SHIFTS,
  INITIAL_ERP_SHIPMENTS,
  INITIAL_ERP_SUPPLIERS,
  INITIAL_ERP_TICKETS,
} from '../../data/mockErpModulesData';
import { calculateOrderTotal } from '../../services/erpModulesService';
import { ErpPurchaseView, ErpSuppliersView } from './ErpSuppliersAndPurchaseView';
import { ErpCustomersView, ErpOrdersView } from './ErpCustomersAndOrdersView';
import { ErpShipmentsView, ErpWorkforceView } from './ErpShipmentsAndWorkforceView';
import {
  ErpBillingView,
  ErpNotificationsView,
  ErpReportsView,
  ErpSupportView,
} from './ErpNotifyReportsBillingSupportView';

const HUB_TABS: Array<{ id: ErpHubTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'suppliers', label: 'Suppliers', icon: Building2 },
  { id: 'purchases', label: 'Purchases', icon: PackageCheck },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'orders', label: 'Sales Orders', icon: ShoppingCart },
  { id: 'shipments', label: 'Shipments', icon: Truck },
  { id: 'workforce', label: 'Workforce', icon: Wallet },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'support', label: 'Support', icon: Headphones },
];

export function ErpEcosystemHub({
  currentUser,
  tenant,
  warehouses,
  employees,
  inventory,
  tasks,
  onAdjustInventory,
}: {
  currentUser: DemoSessionUser;
  tenant: TenantAccount;
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  inventory: TenantInventoryItem[];
  tasks: TenantTask[];
  onAdjustInventory: (itemId: string, delta: number, reason: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<ErpHubTabId>('purchases');
  const [toast, setToast] = useState<string | null>(null);

  const [suppliers, setSuppliers] = useState(INITIAL_ERP_SUPPLIERS);
  const [purchaseRequests, setPurchaseRequests] = useState(INITIAL_ERP_PURCHASE_REQUESTS);
  const [purchaseOrders, setPurchaseOrders] = useState(INITIAL_ERP_PURCHASE_ORDERS);
  const [purchaseReturns, setPurchaseReturns] = useState(INITIAL_ERP_PURCHASE_RETURNS);
  const [customers, setCustomers] = useState(INITIAL_ERP_CUSTOMERS);
  const [salesOrders, setSalesOrders] = useState(INITIAL_ERP_SALES_ORDERS);
  const [shipments, setShipments] = useState(INITIAL_ERP_SHIPMENTS);
  const [attendance, setAttendance] = useState(INITIAL_ERP_ATTENDANCE);
  const [leaves, setLeaves] = useState(INITIAL_ERP_LEAVES);
  const [shifts, setShifts] = useState(INITIAL_ERP_SHIFTS);
  const [invoices, setInvoices] = useState(INITIAL_ERP_INVOICES);
  const [tickets, setTickets] = useState(INITIAL_ERP_TICKETS);
  const [notifications, setNotifications] = useState(INITIAL_ERP_NOTIFICATIONS);

  const isAuditor = currentUser.role === 'Auditor';
  const canEdit = !isAuditor;

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleAdvancePo = (poId: string, next: ErpPurchaseOrder['status']) => {
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return;
    const grnNumber = next === 'GRN Completed' ? `GRN-${Date.now().toString().slice(-4)}` : po.grnNumber;
    setPurchaseOrders((prev) => prev.map((p) => (p.id === poId ? { ...p, status: next, grnNumber } : p)));
    if (next === 'GRN Completed') {
      const invItem = inventory.find((i) => i.sku === po.sku && i.warehouseId === po.warehouseId) ?? inventory.find((i) => i.sku === po.sku);
      if (invItem) onAdjustInventory(invItem.id, po.qty, `GRN ${grnNumber} from ${po.poNumber}`);
      setInvoices((prev) => [{ id: `FINV-${Date.now()}`, invoiceNumber: `PINV-${Date.now().toString().slice(-4)}`, partyType: 'Supplier', partyName: po.supplierName, refNumber: po.poNumber, amount: po.totalAmount, status: 'Pending', dueDate: '2027-01-20' }, ...prev]);
      notify(`GRN ${grnNumber} completed: +${po.qty} units added to inventory & payable logged`);
    } else {
      notify(`${po.poNumber} → ${next}`);
    }
  };

  const handleCreateOrder = (customerId: string, warehouseId: string, sku: string, qty: number, discountPct: number): string | null => {
    const item = inventory.find((i) => i.sku === sku && i.warehouseId === warehouseId) ?? inventory.find((i) => i.sku === sku);
    if (!item) return 'Product not found in selected warehouse.';
    const available = Math.max(0, item.onHand - item.reserved);
    if (qty > available) return `Insufficient available stock (${available} available).`;
    const cust = customers.find((c) => c.id === customerId);
    const wh = warehouses.find((w) => w.id === warehouseId);
    const totalAmount = calculateOrderTotal(qty, item.unitPrice || 4500, discountPct, 18);
    const orderNumber = `SO-2026-${5103 + salesOrders.length}`;
    setSalesOrders((prev) => [{ id: `SO-${Date.now()}`, orderNumber, customerId, customerName: cust?.businessName ?? 'Customer', warehouseId, warehouseName: wh?.name ?? 'Warehouse', sku, productName: item.name, qty, unitPrice: item.unitPrice || 4500, discountPct, taxPct: 18, totalAmount, reservedQty: qty, status: 'Confirmed', orderDate: new Date().toISOString().slice(0, 10) }, ...prev]);
    setInvoices((prev) => [{ id: `FINV-${Date.now()}`, invoiceNumber: `SINV-${Date.now().toString().slice(-4)}`, partyType: 'Customer', partyName: cust?.businessName ?? 'Customer', refNumber: orderNumber, amount: totalAmount, status: 'Pending', dueDate: '2027-01-05' }, ...prev]);
    notify(`Order ${orderNumber} confirmed (${qty} units reserved) & invoice generated`);
    return null;
  };

  const handleAdvanceOrder = (orderId: string, next: ErpSalesOrder['status']) => {
    const ord = salesOrders.find((o) => o.id === orderId);
    if (!ord) return;
    setSalesOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: next, reservedQty: next === 'Cancelled' ? 0 : o.reservedQty } : o)));
    if (next === 'Dispatched') {
      const invItem = inventory.find((i) => i.sku === ord.sku && i.warehouseId === ord.warehouseId) ?? inventory.find((i) => i.sku === ord.sku);
      if (invItem) onAdjustInventory(invItem.id, -ord.qty, `Dispatched ${ord.orderNumber}`);
    }
    notify(`${ord.orderNumber} → ${next}`);
  };

  const handleAdvanceShipment = (id: string, next: ErpShipment['status'], podSignedBy?: string) => {
    setShipments((prev) => prev.map((s) => (s.id === id ? { ...s, status: next, podSignedBy } : s)));
    const shp = shipments.find((s) => s.id === id);
    if (shp && next === 'Delivered') {
      setSalesOrders((prev) => prev.map((o) => (o.orderNumber === shp.orderNumber ? { ...o, status: 'Delivered' } : o)));
    }
    notify(`Shipment ${shp?.shipmentNumber ?? id} → ${next}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#EDE3D4] bg-white p-2 shadow-xs">
        {HUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                active ? 'bg-[#C99A45] text-white' : 'text-[#887A68] hover:bg-[#FBF6ED] hover:text-[#493722]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {toast && (
        <div className="rounded-xl border border-[#E5C98E] bg-[#FAF3E6] px-4 py-2.5 text-xs font-semibold text-[#493722] shadow-xs">
          {toast}
        </div>
      )}

      {activeTab === 'suppliers' && (
        <ErpSuppliersView
          suppliers={suppliers}
          canEdit={canEdit}
          onAddSupplier={(s) => { setSuppliers((prev) => [{ ...s, id: `SUP-${Date.now()}`, onTimeRate: 95, qualityRating: 4.5, outstandingPayable: 0, notes: [] }, ...prev]); notify(`Registered supplier ${s.companyName}`); }}
          onToggleSupplierStatus={(id, next) => { setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, status: next } : s))); notify(`Supplier status → ${next}`); }}
          onAddNote={(id, note) => { setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, notes: [...s.notes, note] } : s))); notify('Supplier note saved'); }}
        />
      )}

      {activeTab === 'purchases' && (
        <ErpPurchaseView
          suppliers={suppliers}
          warehouses={warehouses}
          inventory={inventory}
          requests={purchaseRequests}
          orders={purchaseOrders}
          returns={purchaseReturns}
          canApprove={canEdit}
          onCreateRequest={(sku, productName, qty, reason, priority) => { setPurchaseRequests((prev) => [{ id: `PR-${Date.now().toString().slice(-3)}`, sku, productName, qty, reason, priority, requestedBy: currentUser.name, status: 'Pending Approval', date: new Date().toISOString().slice(0, 10) }, ...prev]); notify('Purchase request submitted'); }}
          onDecideRequest={(id, decision) => { setPurchaseRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: decision } : r))); notify(`Request ${id} ${decision}`); }}
          onCreatePo={(supplierId, warehouseId, sku, qty, unitPrice) => {
            const sup = suppliers.find((s) => s.id === supplierId);
            const wh = warehouses.find((w) => w.id === warehouseId);
            const item = inventory.find((i) => i.sku === sku);
            const poNumber = `PO-2026-${902 + purchaseOrders.length}`;
            setPurchaseOrders((prev) => [{ id: `PO-${Date.now()}`, poNumber, supplierId, supplierName: sup?.companyName ?? 'Supplier', warehouseId, warehouseName: wh?.name ?? 'Warehouse', sku, productName: item?.name ?? sku, qty, unitPrice, taxPct: 18, totalAmount: Math.round(qty * unitPrice * 1.18), expectedDelivery: '2026-12-24', paymentTerms: 'Net 30', status: 'Approved' }, ...prev]);
            notify(`Created ${poNumber}`);
          }}
          onAdvancePo={handleAdvancePo}
          onCreateReturn={(poNumber, supplierName, sku, productName, qty, reason) => { setPurchaseReturns((prev) => [{ id: `PRET-${Date.now().toString().slice(-3)}`, poNumber, supplierName, sku, productName, qty, reason, status: 'Requested', date: new Date().toISOString().slice(0, 10) }, ...prev]); notify(`Purchase return created for ${poNumber}`); }}
        />
      )}

      {activeTab === 'customers' && (
        <ErpCustomersView
          customers={customers}
          orders={salesOrders}
          canEdit={canEdit}
          onAddCustomer={(c) => { setCustomers((prev) => [{ ...c, id: `CUST-${Date.now().toString().slice(-3)}`, outstandingBalance: 0 }, ...prev]); notify(`Registered customer ${c.businessName}`); }}
          onToggleCustomerStatus={(id) => { setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' } : c))); notify('Customer status updated'); }}
        />
      )}

      {activeTab === 'orders' && (
        <ErpOrdersView orders={salesOrders} customers={customers} warehouses={warehouses} inventory={inventory} canEdit={canEdit} onCreateOrder={handleCreateOrder} onAdvanceOrder={handleAdvanceOrder} />
      )}

      {activeTab === 'shipments' && (
        <ErpShipmentsView
          shipments={shipments}
          orders={salesOrders}
          canEdit={canEdit}
          onCreateShipment={(orderNumber, provider, method, weightKg, shippingCost) => {
            const ord = salesOrders.find((o) => o.orderNumber === orderNumber);
            const shipmentNumber = `SHP-2026-${302 + shipments.length}`;
            setShipments((prev) => [{ id: `SHP-${Date.now()}`, shipmentNumber, trackingCode: `WF-${Date.now().toString().slice(-6)}`, orderNumber, customerName: ord?.customerName ?? 'Customer', warehouseId: ord?.warehouseId ?? '', warehouseName: ord?.warehouseName ?? 'Warehouse', provider, method, shippingCost, weightKg, dimensions: '40x30x25 cm', status: 'Shipment Created', eta: '2026-12-22' }, ...prev]);
            notify(`Created shipment ${shipmentNumber}`);
          }}
          onAdvanceShipment={handleAdvanceShipment}
        />
      )}

      {activeTab === 'workforce' && (
        <ErpWorkforceView
          employees={employees}
          tasks={tasks}
          attendance={attendance}
          leaves={leaves}
          shifts={shifts}
          canManage={canEdit}
          onCheckInOut={(empId) => { setAttendance((prev) => prev.map((a) => (a.employeeId === empId ? { ...a, checkOut: a.checkOut === '—' ? new Date().toTimeString().slice(0, 5) : a.checkOut } : a))); notify('Attendance timestamp updated'); }}
          onDecideLeave={(id, decision) => { setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: decision } : l))); notify(`Leave ${id} ${decision}`); }}
          onCreateShift={(name, timing, supervisor) => { setShifts((prev) => [...prev, { id: `SHF-${Date.now()}`, name, timing, assignedCount: 0, supervisor }]); notify(`Created ${name}`); }}
        />
      )}

      {activeTab === 'notifications' && (
        <ErpNotificationsView
          notifications={notifications}
          canSend={canEdit}
          onSendNotification={(category, targetAudience, title, message) => { setNotifications((prev) => [{ id: `ENOT-${Date.now()}`, category, priority: 'Normal', targetAudience, title, message, read: false, deliveryStatus: 'Delivered', timestamp: 'Just now' }, ...prev]); notify(`Notification sent to ${targetAudience}`); }}
          onMarkRead={(id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))}
          onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
        />
      )}

      {activeTab === 'reports' && (
        <ErpReportsView warehouses={warehouses} inventory={inventory} purchases={purchaseOrders} orders={salesOrders} shipments={shipments} />
      )}

      {activeTab === 'billing' && (
        <ErpBillingView tenant={tenant} invoices={invoices} canEdit={canEdit} onMarkInvoicePaid={(id) => { setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Paid' } : i))); notify('Operational payment recorded'); }} />
      )}

      {activeTab === 'support' && (
        <ErpSupportView
          tickets={tickets}
          onCreateTicket={(category, priority, subject, description) => { setTickets((prev) => [{ id: `SUP-${202 + tickets.length}`, category, priority, subject, description, assignedTo: 'Operations Desk', status: 'Open', createdAt: new Date().toISOString().slice(0, 10), notes: [] }, ...prev]); notify('Support ticket created'); }}
          onAddNote={(ticketId, internal, text) => { setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, notes: [...t.notes, { author: currentUser.name, internal, text, time: 'Just now' }] } : t))); notify('Ticket updated'); }}
          onUpdateStatus={(ticketId, status) => { setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t))); notify(`Ticket ${ticketId} → ${status}`); }}
        />
      )}
    </div>
  );
}
