'use client';

import { useState } from 'react';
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
} from '../data/mockErpModulesData';
import { INITIAL_OBSERVATIONS } from '../data/mockAuditorData';
import { calculateOrderTotal } from '../services/erpModulesService';
import type {
  ErpCustomer,
  ErpPurchaseOrder,
  ErpSalesOrder,
  ErpShipment,
} from '../types/erpModules';
import type { OwnerBusinessProfile, OwnerExpenseEntry } from '../types/ownerPortal';
import type { TenantAccount, TenantInventoryItem, TenantWarehouse } from '../types/saas';
import { buildInitialOwnerProfile } from '../components/warehouse-owner/ownerWarehouseScoping';
import { useTenantNamespaceSync } from './useOwnerErpSync';

export function useOwnerErpState(opts: {
  tenant: TenantAccount;
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  onAdjustInventory: (itemId: string, delta: number, reason: string) => void;
  notify: (msg: string, tone?: 'success' | 'error') => void;
}) {
  const { tenant, warehouses, inventory, onAdjustInventory, notify } = opts;

  const [profile, setProfile] = useState<OwnerBusinessProfile>(() =>
    buildInitialOwnerProfile(tenant)
  );
  const [purchaseRequests, setPurchaseRequests] = useState(INITIAL_ERP_PURCHASE_REQUESTS);
  const [purchaseOrders, setPurchaseOrders] = useState(INITIAL_ERP_PURCHASE_ORDERS);
  const [purchaseReturns, setPurchaseReturns] = useState(INITIAL_ERP_PURCHASE_RETURNS);
  const [customers, setCustomers] = useState<ErpCustomer[]>(INITIAL_ERP_CUSTOMERS);
  const [salesOrders, setSalesOrders] = useState<ErpSalesOrder[]>(INITIAL_ERP_SALES_ORDERS);
  const [shipments, setShipments] = useState<ErpShipment[]>(INITIAL_ERP_SHIPMENTS);
  const [attendance, setAttendance] = useState(INITIAL_ERP_ATTENDANCE);
  const [leaves, setLeaves] = useState(INITIAL_ERP_LEAVES);
  const [shifts, setShifts] = useState(INITIAL_ERP_SHIFTS);
  const [invoices, setInvoices] = useState(INITIAL_ERP_INVOICES);
  const [notifications, setNotifications] = useState(INITIAL_ERP_NOTIFICATIONS);
  const [expenses, setExpenses] = useState<OwnerExpenseEntry[]>([]);
  const [observations, setObservations] = useState(INITIAL_OBSERVATIONS);

  const { persistPatch } = useTenantNamespaceSync(tenant.id, 'ownerErp', (saved) => {
    if (saved.profile) setProfile(saved.profile as OwnerBusinessProfile);
    if (Array.isArray(saved.purchaseRequests)) setPurchaseRequests(saved.purchaseRequests as typeof purchaseRequests);
    if (Array.isArray(saved.purchaseOrders)) setPurchaseOrders(saved.purchaseOrders as typeof purchaseOrders);
    if (Array.isArray(saved.purchaseReturns)) setPurchaseReturns(saved.purchaseReturns as typeof purchaseReturns);
    if (Array.isArray(saved.customers)) setCustomers(saved.customers as typeof customers);
    if (Array.isArray(saved.salesOrders)) setSalesOrders(saved.salesOrders as typeof salesOrders);
    if (Array.isArray(saved.shipments)) setShipments(saved.shipments as typeof shipments);
    if (Array.isArray(saved.attendance)) setAttendance(saved.attendance as typeof attendance);
    if (Array.isArray(saved.leaves)) setLeaves(saved.leaves as typeof leaves);
    if (Array.isArray(saved.shifts)) setShifts(saved.shifts as typeof shifts);
    if (Array.isArray(saved.invoices)) setInvoices(saved.invoices as typeof invoices);
    if (Array.isArray(saved.expenses)) setExpenses(saved.expenses as typeof expenses);
    if (Array.isArray(saved.observations)) setObservations(saved.observations as typeof observations);
  });

  const handleAdvancePo = (poId: string, next: ErpPurchaseOrder['status']) => {
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return;
    const grnNumber = next === 'GRN Completed' ? `GRN-${Date.now().toString().slice(-4)}` : po.grnNumber;
    const nextPos = purchaseOrders.map((p) => (p.id === poId ? { ...p, status: next, grnNumber } : p));
    setPurchaseOrders(nextPos);
    if (next === 'GRN Completed') {
      const invItem = inventory.find((i) => i.sku === po.sku && i.warehouseId === po.warehouseId) ?? inventory.find((i) => i.sku === po.sku);
      if (invItem) onAdjustInventory(invItem.id, po.qty, `GRN ${grnNumber} from ${po.poNumber}`);
      const nextInv = [{ id: `FINV-${Date.now()}`, invoiceNumber: `PINV-${Date.now().toString().slice(-4)}`, partyType: 'Supplier' as const, partyName: po.supplierName, refNumber: po.poNumber, amount: po.totalAmount, status: 'Pending' as const, dueDate: '2027-01-20' }, ...invoices];
      setInvoices(nextInv);
      persistPatch({ purchaseOrders: nextPos, invoices: nextInv });
      notify(`GRN ${grnNumber} completed: +${po.qty} units posted to inventory`);
    } else {
      persistPatch({ purchaseOrders: nextPos });
      notify(`${po.poNumber} → ${next}`);
    }
  };

  const handleCreateOrder = (
    customerId: string,
    warehouseId: string,
    sku: string,
    qty: number,
    discountPct: number,
    extras?: { unitPrice: number; taxPct: number; shippingCharges: number; notes?: string }
  ): string | null => {
    const item = inventory.find((i) => i.sku === sku && i.warehouseId === warehouseId) ?? inventory.find((i) => i.sku === sku);
    if (!item) return 'Product not found.';
    const available = Math.max(0, item.onHand - item.reserved);
    if (qty > available) return `Insufficient available stock (${available} available).`;
    const cust = customers.find((c) => c.id === customerId);
    const wh = warehouses.find((w) => w.id === warehouseId);
    const unitPrice = extras?.unitPrice ?? (item.unitPrice || 4500);
    const taxPct = extras?.taxPct ?? 18;
    const totalAmount = calculateOrderTotal(qty, unitPrice, discountPct, taxPct) + (extras?.shippingCharges ?? 0);
    const orderNumber = `SO-2026-${5103 + salesOrders.length}`;
    const nextOrders: ErpSalesOrder[] = [{ id: `SO-${Date.now()}`, orderNumber, customerId, customerName: cust?.businessName ?? 'Customer', warehouseId, warehouseName: wh?.name ?? 'Warehouse', sku, productName: item.name, qty, unitPrice, discountPct, taxPct, totalAmount, reservedQty: qty, status: 'Confirmed', orderDate: new Date().toISOString().slice(0, 10), notes: extras?.notes }, ...salesOrders];
    const nextInv = [{ id: `FINV-${Date.now()}`, invoiceNumber: `SINV-${Date.now().toString().slice(-4)}`, partyType: 'Customer' as const, partyName: cust?.businessName ?? 'Customer', refNumber: orderNumber, amount: totalAmount, status: 'Pending' as const, dueDate: '2027-01-05' }, ...invoices];
    setSalesOrders(nextOrders);
    setInvoices(nextInv);
    persistPatch({ salesOrders: nextOrders, invoices: nextInv });
    notify(`Order ${orderNumber} confirmed & reserved`);
    return null;
  };

  const handleAdvanceOrder = (orderId: string, next: ErpSalesOrder['status']) => {
    const ord = salesOrders.find((o) => o.id === orderId);
    if (!ord) return;
    const nextOrders = salesOrders.map((o) => (o.id === orderId ? { ...o, status: next, reservedQty: next === 'Cancelled' ? 0 : o.reservedQty } : o));
    setSalesOrders(nextOrders);
    persistPatch({ salesOrders: nextOrders });
    if (next === 'Dispatched') {
      const invItem = inventory.find((i) => i.sku === ord.sku && i.warehouseId === ord.warehouseId) ?? inventory.find((i) => i.sku === ord.sku);
      if (invItem) onAdjustInventory(invItem.id, -ord.qty, `Dispatched ${ord.orderNumber}`);
    }
    notify(`${ord.orderNumber} → ${next}`);
  };

  const handleAdvanceShipment = (id: string, next: ErpShipment['status'], podSignedBy?: string) => {
    const nextShips = shipments.map((s) => (s.id === id ? { ...s, status: next, podSignedBy } : s));
    setShipments(nextShips);
    persistPatch({ shipments: nextShips });
    notify(`Shipment updated to ${next}`);
  };

  return {
    profile,
    setProfile: (next: OwnerBusinessProfile) => {
      setProfile(next);
      persistPatch({ profile: next });
    },
    purchaseRequests,
    setPurchaseRequests: (updater: (prev: typeof purchaseRequests) => typeof purchaseRequests) => {
      const next = updater(purchaseRequests);
      setPurchaseRequests(next);
      persistPatch({ purchaseRequests: next });
    },
    purchaseOrders,
    setPurchaseOrders: (updater: (prev: typeof purchaseOrders) => typeof purchaseOrders) => {
      const next = updater(purchaseOrders);
      setPurchaseOrders(next);
      persistPatch({ purchaseOrders: next });
    },
    purchaseReturns,
    setPurchaseReturns: (updater: (prev: typeof purchaseReturns) => typeof purchaseReturns) => {
      const next = updater(purchaseReturns);
      setPurchaseReturns(next);
      persistPatch({ purchaseReturns: next });
    },
    customers,
    setCustomers: (updater: (prev: ErpCustomer[]) => ErpCustomer[]) => {
      const next = updater(customers);
      setCustomers(next);
      persistPatch({ customers: next });
    },
    salesOrders,
    shipments,
    setShipments: (updater: (prev: ErpShipment[]) => ErpShipment[]) => {
      const next = updater(shipments);
      setShipments(next);
      persistPatch({ shipments: next });
    },
    attendance,
    setAttendance: (updater: (prev: typeof attendance) => typeof attendance) => {
      const next = updater(attendance);
      setAttendance(next);
      persistPatch({ attendance: next });
    },
    leaves,
    setLeaves: (updater: (prev: typeof leaves) => typeof leaves) => {
      const next = updater(leaves);
      setLeaves(next);
      persistPatch({ leaves: next });
    },
    shifts,
    setShifts: (updater: (prev: typeof shifts) => typeof shifts) => {
      const next = updater(shifts);
      setShifts(next);
      persistPatch({ shifts: next });
    },
    invoices,
    setInvoices: (updater: (prev: typeof invoices) => typeof invoices) => {
      const next = updater(invoices);
      setInvoices(next);
      persistPatch({ invoices: next });
    },
    notifications,
    setNotifications,
    expenses,
    setExpenses: (updater: (prev: OwnerExpenseEntry[]) => OwnerExpenseEntry[]) => {
      const next = updater(expenses);
      setExpenses(next);
      persistPatch({ expenses: next });
    },
    observations,
    setObservations: (updater: (prev: typeof observations) => typeof observations) => {
      const next = updater(observations);
      setObservations(next);
      persistPatch({ observations: next });
    },
    handleAdvancePo,
    handleCreateOrder,
    handleAdvanceOrder,
    handleAdvanceShipment,
  };
}
