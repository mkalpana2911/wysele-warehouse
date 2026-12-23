'use client';

import React from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import type { TenantAccount, TenantEmployee } from '../../types/saas';
import type { SuperAdminAuditLog } from '../../types/superAdmin';
import { PLAN_PRICING } from '../../data/mockSaasData';
import { formatCurrencyInr } from '../../services/superAdminService';

export function OwnerDocumentsTab({ owner }: { owner: TenantAccount }) {
  return (
    <section className="space-y-4 rounded-2xl border border-[#EFE3CF] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EDE2] pb-3">
        <div>
          <h2 className="text-sm font-bold text-[#2B1E12]">
            Submitted Onboarding Documents &amp; Address Proof
          </h2>
          <p className="text-xs text-[#7A634A]">
            Verification documents submitted during {owner.businessName}{' '}
            registration.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
            owner.addressProofFileName
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
              : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
          }`}
        >
          {owner.addressProofFileName ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" /> Document Submitted
            </>
          ) : (
            'Pending Upload'
          )}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 text-xs md:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#C89238] ring-1 ring-[#E5D4B8]">
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-[#2B1E12]">
                  {owner.addressProofType ?? 'Address Proof Document'}
                </p>
                <p className="font-mono text-[11px] text-[#7A634A]">
                  {owner.addressProofFileName ?? 'No file uploaded'}
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE0CE] pt-2 text-[11px] text-[#6E5840]">
            <span>
              Uploaded:{' '}
              <strong>
                {owner.addressProofUploadedAt ?? owner.registeredAt}
              </strong>
            </span>
            {owner.addressProofDataUrl && (
              <a
                href={owner.addressProofDataUrl}
                download={owner.addressProofFileName ?? 'address-proof'}
                className="inline-flex items-center gap-1 rounded-lg bg-[#2B1E12] px-3 py-1.5 text-[11px] font-semibold text-[#FCE8B3] hover:bg-[#3F2C1B]"
              >
                Download / Open
              </a>
            )}
          </div>
        </div>

        {owner.addressProofDataUrl?.startsWith('data:image/') ? (
          <div className="rounded-xl border border-[#EFE3CF] bg-white p-3">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[#7A634A]">
              Document Preview
            </p>
            <img
              src={owner.addressProofDataUrl}
              alt="Submitted address proof"
              className="max-h-56 w-full rounded-lg bg-[#FAF5EC] object-contain"
            />
          </div>
        ) : (
          <div className="flex flex-col justify-center space-y-1.5 rounded-xl border border-[#EFE3CF] bg-[#FAF5EC] p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#7A634A]">
              Registered Address Matched Against Proof
            </p>
            <p className="font-semibold text-[#2B1E12]">
              {owner.businessAddress ?? 'Address recorded on tenant profile'}
            </p>
            <p className="font-mono text-[11px] text-[#6E5840]">
              GST / CIN: {owner.registrationNumber ?? 'Not Provided'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export function OwnerSubscriptionTab({ owner }: { owner: TenantAccount }) {
  const planInfo = PLAN_PRICING[owner.plan];
  return (
    <section className="space-y-4 rounded-2xl border border-[#EFE3CF] bg-white p-5">
      <h2 className="text-sm font-bold text-[#2B1E12]">
        Subscription &amp; Billing Details
      </h2>
      <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-[#FBF6EC] p-4">
          <p className="text-[#7A634A]">Current Plan</p>
          <p className="mt-1 text-lg font-extrabold text-[#2B1E12]">
            {owner.plan}
          </p>
          <p className="text-[11px] font-medium text-[#C89238]">
            {planInfo.badge}
          </p>
        </div>
        <div className="rounded-xl bg-[#FBF6EC] p-4">
          <p className="text-[#7A634A]">Monthly Billing</p>
          <p className="mt-1 text-lg font-extrabold text-[#2B1E12] tabular-nums">
            {formatCurrencyInr(owner.monthlyPrice)}
          </p>
          <p className="text-[11px] text-[#7A634A]">Auto-renew enabled</p>
        </div>
        <div className="rounded-xl bg-[#FBF6EC] p-4">
          <p className="text-[#7A634A]">Payment Status</p>
          <p
            className={`mt-1 text-lg font-extrabold ${
              owner.paymentStatus === 'Paid'
                ? 'text-emerald-700'
                : 'text-amber-700'
            }`}
          >
            {owner.paymentStatus}
          </p>
          <p className="text-[11px] text-[#7A634A]">
            Next renewal: {owner.renewalDate}
          </p>
        </div>
        <div className="rounded-xl bg-[#FBF6EC] p-4">
          <p className="text-[#7A634A]">Plan Limits</p>
          <p className="mt-1 font-bold text-[#2B1E12]">
            {planInfo.maxWarehouses}
          </p>
          <p className="text-[11px] text-[#7A634A]">{planInfo.maxEmployees}</p>
        </div>
      </div>
    </section>
  );
}

export function OwnerUsersTab({
  ownerEmployees,
}: {
  ownerEmployees: TenantEmployee[];
}) {
  return (
    <section className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase text-[#7A634A]">
          <tr>
            <th className="px-4 py-3">Employee</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Access Scope</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Last Login</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F3EDE2]">
          {ownerEmployees.map((emp) => (
            <tr key={emp.id} className="hover:bg-[#FBF6EC]/60">
              <td className="px-4 py-3">
                <p className="font-semibold text-[#2B1E12]">{emp.fullName}</p>
                <p className="text-[11px] text-[#7A634A]">{emp.email}</p>
              </td>
              <td className="px-4 py-3 font-medium text-[#2B1E12]">
                {emp.roleName}
              </td>
              <td className="px-4 py-3 text-[#7A634A]">{emp.phone}</td>
              <td className="px-4 py-3 text-[#7A634A]">
                {emp.allWarehouses
                  ? 'All Warehouses'
                  : `${emp.assignedWarehouseIds.length} Assigned`}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    emp.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {emp.status}
                </span>
              </td>
              <td className="px-4 py-3 text-[#7A634A]">{emp.lastLogin}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function OwnerAgreementTab({
  owner,
  onViewAgreement,
}: {
  owner: TenantAccount;
  onViewAgreement: (owner: TenantAccount) => void;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-[#EFE3CF] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-[#2B1E12]">
            WareFlow SaaS Master Service Agreement &amp; Privacy Policy
          </h2>
          <p className="text-xs text-[#7A634A]">
            Send agreement to owner, capture digital signature &amp; thumb
            impression, and auto-approve on submission.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onViewAgreement(owner)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2E1F13] to-[#4A321F] px-4 py-2 text-xs font-semibold text-[#FCE8B3] shadow-xs hover:brightness-110"
        >
          <FileText className="h-3.5 w-3.5" />{' '}
          {owner.agreementStatus === 'Auto-Approved'
            ? 'View Signed Certificate'
            : 'Open Agreement & Sign'}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-4">
        <div className="rounded-xl bg-[#FBF6EC] p-3.5">
          <p className="text-[#7A634A]">Document ID</p>
          <p className="mt-1 font-mono font-bold text-[#2B1E12]">
            {owner.agreementDocumentId ??
              `AGR-${owner.id}-${owner.agreementVersion ?? 'MSA-v2.1'}`}
          </p>
        </div>
        <div className="rounded-xl bg-[#FBF6EC] p-3.5">
          <p className="text-[#7A634A]">Agreement Status</p>
          <p
            className={`mt-1 font-bold ${
              owner.agreementStatus === 'Auto-Approved'
                ? 'text-emerald-700'
                : owner.agreementStatus === 'Sent to Owner'
                ? 'text-[#C85A32]'
                : 'text-amber-700'
            }`}
          >
            {owner.agreementStatus ??
              (owner.agreementAccepted
                ? 'Accepted & Verified'
                : 'Pending Signature')}
          </p>
        </div>
        <div className="rounded-xl bg-[#FBF6EC] p-3.5">
          <p className="text-[#7A634A]">Signer / Timestamp</p>
          <p className="mt-1 font-semibold text-[#2B1E12]">
            {owner.agreementSignerName ?? owner.ownerName}
          </p>
          <p className="text-[10px] text-[#7A634A]">
            {owner.agreementAcceptedAt ?? owner.registeredAt}
          </p>
        </div>
        <div className="rounded-xl bg-[#FBF6EC] p-3.5">
          <p className="text-[#7A634A]">Verification Hash</p>
          <p className="mt-1 break-all font-mono text-[11px] font-bold text-[#2B1E12]">
            {owner.agreementVerificationHash
              ? `SHA256:${owner.agreementVerificationHash}`
              : 'Generated on signature'}
          </p>
        </div>
      </div>

      {(owner.agreementSignatureData || owner.agreementThumbData) && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {owner.agreementSignatureData && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase text-emerald-800">
                Digital Signature Preview
              </p>
              <img
                src={owner.agreementSignatureData}
                alt="Digital signature"
                className="mt-2 h-16 w-full rounded-lg bg-white object-contain p-1"
              />
            </div>
          )}
          {owner.agreementThumbData && (
            <div className="flex flex-col items-center rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
              <p className="self-start text-[10px] font-bold uppercase text-emerald-800">
                Thumb Impression Preview
              </p>
              <img
                src={owner.agreementThumbData}
                alt="Thumb impression"
                className="mt-2 h-16 w-16 rounded-lg bg-white object-contain p-1"
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function OwnerActivityTab({
  ownerAudits,
}: {
  ownerAudits: SuperAdminAuditLog[];
}) {
  return (
    <section className="space-y-2.5 rounded-2xl border border-[#EFE3CF] bg-white p-5 text-xs">
      <h2 className="mb-2 text-sm font-bold text-[#2B1E12]">
        Tenant Audit &amp; Approval Activity
      </h2>
      {ownerAudits.length === 0 ? (
        <p className="text-[#7A634A]">
          No audit entries recorded yet for this tenant.
        </p>
      ) : (
        ownerAudits.map((l) => (
          <div
            key={l.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] px-3.5 py-2.5"
          >
            <span>
              <strong className="text-[#2B1E12]">{l.action}</strong> ·{' '}
              <span className="text-[#6E5840]">{l.actorName}</span>
            </span>
            <span className="text-[#7A634A] tabular-nums">{l.timestamp}</span>
          </div>
        ))
      )}
    </section>
  );
}
