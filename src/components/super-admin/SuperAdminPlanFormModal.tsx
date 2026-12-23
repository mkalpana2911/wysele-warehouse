'use client';

import React from 'react';
import { Check, Plus, X } from 'lucide-react';
import type { SuperAdminPlanConfig } from '../../types/superAdmin';

interface SuperAdminPlanFormModalProps {
  editing: SuperAdminPlanConfig;
  isNew: boolean;
  error: string | null;
  newFeature: string;
  onNewFeatureChange: (v: string) => void;
  onAddFeature: () => void;
  onRemoveFeature: (feat: string) => void;
  onChange: (next: SuperAdminPlanConfig) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SuperAdminPlanFormModal({
  editing,
  isNew,
  error,
  newFeature,
  onNewFeatureChange,
  onAddFeature,
  onRemoveFeature,
  onChange,
  onClose,
  onSubmit,
}: SuperAdminPlanFormModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={onSubmit}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E5D4B8] bg-white text-xs shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#EFE3CF] bg-[#FBF6EC] px-5 py-3.5">
          <div>
            <h3 className="text-base font-bold text-[#2B1E12]">
              {isNew ? 'Create Subscription Plan' : `Edit ${editing.name}`}
            </h3>
            <p className="text-[11px] text-[#7A634A]">
              Configure pricing, storage/SKU quotas, support SLA, module
              entitlements, and feature bullets.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-[#7A634A] hover:bg-[#EFE3CF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="wf-scroll flex-1 space-y-5 overflow-y-auto p-5">
          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-rose-700">
              {error}
            </p>
          )}

          <div className="space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C85A32]">
              1. Plan Identity
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="font-medium text-[#4A321F]">
                Plan Name *
                <input
                  value={editing.name}
                  onChange={(e) => onChange({ ...editing, name: e.target.value })}
                  placeholder="e.g. Growth Pro"
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-[#2B1E12] focus:border-[#C89238] focus:bg-white focus:outline-none"
                  required
                />
              </label>
              <label className="font-medium text-[#4A321F]">
                Tagline
                <input
                  value={editing.tagline}
                  onChange={(e) =>
                    onChange({ ...editing, tagline: e.target.value })
                  }
                  placeholder="e.g. Built for multi-hub logistics"
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-[#2B1E12] focus:border-[#C89238] focus:bg-white focus:outline-none"
                />
              </label>
              <label className="font-medium text-[#4A321F] sm:col-span-2">
                Full Plan Description
                <textarea
                  rows={2}
                  value={editing.description ?? ''}
                  onChange={(e) =>
                    onChange({ ...editing, description: e.target.value })
                  }
                  placeholder="Describe ideal warehouse size, target business type, and core value..."
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-[#2B1E12] focus:border-[#C89238] focus:bg-white focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C89238]">
              2. Pricing &amp; Billing Rules
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <label className="font-medium text-[#4A321F]">
                Monthly (₹)
                <input
                  type="number"
                  min={0}
                  value={editing.monthlyPrice}
                  onChange={(e) =>
                    onChange({ ...editing, monthlyPrice: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
              <label className="font-medium text-[#4A321F]">
                Yearly (₹)
                <input
                  type="number"
                  min={0}
                  value={editing.yearlyPrice}
                  onChange={(e) =>
                    onChange({ ...editing, yearlyPrice: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
              <label className="font-medium text-[#4A321F]">
                Setup Fee (₹)
                <input
                  type="number"
                  min={0}
                  value={editing.setupFee ?? 0}
                  onChange={(e) =>
                    onChange({ ...editing, setupFee: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
              <label className="font-medium text-[#4A321F]">
                Trial Days
                <input
                  type="number"
                  min={0}
                  value={editing.trialDays}
                  onChange={(e) =>
                    onChange({ ...editing, trialDays: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
              <label className="col-span-2 font-medium text-[#4A321F]">
                Billing Cycle
                <select
                  value={editing.billingCycle ?? 'Both'}
                  onChange={(e) =>
                    onChange({
                      ...editing,
                      billingCycle: e.target.value as 'Monthly' | 'Yearly' | 'Both',
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
                >
                  <option value="Both">Monthly &amp; Yearly</option>
                  <option value="Monthly">Monthly Only</option>
                  <option value="Yearly">Yearly Only</option>
                </select>
              </label>
              <label className="font-medium text-[#4A321F]">
                Annual Discount (%)
                <input
                  type="number"
                  min={0}
                  max={80}
                  value={editing.discountPct ?? 17}
                  onChange={(e) =>
                    onChange({ ...editing, discountPct: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
              <label className="flex cursor-pointer items-end gap-2 pb-2 font-semibold text-[#2B1E12]">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isPopular)}
                  onChange={(e) =>
                    onChange({ ...editing, isPopular: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#C89238]"
                />
                Mark Popular
              </label>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#8046B8]">
              3. Capacity, Storage &amp; API Quotas
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <label className="font-medium text-[#4A321F]">
                Warehouses
                <input
                  type="number"
                  min={1}
                  value={editing.warehouseLimit}
                  onChange={(e) =>
                    onChange({
                      ...editing,
                      warehouseLimit: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
              <label className="font-medium text-[#4A321F]">
                Employees
                <input
                  type="number"
                  min={1}
                  value={editing.employeeLimit}
                  onChange={(e) =>
                    onChange({
                      ...editing,
                      employeeLimit: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
              <label className="font-medium text-[#4A321F]">
                Max SKUs
                <input
                  type="number"
                  min={100}
                  value={editing.skuLimit ?? 10000}
                  onChange={(e) =>
                    onChange({ ...editing, skuLimit: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
              <label className="font-medium text-[#4A321F]">
                Storage (GB)
                <input
                  type="number"
                  min={5}
                  value={editing.storageLimitGb ?? 50}
                  onChange={(e) =>
                    onChange({
                      ...editing,
                      storageLimitGb: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
              <label className="font-medium text-[#4A321F]">
                API Calls/Mo
                <input
                  type="number"
                  min={0}
                  value={editing.apiCallsPerMonth ?? 100000}
                  onChange={(e) =>
                    onChange({
                      ...editing,
                      apiCallsPerMonth: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 tabular-nums"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="font-medium text-[#4A321F]">
              Support Tier
              <select
                value={editing.supportTier ?? 'Priority Chat (12h)'}
                onChange={(e) =>
                  onChange({
                    ...editing,
                    supportTier: e.target
                      .value as SuperAdminPlanConfig['supportTier'],
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
              >
                <option value="Email (48h)">Email Support (48h SLA)</option>
                <option value="Priority Chat (12h)">
                  Priority Chat (12h SLA)
                </option>
                <option value="Dedicated Manager (24/7)">
                  Dedicated Account Manager (24/7)
                </option>
              </select>
            </label>
            <label className="font-medium text-[#4A321F]">
              Uptime SLA Guarantee
              <select
                value={editing.slaUptime ?? '99.9%'}
                onChange={(e) =>
                  onChange({ ...editing, slaUptime: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
              >
                <option value="99.5%">99.5% Standard Uptime</option>
                <option value="99.9%">99.9% Business Uptime</option>
                <option value="99.99%">99.99% Enterprise HA</option>
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              4. Included Modules &amp; Security Entitlements
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(
                [
                  ['includesCustomRoles', 'Custom RBAC Roles'],
                  ['includesAuditExports', 'Audit Log Exports'],
                  ['includesApiAccess', 'REST & Webhook API'],
                  ['includesColdChainTracking', 'Cold-Chain Sensors'],
                  ['includesMultiRegion', 'Multi-Region Sync'],
                  ['includesWhiteLabel', 'White-Label Portal'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] px-3 py-2 font-medium text-[#2B1E12]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(editing[key])}
                    onChange={(e) =>
                      onChange({ ...editing, [key]: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-[#169868]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A634A]">
              5. Plan Feature Highlights
            </p>
            <div className="flex gap-2">
              <input
                value={newFeature}
                onChange={(e) => onNewFeatureChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onAddFeature();
                  }
                }}
                placeholder="Add a feature bullet (e.g. Automated cycle counting)..."
                className="flex-1 rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 focus:border-[#C89238] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={onAddFeature}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#2B1E12] px-3.5 py-2 font-semibold text-[#FCE8B3]"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {editing.features.map((f) => (
                <span
                  key={f}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D4B8] bg-[#FBF3E2] px-2.5 py-1 text-[11px] font-medium text-[#2B1E12]"
                >
                  <Check className="h-3 w-3 text-emerald-600" />
                  {f}
                  <button
                    type="button"
                    onClick={() => onRemoveFeature(f)}
                    className="ml-0.5 cursor-pointer text-[#9A8265] hover:text-rose-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] bg-[#FBF6EC] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105"
          >
            Save Plan
          </button>
        </div>
      </form>
    </div>
  );
}
