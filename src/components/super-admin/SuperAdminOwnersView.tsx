'use client';

import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type {
  TenantAccount,
  TenantEmployee,
  TenantStatus,
  TenantWarehouse,
} from '../../types/saas';
import type {
  OwnerConfirmAction,
  OwnerFormInput,
  SuperAdminAuditLog,
} from '../../types/superAdmin';
import { SuperAdminOwnerDetailPage } from './SuperAdminOwnerDetailPage';
import { AgreementContractModal } from './AgreementContractModal';
import {
  OwnerApproveModal,
  OwnerFormModal,
  OwnerReasonModal,
} from './SuperAdminOwnersModals';
import {
  OwnersAgreementsTable,
  OwnersDirectoryTable,
} from './SuperAdminOwnersTables';

const PAGE_SIZE = 6;

type OwnerViewTab =
  | 'all'
  | 'pending'
  | 'active'
  | 'rejected'
  | 'suspended'
  | 'agreements';

export function SuperAdminOwnersView({
  tenants,
  warehouses,
  employees,
  auditLogs,
  globalSearch,
  onApproveTenant,
  onUpdateStatus,
  onCreateOwner,
  onEditOwner,
  onRefreshTenants,
}: {
  tenants: TenantAccount[];
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  auditLogs: SuperAdminAuditLog[];
  globalSearch: string;
  onApproveTenant: (id: string) => void;
  onUpdateStatus: (id: string, status: TenantStatus, reason?: string) => void;
  onCreateOwner: (input: OwnerFormInput) => void;
  onEditOwner: (id: string, input: OwnerFormInput) => void;
  onAskConfirm: (action: OwnerConfirmAction) => void;
  onRefreshTenants?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<OwnerViewTab>('all');
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [selectedOwnerId, setSelectedOwnerId] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<OwnerFormInput>({
    businessName: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    country: 'India',
    plan: 'Growth',
    status: 'Active',
    registrationNumber: '',
    businessAddress: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const [approveTarget, setApproveTarget] = useState<TenantAccount | null>(null);
  const [reasonModal, setReasonModal] = useState<{
    tenant: TenantAccount;
    targetStatus: 'Rejected' | 'Suspended';
  } | null>(null);
  const [reasonText, setReasonText] = useState('');
  const [reasonError, setReasonError] = useState<string | null>(null);

  const [agreementOwner, setAgreementOwner] = useState<TenantAccount | null>(
    null
  );
  const [agreementOverrides, setAgreementOverrides] = useState<
    Record<string, TenantAccount>
  >({});

  const liveTenants = useMemo(
    () => tenants.map((t) => agreementOverrides[t.id] ?? t),
    [tenants, agreementOverrides]
  );

  const counts = useMemo(
    () => ({
      all: liveTenants.length,
      pending: liveTenants.filter((t) => t.status === 'Pending Approval').length,
      active: liveTenants.filter((t) => t.status === 'Active').length,
      rejected: liveTenants.filter((t) => t.status === 'Rejected').length,
      suspended: liveTenants.filter(
        (t) => t.status === 'Suspended' || t.status === 'Inactive'
      ).length,
      agreements: liveTenants.filter((t) => t.agreementAccepted).length,
    }),
    [liveTenants]
  );

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return liveTenants.filter((t) => {
      if (activeTab === 'pending' && t.status !== 'Pending Approval')
        return false;
      if (activeTab === 'active' && t.status !== 'Active') return false;
      if (activeTab === 'rejected' && t.status !== 'Rejected') return false;
      if (
        activeTab === 'suspended' &&
        t.status !== 'Suspended' &&
        t.status !== 'Inactive'
      )
        return false;
      if (planFilter !== 'All' && t.plan !== planFilter) return false;
      if (!q) return true;
      return (
        t.businessName.toLowerCase().includes(q) ||
        t.ownerName.toLowerCase().includes(q) ||
        t.ownerEmail.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        (t.registrationNumber ?? '').toLowerCase().includes(q)
      );
    });
  }, [liveTenants, search, globalSearch, activeTab, planFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedOwner =
    liveTenants.find((t) => t.id === selectedOwnerId) ?? null;

  const openCreate = () => {
    setForm({
      businessName: '',
      ownerName: '',
      ownerEmail: '',
      ownerPhone: '+91 ',
      country: 'India',
      plan: 'Growth',
      status: 'Active',
      registrationNumber: '',
      businessAddress: '',
      warehouseName: '',
      warehouseCode: '',
      warehouseCity: '',
      warehouseState: '',
      capacityUnits: '5000',
      contractYears: 1,
      addressProofType: 'GST Registration Certificate',
      addressProofFileName: '',
      addressProofDataUrl: undefined,
      agreementAccepted: false,
      agreementVersion: 'MSA-v2.1',
      paymentStatus: 'Pending',
      razorpayOrderId: undefined,
      razorpayPaymentId: undefined,
      razorpaySignature: undefined,
      paidAt: undefined,
    });
    setFormError(null);
    setEditingId(null);
    setModalMode('create');
  };

  const openEdit = (t: TenantAccount) => {
    setForm({
      businessName: t.businessName,
      ownerName: t.ownerName,
      ownerEmail: t.ownerEmail,
      ownerPhone: t.ownerPhone,
      country: t.country,
      plan: t.plan,
      status: t.status,
      registrationNumber: t.registrationNumber ?? '',
      businessAddress: t.businessAddress ?? '',
    });
    setFormError(null);
    setEditingId(t.id);
    setModalMode('edit');
  };

  const openReasonModal = (
    tenant: TenantAccount,
    targetStatus: 'Rejected' | 'Suspended'
  ) => {
    setReasonText('');
    setReasonError(null);
    setReasonModal({ tenant, targetStatus });
  };

  const submitReasonAction = () => {
    if (!reasonModal) return;
    const trimmed = reasonText.trim();
    if (trimmed.length < 5) {
      setReasonError(
        `Please enter a clear ${reasonModal.targetStatus.toLowerCase()} reason (at least 5 characters).`
      );
      return;
    }
    onUpdateStatus(reasonModal.tenant.id, reasonModal.targetStatus, trimmed);
    setReasonModal(null);
    setReasonText('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.businessName.trim() ||
      !form.ownerName.trim() ||
      !form.ownerEmail.includes('@')
    ) {
      setFormError('Valid business name, owner name, and email are required.');
      return;
    }
    if (
      modalMode === 'create' &&
      (!form.ownerPhone.trim() ||
        !form.registrationNumber.trim() ||
        !form.businessAddress.trim() ||
        !form.warehouseName?.trim() ||
        !form.warehouseCode?.trim() ||
        !form.warehouseCity?.trim() ||
        !form.warehouseState?.trim() ||
        !form.country.trim() ||
        !form.capacityUnits?.trim())
    ) {
      setFormError(
        'All business, owner, and primary warehouse details are compulsory.'
      );
      return;
    }
    if (modalMode === 'create' && !form.agreementAccepted) {
      setFormError(
        'Please accept the WareFlow SaaS Master Service Agreement before saving.'
      );
      return;
    }
    if (modalMode === 'create') onCreateOwner(form);
    else if (modalMode === 'edit' && editingId) onEditOwner(editingId, form);
    setModalMode(null);
  };

  const tabs: Array<{
    id: OwnerViewTab;
    label: string;
    count: number;
    badgeTone: string;
  }> = [
    {
      id: 'all',
      label: 'All Owners',
      count: counts.all,
      badgeTone: 'bg-[#F3E8D3] text-[#4A321F]',
    },
    {
      id: 'pending',
      label: 'Pending Approvals',
      count: counts.pending,
      badgeTone: 'bg-amber-100 text-amber-800',
    },
    {
      id: 'active',
      label: 'Approved / Active',
      count: counts.active,
      badgeTone: 'bg-emerald-100 text-emerald-700',
    },
    {
      id: 'rejected',
      label: 'Rejected',
      count: counts.rejected,
      badgeTone: 'bg-rose-100 text-rose-700',
    },
    {
      id: 'suspended',
      label: 'Suspended',
      count: counts.suspended,
      badgeTone: 'bg-orange-100 text-[#C85A32]',
    },
    {
      id: 'agreements',
      label: 'Agreements & Compliance',
      count: counts.agreements,
      badgeTone: 'bg-purple-100 text-[#8046B8]',
    },
  ];

  return (
    <div className="space-y-4">
      {selectedOwner ? (
        <SuperAdminOwnerDetailPage
          owner={selectedOwner}
          warehouses={warehouses}
          employees={employees}
          auditLogs={auditLogs}
          onBack={() => setSelectedOwnerId(null)}
          onEdit={openEdit}
          onRequestApprove={(o) => setApproveTarget(o)}
          onRequestReject={(o) => openReasonModal(o, 'Rejected')}
          onRequestSuspend={(o) => openReasonModal(o, 'Suspended')}
          onReactivate={(id, status) => onUpdateStatus(id, status)}
          onViewAgreement={(o) => setAgreementOwner(o)}
          onOwnerUpdated={(updated) => {
            setAgreementOverrides((prev) => ({
              ...prev,
              [updated.id]: updated,
            }));
            onRefreshTenants?.();
          }}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-[#2B1E12]">
                Warehouse Owner Management &amp; Approvals
              </h1>
              <p className="text-xs text-[#7A634A]">
                Review onboarding requests, verify security checks &amp; SaaS
                agreements, approve workspaces, or reject with documented
                reasons.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105"
            >
              <Plus className="h-3.5 w-3.5" /> Create Owner
            </button>
          </div>

          <div className="flex flex-wrap gap-2 rounded-2xl border border-[#EFE3CF] bg-white p-2 shadow-[0_4px_16px_-8px_rgba(43,30,18,0.06)]">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setPage(1);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#2B1E12] text-[#FCE8B3] shadow-xs'
                      : 'text-[#6E5840] hover:bg-[#FBF5E8] hover:text-[#2B1E12]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-[#C89238] text-white' : tab.badgeTone
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2.5 rounded-2xl border border-[#EFE3CF] bg-white p-3">
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search business, owner name, email, tenant ID, or GST..."
              className="min-w-[220px] flex-1 rounded-xl border border-[#E8D8BC] bg-[#FBF6EC] px-3.5 py-2 text-xs text-[#2B1E12] placeholder:text-[#9A8265] focus:border-[#C89238] focus:bg-white focus:outline-none"
            />
            <select
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#E8D8BC] bg-[#FBF6EC] px-3 py-2 text-xs font-medium text-[#2B1E12] focus:outline-none"
            >
              <option value="All">All Plans</option>
              <option value="Starter">Starter</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>

          {activeTab === 'agreements' ? (
            <OwnersAgreementsTable
              paged={paged}
              onViewAgreement={(t) => setAgreementOwner(t)}
            />
          ) : (
            <OwnersDirectoryTable
              paged={paged}
              filteredCount={filtered.length}
              warehouses={warehouses}
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              onSelectOwner={setSelectedOwnerId}
              onEditOwner={openEdit}
              onViewAgreement={(t) => setAgreementOwner(t)}
              onApproveOwner={(t) => setApproveTarget(t)}
              onOpenReasonModal={openReasonModal}
              onUpdateStatus={(id, status) => onUpdateStatus(id, status)}
            />
          )}
        </>
      )}

      <OwnerApproveModal
        target={approveTarget}
        warehouses={warehouses}
        onClose={() => setApproveTarget(null)}
        onApprove={(id) => {
          onApproveTenant(id);
          setApproveTarget(null);
        }}
      />

      <OwnerReasonModal
        reasonModal={reasonModal}
        reasonText={reasonText}
        reasonError={reasonError}
        onReasonTextChange={(v) => {
          setReasonText(v);
          setReasonError(null);
        }}
        onClose={() => setReasonModal(null)}
        onSubmit={submitReasonAction}
      />

      {agreementOwner && (
        <AgreementContractModal
          owner={agreementOverrides[agreementOwner.id] ?? agreementOwner}
          onClose={() => setAgreementOwner(null)}
          onAgreementUpdated={(updated) => {
            setAgreementOverrides((prev) => ({
              ...prev,
              [updated.id]: updated,
            }));
            setAgreementOwner(updated);
            onRefreshTenants?.();
          }}
        />
      )}

      <OwnerFormModal
        mode={modalMode}
        form={form}
        formError={formError}
        onChange={setForm}
        onError={setFormError}
        onClose={() => setModalMode(null)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
