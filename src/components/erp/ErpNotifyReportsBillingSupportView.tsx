'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Boxes,
  CheckCheck,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  Headphones,
  PackageCheck,
  Printer,
  Truck,
  Users,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TenantAccount, TenantInventoryItem, TenantWarehouse } from '../../types/saas';
import type {
  ErpBillingInvoice,
  ErpNotificationItem,
  ErpPurchaseOrder,
  ErpSalesOrder,
  ErpShipment,
  ErpSupportTicket,
} from '../../types/erpModules';
import { exportErpCsv } from '../../services/erpModulesService';

function getNotificationIcon(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes('low-stock') || cat.includes('low stock')) {
    return { Icon: AlertTriangle, cls: 'bg-amber-50 text-amber-600 ring-amber-200/70' };
  }
  if (cat.includes('inventory')) {
    return { Icon: Boxes, cls: 'bg-[#FBF3E0] text-[#B88022] ring-[#EAD8B5]' };
  }
  if (cat.includes('purchase')) {
    return { Icon: PackageCheck, cls: 'bg-sky-50 text-sky-600 ring-sky-200/70' };
  }
  if (cat.includes('order')) {
    return { Icon: ClipboardList, cls: 'bg-violet-50 text-violet-600 ring-violet-200/70' };
  }
  if (cat.includes('shipment')) {
    return { Icon: Truck, cls: 'bg-emerald-50 text-emerald-600 ring-emerald-200/70' };
  }
  if (cat.includes('payment')) {
    return { Icon: CreditCard, cls: 'bg-rose-50 text-rose-600 ring-rose-200/70' };
  }
  if (cat.includes('task') || cat.includes('employee')) {
    return { Icon: Users, cls: 'bg-indigo-50 text-indigo-600 ring-indigo-200/70' };
  }
  return { Icon: Bell, cls: 'bg-[#FBF6ED] text-[#C99A45] ring-[#EDE3D4]' };
}

export function ErpNotificationsView({
  notifications,
  onMarkRead,
  onMarkAllRead,
}: {
  notifications: ErpNotificationItem[];
  canSend?: boolean;
  onSendNotification?: (category: string, targetAudience: string, title: string, message: string) => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBF3E0] text-[#C99A45] ring-1 ring-[#EAD8B5]">
            <Bell className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#493722]">
              Centralized Notification Center
              {unreadCount > 0 && (
                <span className="ml-2 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {unreadCount} new
                </span>
              )}
            </h2>
            <p className="text-xs text-[#887A68]">
              In-app alerts across inventory, purchases, orders, shipments, and tasks.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3.5 py-2 text-xs font-semibold text-[#493722] shadow-2xs transition hover:bg-[#FBF6ED]"
        >
          <CheckCheck className="h-3.5 w-3.5 text-[#C99A45]" /> Mark All Read
        </button>
      </div>

      <div className="space-y-2.5">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#EDE3D4] bg-white px-6 py-10 text-center text-xs text-[#887A68]">
            <Bell className="mb-2 h-6 w-6 text-[#C99A45]/70" />
            <p className="font-semibold text-[#493722]">You&apos;re all caught up</p>
            <p className="mt-0.5">No alerts or operational notifications right now.</p>
          </div>
        ) : (
          notifications.map((n) => {
            const { Icon, cls } = getNotificationIcon(n.category);
            return (
              <div
                key={n.id}
                className={`flex flex-wrap items-start justify-between gap-3 rounded-2xl border p-4 text-xs transition ${
                  n.read
                    ? 'border-[#EDE3D4] bg-white'
                    : 'border-[#E5C98E] bg-[#FAF3E6] shadow-2xs'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${cls}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {!n.read && (
                        <span className="h-2 w-2 rounded-full bg-[#C99A45]" />
                      )}
                      <p className="font-bold text-[#493722]">{n.title}</p>
                      <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#6B4B13]">
                        {n.category}
                      </span>
                      <span className="rounded-full border border-[#EDE3D4] bg-white px-2 py-0.5 text-[10px] font-medium text-[#7A634A]">
                        {n.targetAudience}
                      </span>
                    </div>
                    <p className="text-[#6B5D4D]">{n.message}</p>
                    <p className="text-[11px] text-[#9A8A76]">
                      {n.deliveryStatus} · {n.timestamp}
                    </p>
                  </div>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(n.id)}
                    className="shrink-0 cursor-pointer rounded-lg bg-[#C99A45] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#B48534]"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function ErpReportsView({
  warehouses,
  inventory,
  purchases,
  orders,
  shipments,
}: {
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  purchases: ErpPurchaseOrder[];
  orders: ErpSalesOrder[];
  shipments: ErpShipment[];
}) {
  const [category, setCategory] = useState<'Inventory' | 'Purchase' | 'Order' | 'Shipment' | 'Financial'>('Inventory');
  const invValue = inventory.reduce((s, i) => s + i.onHand * i.unitPrice, 0);
  const purchaseSpend = purchases.reduce((s, p) => s + p.totalAmount, 0);
  const orderRev = orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);

  const chartData = [
    { name: 'Inventory Value', amount: Math.round(invValue / 1000) },
    { name: 'Purchases', amount: Math.round(purchaseSpend / 1000) },
    { name: 'Order Revenue', amount: Math.round(orderRev / 1000) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><h2 className="text-base font-bold text-[#493722]">Cross-Module Reports &amp; Analytics</h2><p className="text-xs text-[#887A68]">Unified operational &amp; financial reporting across {warehouses.length} warehouses.</p></div>
        <div className="flex gap-2">
          <button type="button" onClick={() => exportErpCsv(`wareflow-${category.toLowerCase()}-report.csv`, ['Metric', 'Value'], [['Warehouses', warehouses.length], ['Inventory Value', invValue], ['Purchase Spend', purchaseSpend], ['Order Revenue', orderRev], ['Shipments', shipments.length]])} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-3.5 py-2 text-xs font-semibold text-white"><FileSpreadsheet className="h-3.5 w-3.5" /> Export Excel / CSV</button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3.5 py-2 text-xs font-semibold text-[#493722]"><Printer className="h-3.5 w-3.5" /> Export PDF</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(['Inventory', 'Purchase', 'Order', 'Shipment', 'Financial'] as const).map((c) => (
          <button key={c} type="button" onClick={() => setCategory(c)} className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${category === c ? 'bg-[#C99A45] text-white' : 'bg-white border border-[#EDE3D4] text-[#887A68]'}`}>{c} Reports</button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Inventory Value</p><p className="mt-1 text-lg font-bold text-[#493722]">₹{invValue.toLocaleString('en-IN')}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Purchase Spend</p><p className="mt-1 text-lg font-bold text-[#493722]">₹{purchaseSpend.toLocaleString('en-IN')}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Order Revenue</p><p className="mt-1 text-lg font-bold text-[#829779]">₹{orderRev.toLocaleString('en-IN')}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Shipments</p><p className="mt-1 text-lg font-bold text-[#493722]">{shipments.length}</p></div>
      </div>

      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5439]">{category} Value Overview</p>
            <p className="text-[11px] text-[#887A68]">Proportional breakdown across inventory stock, inbound procurement, and sales revenue</p>
          </div>
          <span className="rounded-full border border-[#EDE3D4] bg-[#FBF6ED] px-2.5 py-0.5 text-[11px] font-bold text-[#7A5618]">
            {warehouses.length} {warehouses.length === 1 ? 'Warehouse' : 'Warehouses'}
          </span>
        </div>
        <div className="space-y-3.5">
          {[
            { label: 'Inventory Value', value: invValue, color: '#C99A45', bg: 'bg-[#FBF3E0]', text: 'text-[#8A611E]' },
            { label: 'Purchase Spend', value: purchaseSpend, color: '#2E86AB', bg: 'bg-sky-50', text: 'text-sky-700' },
            { label: 'Order Revenue', value: orderRev, color: '#169868', bg: 'bg-emerald-50', text: 'text-emerald-700' },
          ].map((row) => {
            const totalAll = Math.max(1, invValue + purchaseSpend + orderRev);
            const pct = Math.round((row.value / totalAll) * 100);
            const visualWidth = row.value > 0 ? Math.max(4, pct) : 0;
            return (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#493722]">{row.label}</span>
                  <span className="flex items-center gap-2 tabular-nums">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${row.bg} ${row.text}`}>{pct}%</span>
                    <strong className="text-[#2B1E12]">₹{row.value.toLocaleString('en-IN')}</strong>
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#F3EAE0]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${visualWidth}%`, backgroundColor: row.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ErpBillingView({
  tenant,
  invoices,
  canEdit,
  onMarkInvoicePaid,
}: {
  tenant: TenantAccount;
  invoices: ErpBillingInvoice[];
  canEdit: boolean;
  onMarkInvoicePaid: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E5C98E] bg-[#FAF3E6] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div>
          <p className="font-bold text-[#493722]">SaaS Subscription: {tenant.plan} Plan (₹{tenant.monthlyPrice.toLocaleString('en-IN')}/mo)</p>
          <p className="text-[#887A68]">Renewal: {tenant.renewalDate} · Status: <strong>{tenant.paymentStatus}</strong> · Payment gateway hooks ready for API keys.</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 font-semibold text-[#493722] border border-[#EDE3D4]">Tenant ID: {tenant.id}</span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <div className="border-b border-[#EDE3D4] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#887A68]">Warehouse Operational Invoices (Customer &amp; Supplier)</div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">Invoice #</th><th className="px-4 py-3">Type &amp; Party</th><th className="px-4 py-3">Reference</th><th className="px-4 py-3 text-right">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td className="px-4 py-3 font-mono font-bold text-[#493722]">{inv.invoiceNumber}</td>
                <td className="px-4 py-3"><span className="rounded bg-[#EFE2CC] px-1.5 py-0.5 text-[10px] font-semibold mr-1.5">{inv.partyType}</span>{inv.partyName}</td>
                <td className="px-4 py-3 font-mono text-[#887A68]">{inv.refNumber}</td>
                <td className="px-4 py-3 text-right font-semibold">₹{inv.amount.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${inv.status === 'Paid' ? 'bg-[#829779]/15 text-[#5C6F54]' : 'bg-amber-100 text-amber-800'}`}>{inv.status}</span></td>
                <td className="px-4 py-3 text-right">
                  {canEdit && inv.status !== 'Paid' && (
                    <button type="button" onClick={() => onMarkInvoicePaid(inv.id)} className="rounded-lg bg-[#829779] px-2.5 py-1 text-[11px] font-semibold text-white">Record Payment</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ErpSupportView({
  tickets,
  onCreateTicket,
  onAddNote,
  onUpdateStatus,
}: {
  tickets: ErpSupportTicket[];
  onCreateTicket: (category: ErpSupportTicket['category'], priority: ErpSupportTicket['priority'], subject: string, description: string) => void;
  onAddNote: (ticketId: string, internal: boolean, text: string) => void;
  onUpdateStatus: (ticketId: string, status: ErpSupportTicket['status']) => void;
}) {
  const [category, setCategory] = useState<ErpSupportTicket['category']>('Inventory Issues');
  const [priority, setPriority] = useState<ErpSupportTicket['priority']>('Medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [reply, setReply] = useState('');

  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); if (!subject.trim()) return; onCreateTicket(category, priority, subject.trim(), description.trim()); setSubject(''); setDescription(''); }} className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs md:grid-cols-4 text-xs">
        <select value={category} onChange={(e) => setCategory(e.target.value as ErpSupportTicket['category'])} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
          <option>Inventory Issues</option><option>Purchase Issues</option><option>Order Issues</option><option>Shipment Issues</option><option>Employee Issues</option><option>Billing Issues</option><option>Technical Issues</option><option>Account Issues</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value as ErpSupportTicket['priority'])} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
          <option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option>
        </select>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Issue Subject *" className="md:col-span-2 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detailed description..." className="md:col-span-3 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" />
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C99A45] px-3 py-2 font-semibold text-white"><Headphones className="h-3.5 w-3.5" /> Create Ticket</button>
      </form>

      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-[#493722]">{t.id} — {t.subject} <span className="ml-1 rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px]">{t.category} · {t.priority}</span></p>
              <select value={t.status} onChange={(e) => onUpdateStatus(t.id, e.target.value as ErpSupportTicket['status'])} className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-1 text-[11px] font-semibold">
                <option>Open</option><option>Assigned</option><option>In Progress</option><option>Waiting for Response</option><option>Resolved</option><option>Closed</option>
              </select>
            </div>
            <p className="text-[#887A68]">{t.description}</p>
            <div className="flex gap-2 pt-1">
              <input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Add update or internal note..." className="flex-1 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5" />
              <button type="button" onClick={() => { if (!reply.trim()) return; onAddNote(t.id, false, reply.trim()); setReply(''); }} className="rounded-xl bg-[#C99A45] px-3 py-1.5 font-semibold text-white">Reply</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
