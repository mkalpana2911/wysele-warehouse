'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck, Upload } from 'lucide-react';
import { calculateContractBilling } from '../../utils/billingCalculator';
import { OwnerAgreementAndPaymentSection } from './OwnerAgreementAndPaymentSection';
import { OwnerContractTermCard } from './OwnerContractTermCard';
import { OwnerExtraDetailsSection } from './OwnerExtraDetailsSection';
import type {
  SubscriptionPlan,
  TenantAccount,
  TenantWarehouse,
} from '../../types/saas';
import type { OwnerFormInput } from '../../types/superAdmin';
import { ModalOverlay } from '../common/ModalOverlay';

const REJECT_PRESETS = [
  'Incomplete business / GST documentation',
  'Unverifiable work email or domain',
  'Duplicate tenant registration detected',
  'Invalid or missing warehouse capacity / address',
  'Does not meet SaaS acceptable use policy',
];

const SUSPEND_PRESETS = [
  'Overdue subscription payment',
  'Compliance / security investigation',
  'Repeated acceptable use policy violation',
  'Requested temporary freeze by owner',
];

export function OwnerApproveModal({
  target,
  warehouses,
  onClose,
  onApprove,
}: {
  target: TenantAccount | null;
  warehouses: TenantWarehouse[];
  onClose: () => void;
  onApprove: (id: string) => void;
}) {
  const checks = target
    ? [
        {
          label: 'Valid work email verified format',
          ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target.ownerEmail),
        },
        {
          label: 'Primary warehouse configured',
          ok: warehouses.some((w) => w.tenantId === target.id),
        },
        {
          label: 'SaaS Master Service Agreement accepted',
          ok: Boolean(target.agreementAccepted),
        },
        {
          label: 'Business GST / Registration ID provided',
          ok: Boolean(
            target.registrationNumber &&
              target.registrationNumber.trim().length >= 4
          ),
        },
      ]
    : [];

  return (
    <ModalOverlay
      open={Boolean(target)}
      onClose={onClose}
      maxWidthClass="max-w-md"
      title={
        <>
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          Verify &amp; Approve Workspace
        </>
      }
      subtitle={
        target ? `${target.businessName} · ${target.ownerEmail}` : undefined
      }
    >
      {target && (
        <div className="space-y-4">
          <div className="space-y-2 rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3.5 text-xs">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#7A634A]">
              Security &amp; Compliance Checks
            </p>
            {checks.map((c) => (
              <div key={c.label} className="flex items-center gap-2">
                {c.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                )}
                <span className={c.ok ? 'text-[#2B1E12]' : 'text-amber-800'}>
                  {c.label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-[#E5D4B8] px-4 py-2 text-xs font-semibold text-[#7A634A]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onApprove(target.id)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Activate
            </button>
          </div>
        </div>
      )}
    </ModalOverlay>
  );
}

export function OwnerReasonModal({
  reasonModal,
  reasonText,
  reasonError,
  onReasonTextChange,
  onClose,
  onSubmit,
}: {
  reasonModal: {
    tenant: TenantAccount;
    targetStatus: 'Rejected' | 'Suspended';
  } | null;
  reasonText: string;
  reasonError: string | null;
  onReasonTextChange: (v: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const presets =
    reasonModal?.targetStatus === 'Rejected' ? REJECT_PRESETS : SUSPEND_PRESETS;

  return (
    <ModalOverlay
      open={Boolean(reasonModal)}
      onClose={onClose}
      maxWidthClass="max-w-md"
      title={
        reasonModal?.targetStatus === 'Rejected'
          ? 'Reject Onboarding Request'
          : 'Suspend Owner Workspace'
      }
      subtitle={
        reasonModal
          ? `${reasonModal.tenant.businessName} · Audit reason required`
          : undefined
      }
    >
      {reasonModal && (
        <div className="space-y-4">
          {reasonError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {reasonError}
            </p>
          )}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-[#6E5840]">
              Quick-select reason:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onReasonTextChange(preset)}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                    reasonText === preset
                      ? 'border-rose-400 bg-rose-50 text-rose-700'
                      : 'border-[#E5D4B8] bg-[#FBF6EC] text-[#5A4632] hover:bg-[#F3E6CE]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={reasonText}
            onChange={(e) => onReasonTextChange(e.target.value)}
            rows={3}
            placeholder={`Enter detailed ${reasonModal.targetStatus.toLowerCase()} reason...`}
            className="w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] p-3 text-xs text-[#2B1E12] placeholder:text-[#9A8265] focus:border-rose-400 focus:bg-white focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-[#E5D4B8] px-4 py-2 text-xs font-semibold text-[#7A634A]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSubmit}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-white ${
                reasonModal.targetStatus === 'Rejected'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-[#C85A32] hover:bg-[#A84820]'
              }`}
            >
              Confirm {reasonModal.targetStatus}
            </button>
          </div>
        </div>
      )}
    </ModalOverlay>
  );
}

export function OwnerFormModal({
  mode,
  form,
  formError,
  onChange,
  onError,
  onClose,
  onSubmit,
}: {
  mode: 'create' | 'edit' | null;
  form: OwnerFormInput;
  formError: string | null;
  onChange: (next: OwnerFormInput) => void;
  onError: (msg: string | null) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const inputCls =
    'w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs text-[#2B1E12] placeholder:text-[#9A8265] outline-none focus:border-[#C89238] focus:bg-white';
  const billing = calculateContractBilling(
    form.plan,
    form.contractYears ?? 1,
    undefined,
    form.contractMonths
  );
  const totalContractValue = billing.grandTotal;
  const resetPayment = {
    paymentStatus: 'Pending' as const,
    razorpayOrderId: undefined,
    razorpayPaymentId: undefined,
    razorpaySignature: undefined,
    paidAt: undefined,
  };

  const updatePlan = (plan: SubscriptionPlan) => {
    onChange({
      ...form,
      plan,
      ...(plan !== form.plan ? resetPayment : {}),
    });
  };

  const updateMonths = (months: number) => {
    const safeMonths = Math.max(1, Math.min(240, Math.round(months)));
    const changed = safeMonths !== billing.months;
    onChange({
      ...form,
      contractMonths: safeMonths,
      contractYears: Math.max(1, Math.round((safeMonths / 12) * 10) / 10),
      ...(changed ? resetPayment : {}),
    });
  };

  const handleProofFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange({
        ...form,
        addressProofFileName: file.name,
        addressProofDataUrl:
          typeof reader.result === 'string' ? reader.result : undefined,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <ModalOverlay
      open={Boolean(mode)}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      title={
        mode === 'create' ? 'Create Warehouse Owner' : 'Edit Owner Details'
      }
      subtitle={
        mode === 'create'
          ? 'Uses the same business, warehouse, contract, and document details as owner registration.'
          : undefined
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {formError && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {formError}
          </p>
        )}

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#7A634A]">
            Business &amp; Owner Details
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input value={form.businessName} onChange={(e) => onChange({ ...form, businessName: e.target.value })} placeholder="Business / Company Name *" className={inputCls} required />
            <input value={form.ownerName} onChange={(e) => onChange({ ...form, ownerName: e.target.value })} placeholder="Owner Full Name *" className={inputCls} required />
            <input type="email" value={form.ownerEmail} onChange={(e) => onChange({ ...form, ownerEmail: e.target.value })} placeholder="Work Email *" className={inputCls} required />
            <input value={form.ownerPhone} onChange={(e) => onChange({ ...form, ownerPhone: e.target.value })} placeholder="Phone Number *" className={inputCls} required />
            <input value={form.registrationNumber} onChange={(e) => onChange({ ...form, registrationNumber: e.target.value })} placeholder="Reg / GST / Tax ID *" className={`${inputCls} font-mono`} required />
            <input value={form.businessAddress} onChange={(e) => onChange({ ...form, businessAddress: e.target.value })} placeholder="Business Address *" className={inputCls} required />
          </div>
        </div>

        {mode === 'create' && (
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#7A634A]">
              Primary Warehouse Details
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input value={form.warehouseName ?? ''} onChange={(e) => onChange({ ...form, warehouseName: e.target.value })} placeholder="Primary Warehouse Name *" className={inputCls} required />
              <input value={form.warehouseCode ?? ''} onChange={(e) => onChange({ ...form, warehouseCode: e.target.value })} placeholder="Warehouse Code (e.g. WH-HYD-01) *" className={`${inputCls} font-mono`} required />
              <input value={form.warehouseCity ?? ''} onChange={(e) => onChange({ ...form, warehouseCity: e.target.value })} placeholder="City *" className={inputCls} required />
              <input value={form.warehouseState ?? ''} onChange={(e) => onChange({ ...form, warehouseState: e.target.value })} placeholder="State / Region *" className={inputCls} required />
              <input value={form.country} onChange={(e) => onChange({ ...form, country: e.target.value })} placeholder="Country *" className={inputCls} required />
              <input type="number" min={100} max={10000000} value={form.capacityUnits ?? ''} onChange={(e) => onChange({ ...form, capacityUnits: e.target.value })} placeholder="Capacity (Units) *" className={`${inputCls} tabular-nums`} required />
            </div>
          </div>
        )}

        <OwnerContractTermCard
          form={form}
          billing={billing}
          onSelectPlan={updatePlan}
          onSelectMonths={updateMonths}
        />

        {mode === 'create' && (
          <div className="space-y-2 rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-[#2B1E12]">
                Address Proof Document
              </p>
              <select
                value={form.addressProofType ?? 'GST Registration Certificate'}
                onChange={(e) =>
                  onChange({ ...form, addressProofType: e.target.value })
                }
                className="rounded-lg border border-[#DECBB0] bg-white px-2 py-1 text-[10px] font-semibold text-[#4A321F]"
              >
                <option value="GST Registration Certificate">
                  GST Registration Certificate
                </option>
                <option value="Electricity / Utility Bill">
                  Electricity / Utility Bill
                </option>
                <option value="Lease / Rental Agreement">
                  Lease / Rental Agreement
                </option>
                <option value="Trade License">Trade License</option>
              </select>
            </div>
            <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-dashed border-[#C8B28E] bg-white px-3 py-2 text-[11px] hover:border-[#C89238]">
              <span className="flex items-center gap-2 truncate text-[#4A3724]">
                <Upload className="h-3.5 w-3.5 shrink-0 text-[#C89238]" />
                <span className="truncate font-medium">
                  {form.addressProofFileName ||
                    'Upload PDF, PNG, or JPG (max 2 MB)'}
                </span>
              </span>
              <span className="shrink-0 rounded-md bg-[#2B1E12] px-2.5 py-1 text-[10px] font-semibold text-[#FCE8B3]">
                {form.addressProofFileName ? 'Replace' : 'Choose File'}
              </span>
              <input
                type="file"
                accept=".pdf,image/png,image/jpeg"
                onChange={handleProofFile}
                className="hidden"
              />
            </label>
          </div>
        )}

        {mode === 'create' && (
          <OwnerExtraDetailsSection form={form} onChange={onChange} />
        )}

        {mode === 'create' && (
          <OwnerAgreementAndPaymentSection
            form={form}
            totalContractValue={totalContractValue}
            onChange={onChange}
            onError={onError}
          />
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#E5D4B8] px-4 py-2 text-xs font-semibold text-[#7A634A]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-[#C89238] px-4 py-2 text-xs font-semibold text-white hover:bg-[#AE7C2B]"
          >
            Save Owner
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}
