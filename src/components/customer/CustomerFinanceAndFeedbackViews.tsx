'use client';

import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  Download,
  Lock,
  MessageSquare,
  Printer,
  RotateCcw,
  Star,
} from 'lucide-react';
import type {
  CustomerFeedbackItem,
  CustomerInvoiceRecord,
  CustomerReturnRequest,
} from '../../types/customer';
import type { ManagedOrder } from '../../types/orders';

export function CustomerBillingView({
  orders,
  creditLimit = 250000,
}: {
  orders: ManagedOrder[];
  creditLimit?: number;
}) {
  const [statusFilter, setStatusFilter] = useState('All');

  const invoices: CustomerInvoiceRecord[] = useMemo(() => {
    return orders.map((o, idx) => {
      const amount = o.items.reduce(
        (sum, item) => sum + item.requestedQty * item.unitPrice,
        0
      );
      const isCancelled = o.status === 'Cancelled';
      const isPaid = o.paymentStatus === 'Paid' || o.status === 'Delivered';
      const status: CustomerInvoiceRecord['status'] = isCancelled
        ? 'Refunded'
        : isPaid
          ? 'Paid'
          : idx % 3 === 0
            ? 'Partially Paid'
            : 'Pending';
      const paidAmount =
        status === 'Paid'
          ? amount
          : status === 'Partially Paid'
            ? Math.round(amount * 0.5)
            : 0;
      return {
        id: `CINV-${idx + 1}`,
        invoiceNumber: `INV-${o.id.replace(/[^0-9]/g, '').slice(-4) || idx + 101}`,
        orderId: o.id,
        amount,
        paidAmount,
        status,
        issuedDate: o.orderDate,
        dueDate: o.orderDate,
      };
    });
  }, [orders]);

  const filtered = invoices.filter(
    (inv) => statusFilter === 'All' || inv.status === statusFilter
  );

  const totalPurchase = invoices.reduce((s, i) => s + i.amount, 0);
  const totalPaid = invoices.reduce((s, i) => s + i.paidAmount, 0);
  const pendingBalance = Math.max(0, totalPurchase - totalPaid);

  const handleExportCsv = () => {
    const csv = [
      'Invoice,Order,Issued,Amount,Paid,Status',
      ...filtered.map((i) =>
        [i.invoiceNumber, i.orderId, i.issuedDate, i.amount, i.paidAmount, i.status].join(',')
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customer-billing-statement.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#493722]">Payments &amp; Billing</h1>
          <p className="text-sm text-[#6B5D4D]">
            View invoices, payment receipts, refund history, and credit limits (read-only financial records).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFE2CC] px-3 py-1.5 text-xs font-semibold text-[#493722]">
            <Lock className="h-3.5 w-3.5" /> Read-Only Ledger
          </span>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Statement CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#493722] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Print PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5">
          <p className="text-xs text-[#6B5D4D]">Total Purchase Amount</p>
          <p className="mt-1.5 text-2xl font-bold text-[#493722]">₹{totalPurchase.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5">
          <p className="text-xs text-[#6B5D4D]">Completed Payments</p>
          <p className="mt-1.5 text-2xl font-bold text-[#829779]">₹{totalPaid.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5">
          <p className="text-xs text-[#6B5D4D]">Outstanding Balance</p>
          <p className="mt-1.5 text-2xl font-bold text-[#C99A45]">₹{pendingBalance.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5">
          <p className="text-xs text-[#6B5D4D]">Available Credit Limit</p>
          <p className="mt-1.5 text-2xl font-bold text-[#4D8B86]">
            ₹{Math.max(0, creditLimit - pendingBalance).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#493722]">
          <CreditCard className="h-4 w-4 text-[#C99A45]" />
          <span>Invoices &amp; Payment History ({filtered.length})</span>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#EDE3D4] bg-white px-3 py-1.5 text-xs"
        >
          <option value="All">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Partially Paid">Partially Paid</option>
          <option value="Pending">Pending</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr>
              <th className="px-4 py-3">Invoice #</th>
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Issued</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3 text-right">Paid</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#6B5D4D]">
                  No invoices match the selected filter.
                </td>
              </tr>
            ) : (
              filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#FBF6ED]/60">
                  <td className="px-4 py-3 font-mono font-bold text-[#493722]">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3 font-mono text-[#6B5D4D]">{inv.orderId}</td>
                  <td className="px-4 py-3 text-[#6B5D4D]">{inv.issuedDate}</td>
                  <td className="px-4 py-3 text-right font-semibold">₹{inv.amount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right text-[#829779] font-semibold">₹{inv.paidAmount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        inv.status === 'Paid'
                          ? 'bg-[#E7F0E4] text-[#5C6F54]'
                          : inv.status === 'Refunded'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-[#EFE2CC] text-[#493722]'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CustomerReturnsView({
  orders,
  returns,
  onSubmitReturn,
}: {
  orders: ManagedOrder[];
  returns: CustomerReturnRequest[];
  onSubmitReturn: (req: CustomerReturnRequest) => void;
}) {
  const [orderId, setOrderId] = useState(orders[0]?.id ?? '');
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState('Damaged in transit');
  const [comments, setComments] = useState('');

  const selectedOrder = orders.find((o) => o.id === orderId) ?? orders[0];
  const firstItem = selectedOrder?.items[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !firstItem) return;
    onSubmitReturn({
      id: `RET-${Date.now().toString().slice(-4)}`,
      orderId: selectedOrder.id,
      productId: firstItem.sku,
      productName: firstItem.productName,
      sku: firstItem.sku,
      quantity: Math.max(1, Math.min(firstItem.requestedQty, qty)),
      reason,
      comments: comments.trim() || 'Submitted via Customer Portal',
      status: 'Submitted',
      createdDate: new Date().toISOString().slice(0, 10),
    });
    setComments('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#493722]">Returns &amp; Refunds</h1>
        <p className="text-sm text-[#6B5D4D]">
          Workflow: Submitted → Warehouse Review → Inspection → Approved Refund or Replacement. Customers cannot self-approve returns.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs md:grid-cols-4 text-xs"
      >
        <select
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2"
        >
          {orders.map((o) => (
            <option key={o.id} value={o.id}>
              {o.id} ({o.items[0]?.productName ?? 'Order'})
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          max={firstItem?.requestedQty ?? 10}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2"
          required
        />
        <select
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2"
        >
          <option>Damaged in transit</option>
          <option>Wrong item received</option>
          <option>Defective product</option>
          <option>Quantity mismatch</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 font-semibold text-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Submit Return
        </button>
        <input
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Describe the issue and supporting photo reference..."
          className="md:col-span-4 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2"
        />
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr>
              <th className="px-4 py-3">Return #</th>
              <th className="px-4 py-3">Order &amp; Product</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {returns.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#6B5D4D]">
                  No return requests submitted yet.
                </td>
              </tr>
            ) : (
              returns.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono font-bold text-[#493722]">{r.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{r.productName}</p>
                    <p className="text-[11px] text-[#6B5D4D]">{r.orderId} · {r.sku}</p>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{r.quantity}</td>
                  <td className="px-4 py-3 text-[#6B5D4D]">{r.reason}</td>
                  <td className="px-4 py-3 text-[#6B5D4D]">{r.createdDate}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[10px] font-semibold text-[#493722]">
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CustomerFeedbackView({
  orders,
  feedback = [],
  onSubmitFeedback,
}: {
  orders: ManagedOrder[];
  feedback?: CustomerFeedbackItem[];
  onSubmitFeedback?: (item: CustomerFeedbackItem) => Promise<void> | void;
}) {
  const eligibleOrders = useMemo(
    () => orders.filter((o) => o.status === 'Delivered'),
    [orders]
  );
  const [orderId, setOrderId] = useState(eligibleOrders[0]?.id ?? '');
  const [productRating, setProductRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [comment, setComment] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || eligibleOrders.length === 0) return;
    const ord = eligibleOrders.find((o) => o.id === orderId) ?? eligibleOrders[0];
    if (!ord) return;
    setSubmitting(true);
    try {
      await onSubmitFeedback?.({
        id: `FB-${Date.now().toString().slice(-3)}`,
        orderId: ord.id,
        productName: ord.items[0]?.productName ?? 'Purchased Product',
        productRating,
        deliveryRating,
        comment: comment.trim(),
        suggestion: suggestion.trim() || undefined,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setComment('');
      setSuggestion('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#493722]">Customer Feedback &amp; Reviews</h1>
        <p className="text-sm text-[#6B5D4D]">Rate eligible delivered orders, product quality, and delivery experience.</p>
      </div>

      {eligibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-6 text-xs text-[#6B5D4D]">
          Feedback can only be submitted for delivered orders. Once an order is marked Delivered, it will appear here for rating.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs md:grid-cols-3 text-xs"
        >
          <select value={orderId || eligibleOrders[0]?.id} onChange={(e) => setOrderId(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            {eligibleOrders.map((o) => (
              <option key={o.id} value={o.id}>{o.id} — {o.items[0]?.productName ?? 'Order'}</option>
            ))}
          </select>
          <select value={productRating} onChange={(e) => setProductRating(Number(e.target.value))} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>Product Rating: {n} ★</option>)}
          </select>
          <select value={deliveryRating} onChange={(e) => setDeliveryRating(Number(e.target.value))} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>Delivery Rating: {n} ★</option>)}
          </select>
          <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write your review *" className="md:col-span-2 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 font-semibold text-white cursor-pointer disabled:opacity-60">
            <MessageSquare className="h-3.5 w-3.5" /> {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
          <input value={suggestion} onChange={(e) => setSuggestion(e.target.value)} placeholder="Optional suggestion for our service..." className="md:col-span-3 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" />
        </form>
      )}

      <div className="space-y-3">
        {feedback.length === 0 ? (
          <div className="rounded-2xl border border-[#EDE3D4] bg-white p-6 text-center text-xs text-[#6B5D4D]">
            No feedback submitted yet.
          </div>
        ) : (
          feedback.map((fb) => (
            <div key={fb.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs text-xs space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-[#493722]">{fb.productName} <span className="font-mono font-normal text-[#6B5D4D]">({fb.orderId})</span></p>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF0D9] px-2.5 py-0.5 font-semibold text-[#C99A45]">
                  <Star className="h-3 w-3 fill-[#C99A45]" /> {fb.productRating}/5 Product · {fb.deliveryRating}/5 Delivery
                </span>
              </div>
              <p className="text-[#493722]">{fb.comment}</p>
              {fb.suggestion && <p className="text-[#6B5D4D]">Suggestion: {fb.suggestion}</p>}
              <p className="text-[11px] text-[#887A68]">{fb.createdAt}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
