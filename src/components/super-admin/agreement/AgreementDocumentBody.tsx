'use client';

import React from 'react';
import type { TenantAccount } from '../../../types/saas';
import { formatCurrencyInr } from '../../../services/superAdminService';

interface AgreementDocumentBodyProps {
  owner: TenantAccount;
  adminName: string;
  version: string;
  docId: string;
  contractYears: number;
  totalContractValue: number;
  stampCertNo: string;
}

export function AgreementDocumentBody({
  owner,
  adminName,
  version,
  docId,
  contractYears,
  totalContractValue,
  stampCertNo,
}: AgreementDocumentBodyProps) {
  return (
    <>
      {/* ₹100 e-Stamp Paper Top Band */}
      <div className="border-b-2 border-[#C89238] bg-gradient-to-r from-[#F2F7F0] via-[#FBF5E4] to-[#F2F7F0] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#7FA37A]/50 bg-white/85 px-4 py-3">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#2F6842]">
              India Non-Judicial · e-Stamp Certificate
            </p>
            <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-[#1E4A2D] tabular-nums">
              ₹100{' '}
              <span className="text-xs font-bold uppercase tracking-wider text-[#4A6B52]">
                (One Hundred Rupees Only)
              </span>
            </p>
            <p className="mt-0.5 font-mono text-[10px] font-semibold text-[#5A5343]">
              Certificate No: <strong>{stampCertNo}</strong> · Jurisdiction:
              Hyderabad, Telangana, India
            </p>
          </div>
          <div className="rounded-lg border border-[#C89238]/60 bg-[#FBF3E0] px-3.5 py-2 text-right text-[10px]">
            <p className="font-bold uppercase tracking-wide text-[#8A611E]">
              Stamp Duty Paid
            </p>
            <p className="text-sm font-extrabold text-[#2B1E12] tabular-nums">
              ₹100.00
            </p>
            <p className="text-[#6E5840]">
              Issued: <strong>{owner.registeredAt}</strong>
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] text-[#4A3724] sm:grid-cols-4">
          <div className="rounded-lg border border-[#E5D4B8] bg-white/80 px-3 py-1.5">
            <span className="text-[#7A634A]">Document Ref</span>
            <p className="font-mono font-bold text-[#2B1E12]">{docId}</p>
          </div>
          <div className="rounded-lg border border-[#E5D4B8] bg-white/80 px-3 py-1.5">
            <span className="text-[#7A634A]">Contract Term</span>
            <p className="font-bold text-[#C85A32]">
              {contractYears} {contractYears === 1 ? 'Year' : 'Years'} (
              {owner.registeredAt} → {owner.renewalDate})
            </p>
          </div>
          <div className="rounded-lg border border-[#E5D4B8] bg-white/80 px-3 py-1.5">
            <span className="text-[#7A634A]">Consideration Value</span>
            <p className="font-bold text-[#2B1E12] tabular-nums">
              {formatCurrencyInr(totalContractValue)}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5D4B8] bg-white/80 px-3 py-1.5">
            <span className="text-[#7A634A]">Legal Format</span>
            <p className="font-bold text-emerald-700">
              IT Act 2000 · {version}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-6">
        <div className="border-b border-[#EFE3CF] pb-3 text-center">
          <h3 className="text-lg font-extrabold uppercase tracking-tight text-[#2B1E12]">
            Master SaaS Subscription Agreement, Terms &amp; Privacy Policy
          </h3>
          <p className="mt-1 text-[11px] text-[#7A634A]">
            This legally binding Agreement is made and executed on{' '}
            <strong>{owner.registeredAt}</strong> between Party A and Party B
            detailed below.
          </p>
        </div>

        {/* Complete Company (Party A) & Warehouse Owner (Party B) Details */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 rounded-xl border border-[#DFC9A4] bg-[#FBF6EC] p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C85A32]">
              First Party · Company / Service Provider (Party A)
            </p>
            <p className="text-sm font-extrabold text-[#2B1E12]">
              WareFlow Cloud Technologies Pvt. Ltd.
            </p>
            <div className="space-y-0.5 text-[11px] text-[#4A3724]">
              <p>
                <span className="text-[#7A634A]">CIN:</span>{' '}
                <strong className="font-mono">U72900TG2024PTC184920</strong>
              </p>
              <p>
                <span className="text-[#7A634A]">GSTIN:</span>{' '}
                <strong className="font-mono">36AAACW4821F1Z5</strong>
              </p>
              <p>
                <span className="text-[#7A634A]">Authorized Signatory:</span>{' '}
                <strong>{owner.adminSignerName ?? adminName} (CEO / Super Admin)</strong>
              </p>
              <p>
                <span className="text-[#7A634A]">Registered Office:</span> Tower B,
                7th Floor, Financial District, Nanakramguda, Hyderabad, Telangana
                500032, India
              </p>
              <p>
                <span className="text-[#7A634A]">Email / Phone:</span>{' '}
                legal@wareflow.io · +91 40 6812 4400
              </p>
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl border border-[#DFC9A4] bg-[#FBF6EC] p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C89238]">
              Second Party · Warehouse Owner / Subscriber (Party B)
            </p>
            <p className="text-sm font-extrabold text-[#2B1E12]">
              {owner.businessName}{' '}
              <span className="font-mono text-[10px] font-semibold text-[#7A634A]">
                ({owner.id})
              </span>
            </p>
            <div className="space-y-0.5 text-[11px] text-[#4A3724]">
              <p>
                <span className="text-[#7A634A]">Owner / Signatory:</span>{' '}
                <strong>{owner.ownerName}</strong>
              </p>
              <p>
                <span className="text-[#7A634A]">GST / CIN / Reg No:</span>{' '}
                <strong className="font-mono">
                  {owner.registrationNumber ?? 'Pending Verification'}
                </strong>
              </p>
              <p>
                <span className="text-[#7A634A]">Email / Phone:</span>{' '}
                {owner.ownerEmail} · {owner.ownerPhone}
              </p>
              <p>
                <span className="text-[#7A634A]">Business Address:</span>{' '}
                {owner.businessAddress ?? 'Recorded on tenant profile'},{' '}
                {owner.country}
              </p>
              <p>
                <span className="text-[#7A634A]">Address Proof:</span>{' '}
                <strong className="text-emerald-700">
                  {owner.addressProofType ?? 'GST Certificate'} (
                  {owner.addressProofFileName ?? 'On File'})
                </strong>
              </p>
            </div>
          </div>
        </div>

        {/* Complete Legal Clauses */}
        <div className="space-y-3 leading-relaxed text-[#4A3724]">
          <div>
            <h4 className="font-bold text-[#2B1E12]">
              1. Scope of SaaS Services &amp; Multi-Tenant Data Isolation
            </h4>
            <p>
              Party A grants Party B a non-exclusive, subscription-based license to
              access dedicated, logically isolated warehouse management modules
              including inventory, storage racks/bins, orders, picking, packing,
              dispatch, and employee RBAC for the <strong>{owner.plan}</strong>{' '}
              plan ({formatCurrencyInr(owner.monthlyPrice)}/month). Strict tenant
              isolation prevents cross-tenant data access.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-[#2B1E12]">
              2. Terms &amp; Conditions of Platform Usage
            </h4>
            <p>
              Party B warrants that all submitted business registration details,
              GST/CIN numbers, address proof documents, warehouse locations, and
              owner contact details are accurate and lawfully authorized. Account
              credentials are non-transferable and Party B is responsible for all
              role assignments inside its workspace.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-[#2B1E12]">
              3. Privacy Policy &amp; Data Protection (DPDP Act 2023)
            </h4>
            <p>
              Party A collects and processes business contact, employee, and
              operational warehouse data strictly to deliver platform services,
              fulfill statutory audit/tax requirements, and protect system
              integrity. Data is encrypted in transit (TLS) and at rest, never sold
              to third parties, and handled in compliance with India&apos;s Digital
              Personal Data Protection Act, 2023.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-[#2B1E12]">
              4. Subscription Term, Billing, Renewals &amp; Cancellations
            </h4>
            <p>
              Monthly/yearly fees ({formatCurrencyInr(owner.monthlyPrice)}/mo) apply
              for the <strong>{contractYears}-Year Contract Term</strong> (
              {owner.registeredAt} to {owner.renewalDate}; total consideration{' '}
              <strong>{formatCurrencyInr(totalContractValue)}</strong>). Plan
              upgrades take effect immediately. Non-payment past the grace period
              may result in temporary suspension with a documented reason.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-[#2B1E12]">
              5. Security, Audit Trails &amp; Service Level Agreement (SLA)
            </h4>
            <p>
              Every administrative and compliance action—including onboarding
              approvals, rejections, suspensions, role changes, and agreement
              execution—is logged in an immutable audit trail with actor, timestamp,
              and SHA-256 verification hash where applicable.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-[#2B1E12]">
              6. Termination, Data Export &amp; Governing Law
            </h4>
            <p>
              Either party may terminate this Agreement for material breach with
              written notice. Upon expiry or termination, Party B may request an
              export of its tenant records within 30 days. This Agreement shall be
              governed by the laws of India, with exclusive jurisdiction in the
              courts of <strong>Hyderabad, Telangana</strong>.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-[#2B1E12]">
              7. Electronic Signature &amp; ₹100 e-Stamp Execution Validity
            </h4>
            <p>
              Executed electronically under the Information Technology Act, 2000.
              By applying a digital signature (and optional thumb impression), both
              parties acknowledge this electronic contract carries full legal
              validity equivalent to a wet-ink executed ₹100 stamp paper agreement.
              Upon Party B&apos;s submission, this Agreement is automatically
              approved and Party B&apos;s workspace is activated.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
