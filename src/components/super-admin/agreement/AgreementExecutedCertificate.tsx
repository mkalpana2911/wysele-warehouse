'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { TenantAccount } from '../../../types/saas';

export function AgreementExecutedCertificate({ owner }: { owner: TenantAccount }) {
  return (
    <div className="space-y-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-emerald-800">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <span className="text-sm font-extrabold">
            EXECUTED, AUTO-APPROVED &amp; WORKSPACE ACTIVE
          </span>
        </div>
        <span className="rounded-full bg-emerald-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
          Verified · Active
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-white p-3">
          <p className="text-[10px] font-bold uppercase text-[#7A634A]">
            Party A · Super Admin
          </p>
          {owner.adminSignatureData ? (
            <img
              src={owner.adminSignatureData}
              alt="Super Admin signature"
              className="mt-2 h-14 w-full object-contain"
            />
          ) : (
            <p className="mt-4 font-serif text-lg italic text-[#2B1E12]">
              {owner.adminSignerName ?? 'Super Admin'}
            </p>
          )}
          <p className="mt-1 border-t border-[#EFE3CF] pt-1 text-[10px] font-semibold text-[#2B1E12]">
            {owner.adminSignerName ?? 'WareFlow Super Admin'}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white p-3">
          <p className="text-[10px] font-bold uppercase text-[#7A634A]">
            Party B · Owner Signature
          </p>
          {owner.agreementSignatureData ? (
            <img
              src={owner.agreementSignatureData}
              alt="Owner digital signature"
              className="mt-2 h-14 w-full object-contain"
            />
          ) : (
            <p className="mt-4 font-serif text-lg italic text-[#2B1E12]">
              {owner.agreementSignerName ?? owner.ownerName}
            </p>
          )}
          <p className="mt-1 border-t border-[#EFE3CF] pt-1 text-[10px] font-semibold text-[#2B1E12]">
            {owner.agreementSignerName ?? owner.ownerName}
          </p>
        </div>

        <div className="flex flex-col items-center justify-between rounded-xl border border-emerald-200 bg-white p-3">
          <p className="self-start text-[10px] font-bold uppercase text-[#7A634A]">
            Thumb Impression
          </p>
          {owner.agreementThumbData ? (
            <img
              src={owner.agreementThumbData}
              alt="Owner thumb impression"
              className="h-16 w-16 object-contain"
            />
          ) : (
            <div className="my-3 text-center text-[10px] text-[#9A8265]">
              Not attached
            </div>
          )}
        </div>

        <div className="space-y-1 rounded-xl border border-emerald-200 bg-white p-3 text-[10px]">
          <p className="font-bold uppercase text-[#7A634A]">Verification</p>
          <p>
            <span className="text-[#7A634A]">Signed:</span>{' '}
            <strong>{owner.agreementAcceptedAt}</strong>
          </p>
          <p>
            <span className="text-[#7A634A]">Workspace:</span>{' '}
            <strong className="text-emerald-700">ACTIVE</strong>
          </p>
          <p className="break-all font-mono text-[9px] text-emerald-700">
            {owner.agreementVerificationHash ?? 'SHA256-VERIFIED'}
          </p>
        </div>
      </div>
    </div>
  );
}
