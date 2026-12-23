'use client';

import React, { useMemo, useState } from 'react';
import { Download, Eye, Plus, ShoppingCart, X, XCircle } from 'lucide-react';
import type { TenantInventoryItem, TenantWarehouse } from '../../types/saas';
import type { ErpCustomer, ErpSalesOrder } from '../../types/erpModules';
import { exportErpCsv } from '../../services/erpModulesService';
import { AddCustomerModal } from './AddCustomerModal';

export function ErpCustomersView({
  customers,
  orders,
  canEdit,
  onAddCustomer,
  onToggleCustomerStatus,
}: {
  customers: ErpCustomer[];
  orders: ErpSalesOrder[];
  canEdit: boolean;
  onAddCustomer: (c: Omit<ErpCustomer, 'id' | 'outstandingBalance'>) => void;
  onToggleCustomerStatus: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedCust, setSelectedCust] = useState<ErpCustomer | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => !q || c.businessName.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  }, [customers, search]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Total Customers</p><p className="mt-1 text-lg font-bold text-[#2B1E12]">{customers.length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Active Customers</p><p className="mt-1 text-lg font-bold text-emerald-700">{customers.filter((c) => c.status === 'Active').length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Total Customer Orders</p><p className="mt-1 text-lg font-bold text-[#2B1E12]">{orders.length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Receivables</p><p className="mt-1 text-lg font-bold text-[#2B1E12]">₹{customers.reduce((s, c) => s + c.outstandingBalance, 0).toLocaleString('en-IN')}</p></div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EFE3CF] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer name, business, or email..." className="flex-1 min-w-[200px] rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] px-3 py-1.5 text-xs text-[#2B1E12]" />
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:brightness-105 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Customer
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase text-[#7A634A]">
            <tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Shipping Address</th><th className="px-4 py-3 text-right">Orders</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#F3EDE2]">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#FBF6EC]/60">
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#2B1E12]">{c.businessName}</p>
                  <p className="text-[11px] text-[#7A634A]">{c.name} · {c.email}</p>
                  {(c.gstNumber || c.paymentTerms) && (
                    <p className="text-[10px] text-[#9A8A76]">
                      {[c.gstNumber ? `GST: ${c.gstNumber}` : null, c.paymentTerms].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">{c.category}</td>
                <td className="px-4 py-3 text-[#7A634A]">
                  <p>{c.shippingAddress}</p>
                  {(c.city || c.state) && <p className="text-[10px] text-[#9A8A76]">{[c.city, c.state].filter(Boolean).join(', ')}</p>}
                </td>
                <td className="px-4 py-3 text-right font-semibold">{orders.filter((o) => o.customerId === c.id).length}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.status === 'Active' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-amber-50 text-amber-800'}`}>{c.status}</span></td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1">
                    <button type="button" onClick={() => setSelectedCust(c)} className="rounded-lg border border-[#E5D4B8] p-1.5 text-[#2B1E12] cursor-pointer"><Eye className="h-3.5 w-3.5" /></button>
                    {canEdit && <button type="button" onClick={() => onToggleCustomerStatus(c.id)} className="rounded-lg border border-[#E5D4B8] px-2 py-1 text-[11px] text-[#7A634A] cursor-pointer">{c.status === 'Active' ? 'Deactivate' : 'Activate'}</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AddCustomerModal open={showAdd} onClose={() => setShowAdd(false)} onSubmit={onAddCustomer} />

      {selectedCust && (
        <div className="rounded-2xl border border-[#DFB96E] bg-white p-4 shadow-sm text-xs space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#2B1E12]">{selectedCust.businessName} — Order History</h3>
            <button type="button" onClick={() => setSelectedCust(null)} className="cursor-pointer"><X className="h-4 w-4 text-[#7A634A]" /></button>
          </div>
          {orders.filter((o) => o.customerId === selectedCust.id).map((o) => (
            <div key={o.id} className="flex justify-between rounded-xl bg-[#FBF6EC] px-3 py-2">
              <span><strong>{o.orderNumber}</strong> · {o.productName} × {o.qty}</span>
              <span className="font-semibold">₹{o.totalAmount.toLocaleString('en-IN')} ({o.status})</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import {
  CreateSalesOrderModal,
  type CreateSalesOrderExtras,
} from './CreateSalesOrderModal';

export function ErpOrdersView({
  orders,
  customers,
  warehouses,
  inventory,
  canEdit,
  onCreateOrder,
  onAdvanceOrder,
}: {
  orders: ErpSalesOrder[];
  customers: ErpCustomer[];
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  canEdit: boolean;
  onCreateOrder: (
    customerId: string,
    warehouseId: string,
    sku: string,
    qty: number,
    discountPct: number,
    extras?: CreateSalesOrderExtras
  ) => string | null;
  onAdvanceOrder: (orderId: string, next: ErpSalesOrder['status']) => void;
}) {
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = orders.filter((o) => statusFilter === 'All' || o.status === statusFilter);

  const nextAction = (status: ErpSalesOrder['status']): { label: string; next: ErpSalesOrder['status'] } | null => {
    if (status === 'New' || status === 'Pending') return { label: 'Confirm & Reserve', next: 'Confirmed' };
    if (status === 'Confirmed') return { label: 'Start Picking', next: 'Picking' };
    if (status === 'Picking') return { label: 'Move to Packing', next: 'Packing' };
    if (status === 'Packing') return { label: 'Dispatch Order', next: 'Dispatched' };
    if (status === 'Dispatched') return { label: 'Mark Delivered', next: 'Delivered' };
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Total Orders</p><p className="mt-1 text-lg font-bold text-[#2B1E12]">{orders.length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Confirmed</p><p className="mt-1 text-lg font-bold text-[#C89238]">{orders.filter((o) => o.status === 'Confirmed').length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Picking / Packing</p><p className="mt-1 text-lg font-bold text-[#8046B8]">{orders.filter((o) => o.status === 'Picking' || o.status === 'Packing').length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Dispatched / Delivered</p><p className="mt-1 text-lg font-bold text-emerald-700">{orders.filter((o) => o.status === 'Dispatched' || o.status === 'Delivered').length}</p></div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5"><p className="text-[11px] text-[#7A634A]">Order Revenue</p><p className="mt-1 text-lg font-bold text-[#2B1E12]">₹{orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0).toLocaleString('en-IN')}</p></div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#E5D4B8] bg-white px-3 py-2 text-xs text-[#2B1E12]">
          <option value="All">All Order Statuses</option>
          <option value="New">New</option><option value="Confirmed">Confirmed</option><option value="Picking">Picking</option><option value="Packing">Packing</option><option value="Dispatched">Dispatched</option><option value="Delivered">Delivered</option><option value="Cancelled">Cancelled</option>
        </select>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => exportErpCsv('sales-orders.csv', ['Order#', 'Customer', 'Warehouse', 'SKU', 'Qty', 'Total', 'Status'], filtered.map((o) => [o.orderNumber, o.customerName, o.warehouseName, o.sku, o.qty, o.totalAmount, o.status]))} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5D4B8] bg-white px-3 py-2 text-xs font-semibold text-[#2B1E12] cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Export Orders
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={() => setShowOrderModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105 cursor-pointer"
            >
              <ShoppingCart className="h-3.5 w-3.5" /> Create Order
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase text-[#7A634A]">
            <tr><th className="px-4 py-3">Order #</th><th className="px-4 py-3">Customer &amp; Warehouse</th><th className="px-4 py-3">Product</th><th className="px-4 py-3 text-right">Reserved</th><th className="px-4 py-3 text-right">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Workflow</th></tr>
          </thead>
          <tbody className="divide-y divide-[#F3EDE2]">
            {filtered.map((o) => {
              const step = nextAction(o.status);
              return (
                <tr key={o.id} className="hover:bg-[#FBF6EC]/60">
                  <td className="px-4 py-3 font-mono font-bold text-[#2B1E12]">{o.orderNumber}</td>
                  <td className="px-4 py-3"><p className="font-semibold">{o.customerName}</p><p className="text-[11px] text-[#7A634A]">{o.warehouseName} · {o.orderDate}</p></td>
                  <td className="px-4 py-3">{o.productName} × {o.qty}</td>
                  <td className="px-4 py-3 text-right font-semibold">{o.reservedQty}</td>
                  <td className="px-4 py-3 text-right font-semibold">₹{o.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#FBF2DF] px-2.5 py-0.5 text-[10px] font-semibold text-[#8A611E]">{o.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      {canEdit && step && <button type="button" onClick={() => onAdvanceOrder(o.id, step.next)} className="rounded-lg bg-[#C89238] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer">{step.label}</button>}
                      {canEdit && (o.status === 'New' || o.status === 'Confirmed') && <button type="button" onClick={() => onAdvanceOrder(o.id, 'Cancelled')} className="rounded-lg bg-rose-600 p-1 text-white cursor-pointer" title="Cancel & Release"><XCircle className="h-3.5 w-3.5" /></button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <CreateSalesOrderModal
        open={showOrderModal}
        customers={customers}
        warehouses={warehouses}
        inventory={inventory}
        onClose={() => setShowOrderModal(false)}
        onSubmit={(cId, wId, sSku, sQty, sDisc, extras) =>
          onCreateOrder(cId, wId, sSku, sQty, sDisc, extras)
        }
      />
    </div>
  );
}
