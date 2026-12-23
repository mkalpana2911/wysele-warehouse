'use client';

import React from 'react';
import type { TenantStatus } from '../../types/saas';
import type { OwnerFormInput } from '../../types/superAdmin';

const WAREHOUSE_TYPES = [
  'Fulfillment Center',
  'Distribution Hub',
  'Cold Storage',
  'Bonded Warehouse',
  'Raw Material Store',
  'General Storage',
];

export function OwnerExtraDetailsSection({
  form,
  onChange,
}: {
  form: OwnerFormInput;
  onChange: (next: OwnerFormInput) => void;
}) {
  const inputCls =
    'w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs text-[#2B1E12] placeholder:text-[#9A8265] outline-none focus:border-[#C89238] focus:bg-white';

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold uppercase tracking-wide text-[#7A634A]">
        Additional Warehouse &amp; Admin Details
      </p>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <select
          value={form.warehouseType ?? 'Fulfillment Center'}
          onChange={(e) => onChange({ ...form, warehouseType: e.target.value })}
          className={inputCls}
        >
          {WAREHOUSE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={form.status}
          onChange={(e) =>
            onChange({ ...form, status: e.target.value as TenantStatus })
          }
          className={inputCls}
        >
          <option value="Active">Initial Status: Active</option>
          <option value="Pending Approval">Initial Status: Pending Approval</option>
        </select>
        <input
          value={form.alternatePhone ?? ''}
          onChange={(e) => onChange({ ...form, alternatePhone: e.target.value })}
          placeholder="Alternate / Support Phone"
          className={inputCls}
        />
        <input
          value={form.panNumber ?? ''}
          onChange={(e) =>
            onChange({ ...form, panNumber: e.target.value.toUpperCase() })
          }
          placeholder="PAN / CIN Number"
          className={`${inputCls} font-mono uppercase`}
        />
        <textarea
          rows={2}
          value={form.onboardingNotes ?? ''}
          onChange={(e) => onChange({ ...form, onboardingNotes: e.target.value })}
          placeholder="Internal Super Admin onboarding notes (optional)"
          className={`${inputCls} sm:col-span-2`}
        />
      </div>
    </div>
  );
}
