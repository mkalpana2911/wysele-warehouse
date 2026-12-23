'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Edit3,
  FileCheck2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldBan,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import type {
  TenantAccount,
  TenantEmployee,
  TenantStatus,
  TenantWarehouse,
} from '../../types/saas';
import type { SuperAdminAuditLog } from '../../types/superAdmin';
import { PLAN_PRICING } from '../../data/mockSaasData';
import { formatCurrencyInr } from '../../services/superAdminService';
import { OwnerDetailWarehousesTab } from './OwnerDetailWarehousesTab';
import { OwnerMissingDetailsModal } from './OwnerMissingDetailsModal';
import { OwnerStatusPill } from './SuperAdminOwnersTables';
import {
  OwnerActivityTab,
  OwnerAgreementTab,
  OwnerDocumentsTab,
  OwnerSubscriptionTab,
  OwnerUsersTab,
} from './OwnerDetailSecondaryTabs';

type DetailTab =
  | 'overview'
  | 'warehouses'
  | 'documents'
  | 'subscription'
  | 'users'
  | 'agreement'
  | 'activity';

export function SuperAdminOwnerDetailPage({
  owner,
  warehouses,
  employees,
  auditLogs,
  onBack,
  onEdit,
  onRequestApprove,
  onRequestReject,
  onRequestSuspend,
  onReactivate,
  onViewAgreement,
  onOwnerUpdated,
}: {
  owner: TenantAccount;
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  auditLogs: SuperAdminAuditLog[];
  onBack: () => void;
  onEdit: (owner: TenantAccount) => void;
  onRequestApprove: (owner: TenantAccount) => void;
  onRequestReject: (owner: TenantAccount) => void;
  onRequestSuspend: (owner: TenantAccount) => void;
  onReactivate: (id: string, status: TenantStatus) => void;
  onViewAgreement: (owner: TenantAccount) => void;
  onOwnerUpdated?: (updated: TenantAccount) => void;
}) {
  const [tab, setTab] = useState<DetailTab>('overview');
  const [showResendModal, setShowResendModal] = useState(false);

  const ownerWarehouses = warehouses.filter((w) => w.tenantId === owner.id);
  const ownerEmployees = employees.filter((e) => e.tenantId === owner.id);
  const ownerAudits = auditLogs.filter(
    (l) =>
      l.target.includes(owner.businessName) ||
      l.target.includes(owner.id) ||
      l.actorName === owner.ownerName
  );

  const totalCapacity = ownerWarehouses.reduce((s, w) => s + w.capacityUnits, 0);
  const totalStored = ownerWarehouses.reduce((s, w) => s + w.totalUnits, 0);
  const utilPct =
    totalCapacity > 0
      ? Math.min(100, Math.round((totalStored / totalCapacity) * 100))
      : 0;
  const totalRacks = ownerWarehouses.reduce(
    (s, w) =>
      s + (w.racksCount ?? Math.max(12, Math.round(w.capacityUnits / 120))),
    0
  );
  const totalBins = ownerWarehouses.reduce(
    (s, w) =>
      s + (w.binsCount ?? Math.max(120, Math.round(w.capacityUnits / 8))),
    0
  );
  const totalFloorSqFt = ownerWarehouses.reduce(
    (s, w) => s + (w.floorAreaSqFt ?? Math.round(w.capacityUnits * 5.2)),
    0
  );

  const planInfo = PLAN_PRICING[owner.plan];

  const securityChecks = [
    {
      label: 'Valid work email format',
      ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner.ownerEmail),
    },
    {
      label: 'Business GST / CIN Registration recorded',
      ok: Boolean(
        owner.registrationNumber && owner.registrationNumber.trim().length >= 4
      ),
    },
    {
      label: 'Primary warehouse & storage configured',
      ok: ownerWarehouses.length > 0,
    },
    {
      label: `SaaS Agreement (${owner.agreementVersion ?? 'MSA-v2.1'}) accepted`,
      ok: Boolean(owner.agreementAccepted),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E5D4B8] bg-white px-3.5 py-2 text-xs font-semibold text-[#2B1E12] shadow-2xs transition hover:bg-[#FBF5E8]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#C89238]" />
          Back to Warehouse Owners
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(owner)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E5D4B8] bg-white px-3.5 py-2 text-xs font-semibold text-[#2B1E12] hover:bg-[#FBF5E8]"
          >
            <Edit3 className="h-3.5 w-3.5 text-[#C89238]" /> Edit Owner
          </button>
          {owner.status === 'Pending Approval' && (
            <>
              <button
                type="button"
                onClick={() => setShowResendModal(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-600"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Resend / Missing Details
              </button>
              <button
                type="button"
                onClick={() => onRequestApprove(owner)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Verify &amp; Approve
              </button>
              <button
                type="button"
                onClick={() => onRequestReject(owner)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                <XCircle className="h-3.5 w-3.5" /> Reject
              </button>
            </>
          )}
          {owner.status === 'Active' && (
            <button
              type="button"
              onClick={() => onRequestSuspend(owner)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-semibold text-[#B04922] hover:bg-orange-100"
            >
              <ShieldBan className="h-3.5 w-3.5" /> Suspend
            </button>
          )}
          {(owner.status === 'Suspended' ||
            owner.status === 'Inactive' ||
            owner.status === 'Rejected') && (
            <button
              type="button"
              onClick={() => onReactivate(owner.id, 'Active')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <UserCheck className="h-3.5 w-3.5" /> Reactivate
            </button>
          )}
        </div>
      </div>

      <section className="rounded-2xl border border-[#EFE3CF] bg-gradient-to-r from-white via-[#FFFDF8] to-[#FBF3E2] p-5 shadow-[0_6px_22px_-10px_rgba(43,30,18,0.1)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D69E2E] to-[#A87520] text-white shadow-sm">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#2B1E12]">
                  {owner.businessName}
                </h1>
                <span className="rounded-lg bg-[#2B1E12] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FCE8B3]">
                  {owner.id}
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E5840]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#2B1E12]">
                  <Users className="h-3.5 w-3.5 text-[#C89238]" />{' '}
                  {owner.ownerName}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-[#C85A32]" />{' '}
                  {owner.ownerEmail}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-emerald-600" />{' '}
                  {owner.ownerPhone}
                </span>
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#7A634A]">
                <MapPin className="h-3.5 w-3.5 text-[#C89238]" />
                {owner.businessAddress ?? 'Address pending verification'} ·{' '}
                {owner.country}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <OwnerStatusPill status={owner.status} />
            {owner.agreementAccepted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-[10px] font-bold text-[#8046B8] ring-1 ring-purple-200">
                <FileCheck2 className="h-3 w-3" />{' '}
                {owner.agreementVersion ?? 'MSA-v2.1'} Signed
              </span>
            )}
          </div>
        </div>

        {owner.missingDetailsRequested && owner.missingDetailsMessage && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <strong>Resent for Missing Details (Not Rejected):</strong>{' '}
              <span className="whitespace-pre-line">{owner.missingDetailsMessage}</span>
              {owner.missingDetailsRequestedAt && (
                <span className="ml-2 text-[10px] text-amber-700">
                  ({owner.missingDetailsRequestedBy ?? 'Super Admin'} ·{' '}
                  {owner.missingDetailsRequestedAt})
                </span>
              )}
            </div>
          </div>
        )}

        {owner.statusReason && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <strong>{owner.status} Reason:</strong> {owner.statusReason}
              {owner.reviewedAt && (
                <span className="ml-2 text-[10px] text-rose-500">
                  ({owner.reviewedBy ?? 'Super Admin'} · {owner.reviewedAt})
                </span>
              )}
            </div>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-[#7A634A]">
            Total Warehouses
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#2B1E12] tabular-nums">
            {ownerWarehouses.length}
          </p>
          <p className="mt-1 text-[11px] font-medium text-emerald-700">
            {totalFloorSqFt.toLocaleString()} sq ft total area
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-[#7A634A]">
              Storage Utilization
            </p>
            <span className="text-[11px] font-bold text-[#C85A32]">
              {utilPct}%
            </span>
          </div>
          <p className="mt-1 text-2xl font-extrabold text-[#2B1E12] tabular-nums">
            {totalStored.toLocaleString()}{' '}
            <span className="text-xs font-medium text-[#7A634A]">
              / {totalCapacity.toLocaleString()} units
            </span>
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F3E8D3]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D69E2E] to-[#C85A32]"
              style={{ width: `${utilPct}%` }}
            />
          </div>
        </div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-[#7A634A]">
            Racks &amp; Storage Bins
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#2B1E12] tabular-nums">
            {totalRacks.toLocaleString()} Racks
          </p>
          <p className="mt-1 text-[11px] font-medium text-[#8046B8]">
            {totalBins.toLocaleString()} total bins mapped
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-[#7A634A]">
            Active Team Members
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#2B1E12] tabular-nums">
            {ownerEmployees.length}
          </p>
          <p className="mt-1 text-[11px] font-medium text-[#C89238]">
            {owner.plan} Plan · {planInfo.maxEmployees}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#EFE3CF] bg-white p-2">
        {(
          [
            { id: 'overview', label: 'Overview' },
            {
              id: 'warehouses',
              label: `Warehouses & Storage (${ownerWarehouses.length})`,
            },
            { id: 'documents', label: 'Documents & Proof' },
            { id: 'subscription', label: 'Subscription' },
            { id: 'users', label: `Users (${ownerEmployees.length})` },
            { id: 'agreement', label: 'Agreement & Compliance' },
            { id: 'activity', label: 'Activity Log' },
          ] as Array<{ id: DetailTab; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-[#2B1E12] text-[#FCE8B3]'
                : 'text-[#6E5840] hover:bg-[#FBF5E8] hover:text-[#2B1E12]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <section className="space-y-4 rounded-2xl border border-[#EFE3CF] bg-white p-5 lg:col-span-7">
            <h2 className="text-sm font-bold text-[#2B1E12]">
              Complete Owner &amp; Business Details
            </h2>
            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              {[
                { label: 'Business Name', value: owner.businessName },
                { label: 'Tenant ID', value: owner.id, mono: true },
                { label: 'Owner Full Name', value: owner.ownerName },
                { label: 'Work Email', value: owner.ownerEmail },
                { label: 'Phone Number', value: owner.ownerPhone },
                {
                  label: 'Registration / GST / CIN',
                  value: owner.registrationNumber ?? 'Not Provided',
                  mono: true,
                },
                { label: 'Country', value: owner.country },
                { label: 'Registered Date', value: owner.registeredAt },
                {
                  label: 'Subscription Plan',
                  value: `${owner.plan} (${formatCurrencyInr(owner.monthlyPrice)}/mo)`,
                },
                {
                  label: 'Contract Term & Renewal',
                  value: `${owner.contractYears ?? 1} ${
                    (owner.contractYears ?? 1) === 1 ? 'Year' : 'Years'
                  } · ${owner.paymentStatus} · Ends ${owner.renewalDate}`,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7055]">
                    {item.label}
                  </p>
                  <p
                    className={`mt-0.5 font-semibold text-[#2B1E12] ${
                      item.mono ? 'font-mono' : ''
                    }`}
                  >
                    {item.value}
                  </p>
                </div>
              ))}
              <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3 sm:col-span-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7055]">
                  Registered Business Address
                </p>
                <p className="mt-0.5 font-semibold text-[#2B1E12]">
                  {owner.businessAddress ?? 'Not Provided'}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-[#EFE3CF] bg-white p-5 lg:col-span-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#2B1E12]">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Security &amp; Compliance Checks
            </h2>
            <div className="space-y-2.5 text-xs">
              {securityChecks.map((c) => (
                <div
                  key={c.label}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 ${
                    c.ok
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  {c.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  )}
                  <span className="font-medium">{c.label}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'warehouses' && (
        <OwnerDetailWarehousesTab
          owner={owner}
          ownerWarehouses={ownerWarehouses}
        />
      )}
      {tab === 'documents' && <OwnerDocumentsTab owner={owner} />}
      {tab === 'subscription' && <OwnerSubscriptionTab owner={owner} />}
      {tab === 'users' && <OwnerUsersTab ownerEmployees={ownerEmployees} />}
      {tab === 'agreement' && (
        <OwnerAgreementTab owner={owner} onViewAgreement={onViewAgreement} />
      )}
      {tab === 'activity' && <OwnerActivityTab ownerAudits={ownerAudits} />}

      <OwnerMissingDetailsModal
        open={showResendModal}
        owner={owner}
        onClose={() => setShowResendModal(false)}
        onSent={(updated) => onOwnerUpdated?.(updated)}
      />
    </div>
  );
}
