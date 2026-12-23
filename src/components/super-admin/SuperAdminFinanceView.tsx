'use client';

import React, { useMemo, useState } from 'react';
import {
  Archive,
  Building2,
  Check,
  Crown,
  Edit3,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
  Warehouse,
  Zap,
} from 'lucide-react';
import type { SubscriptionPlan, TenantAccount } from '../../types/saas';
import type {
  OwnerConfirmAction,
  SuperAdminPlanConfig,
} from '../../types/superAdmin';
import {
  formatCurrencyInr,
  validatePlanConfig,
} from '../../services/superAdminService';
import { SuperAdminPlanFormModal } from './SuperAdminPlanFormModal';
import { TenantSubscriptionCards } from './TenantSubscriptionCards';

export { SuperAdminPaymentsView } from './SuperAdminPaymentsView';

export function SuperAdminPlansView({
  plans,
  tenants,
  onSavePlan,
  onToggleArchivePlan,
  onChangeTenantPlan,
  onAskConfirm,
}: {
  plans: SuperAdminPlanConfig[];
  tenants: TenantAccount[];
  onSavePlan: (plan: SuperAdminPlanConfig, isEdit: boolean) => void;
  onToggleArchivePlan: (planId: string) => void;
  onChangeTenantPlan: (tenantId: string, plan: SubscriptionPlan) => void;
  onAskConfirm: (action: OwnerConfirmAction) => void;
}) {
  const [billingView, setBillingView] = useState<'monthly' | 'yearly'>('monthly');
  const [editing, setEditing] = useState<SuperAdminPlanConfig | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newFeature, setNewFeature] = useState('');

  const stats = useMemo(() => {
    const activePlans = plans.filter((p) => p.status === 'Active').length;
    const totalMrr = tenants
      .filter((t) => t.status === 'Active')
      .reduce((sum, t) => sum + t.monthlyPrice, 0);
    const paidCount = tenants.filter((t) => t.paymentStatus === 'Paid').length;
    return { activePlans, totalMrr, paidCount };
  }, [plans, tenants]);

  const openNew = () => {
    setEditing({
      id: `plan-${Date.now()}`,
      name: '',
      tagline: '',
      description: '',
      monthlyPrice: 7999,
      yearlyPrice: 79990,
      setupFee: 0,
      discountPct: 17,
      billingCycle: 'Both',
      warehouseLimit: 3,
      employeeLimit: 20,
      skuLimit: 10000,
      storageLimitGb: 50,
      apiCallsPerMonth: 100000,
      trialDays: 14,
      supportTier: 'Priority Chat (12h)',
      slaUptime: '99.9%',
      isPopular: false,
      includesCustomRoles: true,
      includesAuditExports: true,
      includesApiAccess: false,
      includesColdChainTracking: false,
      includesMultiRegion: false,
      includesWhiteLabel: false,
      features: [
        'Multi-warehouse inventory',
        'Role-based access control',
        'Barcode picking & packing',
      ],
      status: 'Active',
    });
    setNewFeature('');
    setIsNew(true);
    setError(null);
  };

  const addFeature = () => {
    if (!editing) return;
    const trimmed = newFeature.trim();
    if (!trimmed) return;
    if (!editing.features.includes(trimmed)) {
      setEditing({ ...editing, features: [...editing.features, trimmed] });
    }
    setNewFeature('');
  };

  const removeFeature = (feat: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      features: editing.features.filter((f) => f !== feat),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const err = validatePlanConfig(editing);
    if (err) {
      setError(err);
      return;
    }
    onSavePlan(editing, !isNew);
    setEditing(null);
  };

  const getTierVisual = (p: SuperAdminPlanConfig) => {
    const lower = p.name.toLowerCase();
    if (lower.includes('enterprise')) {
      return {
        isDark: true,
        icon: Building2,
        iconBox: 'bg-[#C89238]/20 text-[#F4D58B] ring-1 ring-[#C89238]/40',
        cardCls:
          'border-[#3D2C1D] bg-gradient-to-br from-[#23180E] via-[#2B1E12] to-[#1A120A] text-white shadow-[0_14px_34px_-14px_rgba(29,20,12,0.65)]',
        accentBar: 'from-[#F4D58B] via-[#C89238] to-[#8F631B]',
        checkCls: 'bg-[#C89238]/25 text-[#F4D58B]',
        quotaCls: 'border-white/10 bg-white/5 text-[#EFE2CC]',
        subtextCls: 'text-[#D8C4A8]',
        editBtnCls:
          'bg-gradient-to-r from-[#F4D58B] to-[#D69E3B] text-[#22160C] hover:brightness-105',
        archiveBtnCls:
          'border-white/20 bg-white/5 text-[#EFE2CC] hover:bg-white/10',
      };
    }
    if (p.isPopular || lower.includes('growth')) {
      return {
        isDark: false,
        icon: Crown,
        iconBox:
          'bg-gradient-to-br from-[#F4D58B] to-[#D69E2E] text-[#22160C] shadow-xs',
        cardCls:
          'border-[#D69E2E] bg-gradient-to-b from-[#FFFDF8] via-white to-[#FBF4E4] text-[#2B1E12] ring-2 ring-[#D69E2E]/20 shadow-[0_14px_32px_-12px_rgba(200,146,56,0.28)]',
        accentBar: 'from-[#DA6B3F] via-[#D69E2E] to-[#F4D58B]',
        checkCls: 'bg-amber-100 text-[#B47A1E]',
        quotaCls: 'border-[#EAD8B5] bg-[#FBF6EC] text-[#4A321F]',
        subtextCls: 'text-[#7A634A]',
        editBtnCls:
          'bg-gradient-to-r from-[#2E1F13] to-[#4A321F] text-[#FCE8B3] hover:brightness-110',
        archiveBtnCls:
          'border-[#DECBB0] bg-white text-[#7A634A] hover:bg-[#FBF5E8]',
      };
    }
    return {
      isDark: false,
      icon: Zap,
      iconBox: 'bg-[#E8F4EE] text-[#169868] ring-1 ring-[#C6E5D5]',
      cardCls:
        'border-[#EFE3CF] bg-white text-[#2B1E12] shadow-[0_8px_24px_-12px_rgba(43,30,18,0.12)]',
      accentBar: 'from-[#169868] via-[#4BB88E] to-[#C89238]',
      checkCls: 'bg-emerald-50 text-emerald-600',
      quotaCls: 'border-[#EFE3CF] bg-[#FBF6EC] text-[#4A321F]',
      subtextCls: 'text-[#7A634A]',
      editBtnCls: 'bg-[#2B1E12] text-[#FCE8B3] hover:bg-[#3F2C1B]',
      archiveBtnCls:
        'border-[#DECBB0] bg-white text-[#7A634A] hover:bg-[#FBF5E8]',
    };
  };

  return (
    <div className="space-y-6">
      {/* Header + Billing Toggle + Create CTA */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-[#EFE3CF] bg-gradient-to-r from-white via-[#FFFDF8] to-[#FBF3E2] p-5 shadow-[0_6px_22px_-12px_rgba(43,30,18,0.12)]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF3E0] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8A611E] ring-1 ring-[#E8D8BC]">
            <Sparkles className="h-3 w-3 text-[#C89238]" /> SaaS Pricing Matrix
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#2B1E12]">
            Subscription Plans &amp; Limits
          </h1>
          <p className="mt-0.5 text-xs text-[#7A634A]">
            Configure pricing tiers, warehouse &amp; team quotas, and manage
            tenant upgrades in a pure card layout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-[#E5D4B8] bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setBillingView('monthly')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                billingView === 'monthly'
                  ? 'bg-[#2B1E12] text-[#FCE8B3]'
                  : 'text-[#7A634A] hover:text-[#2B1E12]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingView('yearly')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                billingView === 'yearly'
                  ? 'bg-[#2B1E12] text-[#FCE8B3]'
                  : 'text-[#7A634A] hover:text-[#2B1E12]'
              }`}
            >
              Yearly <span className="text-emerald-600">-17%</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openNew}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
          >
            <Plus className="h-3.5 w-3.5" /> Create Plan
          </button>
        </div>
      </div>

      {/* 3 Compact Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-[#EFE3CF] bg-white px-5 py-4 shadow-2xs">
          <div>
            <p className="text-[11px] font-semibold text-[#7A634A]">
              Active Plans
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#2B1E12] tabular-nums">
              {stats.activePlans}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF3E0] text-[#C89238]">
            <Crown className="h-5 w-5" />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-[#EFE3CF] bg-white px-5 py-4 shadow-2xs">
          <div>
            <p className="text-[11px] font-semibold text-[#7A634A]">
              Active Monthly Revenue
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#169868] tabular-nums">
              {formatCurrencyInr(stats.totalMrr)}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Sparkles className="h-5 w-5" />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-[#EFE3CF] bg-white px-5 py-4 shadow-2xs">
          <div>
            <p className="text-[11px] font-semibold text-[#7A634A]">
              Paid Tenants
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#2B1E12] tabular-nums">
              {stats.paidCount} / {tenants.length}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-[#8046B8]">
            <ShieldCheck className="h-5 w-5" />
          </span>
        </div>
      </div>

      {/* Premium Plan Cards Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {plans.map((p) => {
          const v = getTierVisual(p);
          const TierIcon = v.icon;
          const subscriberCount = tenants.filter(
            (t) => t.plan.toLowerCase() === p.name.toLowerCase()
          ).length;
          const displayPrice =
            billingView === 'monthly' ? p.monthlyPrice : p.yearlyPrice;
          const periodLabel = billingView === 'monthly' ? '/mo' : '/yr';

          return (
            <div
              key={p.id}
              className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border transition hover:-translate-y-1 ${v.cardCls} ${
                p.status === 'Archived' ? 'opacity-70 grayscale-[35%]' : ''
              }`}
            >
              <div className={`h-1.5 w-full bg-gradient-to-r ${v.accentBar}`} />

              <div className="flex flex-1 flex-col p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${v.iconBox}`}
                    >
                      <TierIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold tracking-tight">
                        {p.name}
                      </h3>
                      <p className={`text-[11px] ${v.subtextCls}`}>
                        {p.tagline}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      p.status === 'Active'
                        ? v.isDark
                          ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30'
                          : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-[#F3E8D3] text-[#7A634A]'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                {/* Price */}
                <div className="mt-5 flex flex-wrap items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight tabular-nums">
                    {formatCurrencyInr(displayPrice)}
                  </span>
                  <span className={`text-xs font-semibold ${v.subtextCls}`}>
                    {periodLabel}
                  </span>
                  {subscriberCount > 0 && (
                    <span
                      className={`ml-auto rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        v.isDark
                          ? 'bg-white/10 text-[#F4D58B]'
                          : 'bg-[#FBF3E0] text-[#8A611E]'
                      }`}
                    >
                      {subscriberCount}{' '}
                      {subscriberCount === 1 ? 'tenant' : 'tenants'}
                    </span>
                  )}
                </div>
                <p className={`mt-1 text-[11px] ${v.subtextCls}`}>
                  {billingView === 'monthly'
                    ? `${formatCurrencyInr(p.yearlyPrice)}/yr billed annually`
                    : `${formatCurrencyInr(p.monthlyPrice)}/mo billed monthly`}
                  {p.slaUptime ? ` · ${p.slaUptime} SLA` : ''}
                </p>

                {/* Quotas 2x2 Grid */}
                <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] font-semibold">
                  <div
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 ${v.quotaCls}`}
                  >
                    <Warehouse className="h-3.5 w-3.5 shrink-0 opacity-80" />
                    <span>{p.warehouseLimit} Hubs</span>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 ${v.quotaCls}`}
                  >
                    <Users className="h-3.5 w-3.5 shrink-0 opacity-80" />
                    <span>{p.employeeLimit} Users</span>
                  </div>
                  <div
                    className={`rounded-xl border px-3 py-2 ${v.quotaCls}`}
                  >
                    {p.trialDays}-day free trial
                  </div>
                  <div
                    className={`rounded-xl border px-3 py-2 ${v.quotaCls}`}
                  >
                    {p.skuLimit
                      ? `${p.skuLimit.toLocaleString()} SKUs`
                      : 'Unlimited SKUs'}
                  </div>
                </div>

                {/* Feature Checklist */}
                <ul className="mt-5 flex-1 space-y-2 text-xs">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${v.checkCls}`}
                      >
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      <span className={v.isDark ? 'text-[#F5EAD6]' : 'text-[#3D2C1D]'}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Card Footer Actions */}
                <div
                  className={`mt-6 flex gap-2 border-t pt-4 ${
                    v.isDark ? 'border-white/10' : 'border-[#EFE3CF]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(p);
                      setNewFeature('');
                      setIsNew(false);
                      setError(null);
                    }}
                    className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${v.editBtnCls}`}
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit Plan
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAskConfirm({
                        title: `${p.status === 'Active' ? 'Archive' : 'Restore'} Plan`,
                        message: `Are you sure you want to ${
                          p.status === 'Active' ? 'archive' : 'restore'
                        } ${p.name}?`,
                        confirmLabel: 'Confirm',
                        onConfirm: () => onToggleArchivePlan(p.id),
                      })
                    }
                    className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${v.archiveBtnCls}`}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    {p.status === 'Active' ? 'Archive' : 'Restore'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tenant Subscriptions — Cards Only (No Table) */}
      <TenantSubscriptionCards
        tenants={tenants}
        onChangeTenantPlan={onChangeTenantPlan}
      />

      {editing && (
        <SuperAdminPlanFormModal
          editing={editing}
          isNew={isNew}
          error={error}
          newFeature={newFeature}
          onNewFeatureChange={setNewFeature}
          onAddFeature={addFeature}
          onRemoveFeature={removeFeature}
          onChange={setEditing}
          onClose={() => setEditing(null)}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
}
