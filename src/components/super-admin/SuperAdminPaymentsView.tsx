'use client';

import React, { useMemo, useState } from 'react';
import { Download, FileText, RotateCcw } from 'lucide-react';
import type { TenantAccount } from '../../types/saas';
import type {
  OwnerConfirmAction,
  SuperAdminPaymentRecord,
} from '../../types/superAdmin';
import {
  calculateRevenueSummary,
  exportSuperAdminCsv,
  formatCurrencyInr,
} from '../../services/superAdminService';
import { ModalOverlay } from '../common/ModalOverlay';

export function SuperAdminPaymentsView({
  payments,
  tenants,
  globalSearch,
  onMarkPaid,
  onRefundPayment,
  onAskConfirm,
}: {
  payments: SuperAdminPaymentRecord[];
  tenants: TenantAccount[];
  globalSearch: string;
  onMarkPaid: (paymentId: string, tenantId: string) => void;
  onRefundPayment: (paymentId: string, reason: string) => void;
  onAskConfirm: (action: OwnerConfirmAction) => void;
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [invoiceModal, setInvoiceModal] =
    useState<SuperAdminPaymentRecord | null>(null);

  const summary = useMemo(
    () => calculateRevenueSummary(tenants, payments),
    [tenants, payments]
  );

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (dateFrom && p.date < dateFrom) return false;
      if (!q) return true;
      return (
        p.tenantName.toLowerCase().includes(q) ||
        p.invoiceNumber.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [payments, statusFilter, dateFrom, globalSearch]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">
            Payments, Invoices &amp; Refunds
          </h1>
          <p className="text-xs text-[#887A68]">
            Track subscription transactions, download invoices, and process
            refunds.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            exportSuperAdminCsv(
              'wareflow-payments.csv',
              [
                'Payment ID',
                'Invoice',
                'Tenant',
                'Plan',
                'Cycle',
                'Amount',
                'Status',
                'Date',
              ],
              filtered.map((p) => [
                p.id,
                p.invoiceNumber,
                p.tenantName,
                p.planName,
                p.billingCycle,
                p.amount,
                p.status,
                p.date,
              ])
            )
          }
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white"
        >
          <Download className="h-3.5 w-3.5" /> Export Payments
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4">
          <p className="text-[11px] text-[#887A68]">Active MRR</p>
          <p className="mt-1 text-lg font-bold text-[#493722]">
            {formatCurrencyInr(summary.mrr)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4">
          <p className="text-[11px] text-[#887A68]">Collected</p>
          <p className="mt-1 text-lg font-bold text-[#829779]">
            {formatCurrencyInr(summary.collected)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4">
          <p className="text-[11px] text-[#887A68]">Pending</p>
          <p className="mt-1 text-lg font-bold text-amber-700">
            {formatCurrencyInr(summary.pending)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4">
          <p className="text-[11px] text-[#887A68]">Refunded</p>
          <p className="mt-1 text-lg font-bold text-rose-700">
            {formatCurrencyInr(summary.refunded)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs"
        >
          <option value="All">All Statuses</option>
          <option value="Successful">Successful</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Tenant</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-mono font-semibold text-[#493722]">
                  {p.invoiceNumber}
                </td>
                <td className="px-4 py-3 text-[#493722]">{p.tenantName}</td>
                <td className="px-4 py-3 text-[#887A68]">
                  {p.planName} ({p.billingCycle})
                </td>
                <td className="px-4 py-3 text-right font-semibold text-[#493722]">
                  {formatCurrencyInr(p.amount)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      p.status === 'Successful'
                        ? 'bg-[#829779]/15 text-[#5C6F54]'
                        : p.status === 'Pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#887A68]">{p.date}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setInvoiceModal(p)}
                      className="cursor-pointer rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#EFE2CC]"
                      title="View Invoice"
                    >
                      <FileText className="h-3.5 w-3.5" />
                    </button>
                    {(p.status === 'Pending' || p.status === 'Failed') && (
                      <button
                        type="button"
                        onClick={() => onMarkPaid(p.id, p.tenantId)}
                        className="cursor-pointer rounded-lg bg-[#829779] px-2 py-1 text-[11px] font-semibold text-white"
                      >
                        Mark Paid
                      </button>
                    )}
                    {p.status === 'Successful' && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskConfirm({
                            title: 'Issue Refund',
                            message: `Refund ${formatCurrencyInr(p.amount)} to ${p.tenantName}?`,
                            confirmLabel: 'Issue Refund',
                            danger: true,
                            onConfirm: () =>
                              onRefundPayment(p.id, 'Approved by Super Admin'),
                          })
                        }
                        className="cursor-pointer rounded-lg border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50"
                        title="Refund"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalOverlay
        open={Boolean(invoiceModal)}
        onClose={() => setInvoiceModal(null)}
        maxWidthClass="max-w-md"
        title={
          invoiceModal ? `Tax Invoice ${invoiceModal.invoiceNumber}` : undefined
        }
      >
        {invoiceModal && (
          <div className="space-y-3 text-xs">
            <p>
              <strong>Tenant:</strong> {invoiceModal.tenantName}
            </p>
            <p>
              <strong>Plan:</strong> {invoiceModal.planName} (
              {invoiceModal.billingCycle})
            </p>
            <p>
              <strong>Method:</strong> {invoiceModal.paymentMethod}
            </p>
            <p>
              <strong>Amount:</strong> {formatCurrencyInr(invoiceModal.amount)} (
              {invoiceModal.status})
            </p>
            {invoiceModal.refundReason && (
              <p className="text-rose-700">
                <strong>Refund Note:</strong> {invoiceModal.refundReason}
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="cursor-pointer rounded-xl bg-[#C99A45] px-4 py-2 font-semibold text-white"
              >
                Print / Download PDF
              </button>
            </div>
          </div>
        )}
      </ModalOverlay>
    </div>
  );
}
