'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FileCheck2,
  FileText,
  ShieldBan,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type {
  TenantAccount,
  TenantStatus,
  TenantWarehouse,
} from '../../types/saas';
import { formatCurrencyInr } from '../../services/superAdminService';

export function OwnerStatusPill({ status }: { status: TenantStatus }) {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
        <CheckCircle2 className="h-3 w-3" /> Active
      </span>
    );
  }
  if (status === 'Pending Approval') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-amber-200">
        <Clock className="h-3 w-3" /> Pending Approval
      </span>
    );
  }
  if (status === 'Rejected') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
        <XCircle className="h-3 w-3" /> Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold text-[#B04922] ring-1 ring-orange-200">
      <ShieldBan className="h-3 w-3" /> {status}
    </span>
  );
}

export function OwnersAgreementsTable({
  paged,
  onViewAgreement,
}: {
  paged: TenantAccount[];
  onViewAgreement: (t: TenantAccount) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)]">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase tracking-wide text-[#7A634A]">
          <tr>
            <th className="px-4 py-3">Business / Tenant ID</th>
            <th className="px-4 py-3">GST / Reg ID</th>
            <th className="px-4 py-3">Agreement Status</th>
            <th className="px-4 py-3">Accepted At</th>
            <th className="px-4 py-3">Approval Status</th>
            <th className="px-4 py-3 text-right">Document</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F3EDE2]">
          {paged.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-[#7A634A]">
                No agreement records match the current filter.
              </td>
            </tr>
          ) : (
            paged.map((t) => (
              <tr key={t.id} className="hover:bg-[#FBF6EC]/60">
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#2B1E12]">
                    {t.businessName}
                  </p>
                  <p className="text-[11px] text-[#7A634A]">
                    {t.id} · {t.ownerEmail}
                  </p>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-[#4A321F]">
                  {t.registrationNumber ?? 'Not Provided'}
                </td>
                <td className="px-4 py-3">
                  {t.agreementAccepted ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                      <FileCheck2 className="h-3 w-3" /> Signed (
                      {t.agreementVersion ?? 'MSA-v2.1'})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200">
                      Legacy / Pre-MSA
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-[#7A634A] tabular-nums">
                  {t.agreementAcceptedAt ?? t.registeredAt}
                </td>
                <td className="px-4 py-3">
                  <OwnerStatusPill status={t.status} />
                  {t.statusReason && (
                    <p className="mt-1 max-w-[220px] text-[10px] text-rose-700">
                      Reason: {t.statusReason}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onViewAgreement(t)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5D4B8] bg-[#FBF6EC] px-2.5 py-1.5 text-[11px] font-semibold text-[#2B1E12] hover:bg-[#F3E6CE]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#C89238]" /> View MSA
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function OwnersDirectoryTable({
  paged,
  filteredCount,
  warehouses,
  page,
  totalPages,
  onPageChange,
  onSelectOwner,
  onEditOwner,
  onViewAgreement,
  onApproveOwner,
  onOpenReasonModal,
  onUpdateStatus,
}: {
  paged: TenantAccount[];
  filteredCount: number;
  warehouses: TenantWarehouse[];
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
  onSelectOwner: (id: string) => void;
  onEditOwner: (t: TenantAccount) => void;
  onViewAgreement: (t: TenantAccount) => void;
  onApproveOwner: (t: TenantAccount) => void;
  onOpenReasonModal: (t: TenantAccount, status: 'Rejected' | 'Suspended') => void;
  onUpdateStatus: (id: string, status: TenantStatus) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)]">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase tracking-wide text-[#7A634A]">
          <tr>
            <th className="px-4 py-3">Business &amp; Owner</th>
            <th className="px-4 py-3">Plan</th>
            <th className="px-4 py-3 text-right">Warehouses</th>
            <th className="px-4 py-3">Agreement</th>
            <th className="px-4 py-3">Status &amp; Reason</th>
            <th className="px-4 py-3">Registered</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F3EDE2]">
          {paged.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-8 text-center text-[#7A634A]">
                No warehouse owners found in this tab.
              </td>
            </tr>
          ) : (
            paged.map((t) => (
              <tr key={t.id} className="hover:bg-[#FBF6EC]/60">
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onSelectOwner(t.id)}
                    className="cursor-pointer text-left font-semibold text-[#2B1E12] hover:text-[#C85A32] hover:underline"
                  >
                    {t.businessName}{' '}
                    <span className="ml-1 font-mono text-[10px] font-normal text-[#9A8265]">
                      {t.id}
                    </span>
                  </button>
                  <p className="text-[11px] text-[#7A634A]">
                    {t.ownerName} · {t.ownerEmail}
                  </p>
                  {t.registrationNumber && (
                    <p className="mt-0.5 font-mono text-[10px] text-[#8A7055]">
                      GST: {t.registrationNumber}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-[#2B1E12]">
                  {t.plan} ({formatCurrencyInr(t.monthlyPrice)}/mo)
                </td>
                <td className="px-4 py-3 text-right font-bold text-[#2B1E12] tabular-nums">
                  {warehouses.filter((w) => w.tenantId === t.id).length}
                </td>
                <td className="px-4 py-3">
                  {t.agreementAccepted ? (
                    <button
                      type="button"
                      onClick={() => onViewAgreement(t)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                    >
                      <ShieldCheck className="h-3 w-3" />{' '}
                      {t.agreementVersion ?? 'MSA-v2.1'}
                    </button>
                  ) : (
                    <span className="text-[10px] text-[#9A8265]">Pre-MSA</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <OwnerStatusPill status={t.status} />
                  <div className="mt-1 flex flex-wrap gap-1">
                    {t.registrationEmailStatus && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ring-1 ${
                          t.registrationEmailStatus === 'SENT'
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                            : 'bg-rose-50 text-rose-700 ring-rose-200'
                        }`}
                        title={t.registrationEmailError || t.registrationEmailSentAt}
                      >
                        Reg Mail: {t.registrationEmailStatus}
                      </span>
                    )}
                    {t.adminNotificationStatus && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ring-1 ${
                          t.adminNotificationStatus === 'SENT'
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                            : 'bg-amber-50 text-amber-700 ring-amber-200'
                        }`}
                        title={t.adminNotificationError || t.adminNotificationSentAt}
                      >
                        Admin Mail: {t.adminNotificationStatus}
                      </span>
                    )}
                    {t.decisionEmailStatus && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ring-1 ${
                          t.decisionEmailStatus === 'SENT'
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                            : 'bg-rose-50 text-rose-700 ring-rose-200'
                        }`}
                        title={t.decisionEmailError || t.decisionEmailSentAt}
                      >
                        Decision Mail: {t.decisionEmailStatus}
                      </span>
                    )}
                  </div>
                  {t.status === 'Pending Approval' &&
                    t.agreementStatus === 'Sent to Owner' && (
                      <p className="mt-1 inline-flex rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-[#C85A32] ring-1 ring-orange-200">
                        Approved · Awaiting Signature
                      </p>
                    )}
                  {t.statusReason && (
                    <p className="mt-1 max-w-[240px] rounded-lg bg-rose-50 px-2 py-1 text-[10px] text-rose-700 ring-1 ring-rose-100">
                      <strong>Reason:</strong> {t.statusReason}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-[#7A634A] tabular-nums">
                  {t.registeredAt}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectOwner(t.id)}
                      className="cursor-pointer rounded-lg border border-[#E5D4B8] p-1.5 text-[#2B1E12] hover:bg-[#F3E6CE]"
                      title="View Profile"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditOwner(t)}
                      className="cursor-pointer rounded-lg border border-[#E5D4B8] p-1.5 text-[#2B1E12] hover:bg-[#F3E6CE]"
                      title="Edit Owner"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    {t.status === 'Pending Approval' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onApproveOwner(t)}
                          className="cursor-pointer rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                          title="Verify & Approve Workspace"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenReasonModal(t, 'Rejected')}
                          className="cursor-pointer rounded-lg bg-rose-600 p-1.5 text-white hover:bg-rose-700"
                          title="Reject with Reason"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                    {t.status === 'Active' && (
                      <button
                        type="button"
                        onClick={() => onOpenReasonModal(t, 'Suspended')}
                        className="cursor-pointer rounded-lg border border-orange-200 p-1.5 text-[#B04922] hover:bg-orange-50"
                        title="Suspend with Reason"
                      >
                        <ShieldBan className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {(t.status === 'Suspended' ||
                      t.status === 'Inactive' ||
                      t.status === 'Rejected') && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(t.id, 'Active')}
                        className="cursor-pointer rounded-lg border border-emerald-300 p-1.5 text-emerald-700 hover:bg-emerald-50"
                        title="Approve / Reactivate"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      <div className="flex items-center justify-between border-t border-[#EFE3CF] px-4 py-2.5 text-xs text-[#7A634A]">
        <span>
          Showing {paged.length} of {filteredCount} owners
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="cursor-pointer rounded-lg border border-[#E5D4B8] px-2.5 py-1 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="px-2 py-1 font-semibold text-[#2B1E12]">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="cursor-pointer rounded-lg border border-[#E5D4B8] px-2.5 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
