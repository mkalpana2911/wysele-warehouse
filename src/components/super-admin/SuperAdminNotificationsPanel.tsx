'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  CreditCard,
  Mail,
  Megaphone,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import type { SaasAnnouncement, TenantAccount } from '../../types/saas';

type BroadcastCategory = 'Announcement' | 'Maintenance' | 'Billing Alert' | 'Security';

const TEMPLATES: Array<{
  label: string;
  category: BroadcastCategory;
  title: string;
  audience: SaasAnnouncement['audience'];
  message: string;
}> = [
  {
    label: 'Maintenance Window',
    category: 'Maintenance',
    title: 'Scheduled Platform Maintenance — Sunday 02:00 IST',
    audience: 'All Owners',
    message:
      'We will perform a zero-downtime database & search index upgrade this Sunday at 02:00 IST. Expected duration: 20 minutes.',
  },
  {
    label: 'Feature Release',
    category: 'Announcement',
    title: 'New Digital Agreement & e-Stamp Compliance Flow Live',
    audience: 'All Owners',
    message:
      'Warehouse onboarding now supports 2-party digital signatures, optional thumb impressions, and automated workspace activation.',
  },
  {
    label: 'Payment Reminder',
    category: 'Billing Alert',
    title: 'Upcoming Subscription Renewal Reminder',
    audience: 'Enterprise',
    message:
      'Please verify your billing contact and settle upcoming subscription invoices before your renewal date to keep all hubs active.',
  },
  {
    label: 'Onboarding Action',
    category: 'Security',
    title: 'Action Required: Complete Agreement & Address Proof',
    audience: 'Pending Owners',
    message:
      'Your onboarding request is in review. Log in to verify your address proof document and execute the SaaS Master Service Agreement.',
  },
];

const CATEGORY_META: Record<
  BroadcastCategory,
  {
    icon: React.ComponentType<{ className?: string }>;
    badge: string;
    ring: string;
  }
> = {
  Announcement: {
    icon: Megaphone,
    badge: 'bg-[#FBF2DF] text-[#8A611E] ring-1 ring-[#EAD8B5]',
    ring: 'bg-gradient-to-br from-[#F4D58B] to-[#D69E2E] text-[#2B1E12]',
  },
  Maintenance: {
    icon: Wrench,
    badge: 'bg-orange-50 text-[#C85A32] ring-1 ring-orange-200',
    ring: 'bg-gradient-to-br from-[#DA6B3F] to-[#B04922] text-white',
  },
  'Billing Alert': {
    icon: CreditCard,
    badge: 'bg-purple-50 text-[#8046B8] ring-1 ring-purple-200',
    ring: 'bg-gradient-to-br from-[#9C5FD6] to-[#7439AE] text-white',
  },
  Security: {
    icon: ShieldCheck,
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    ring: 'bg-gradient-to-br from-[#20B37B] to-[#138A5C] text-white',
  },
};

export function SuperAdminNotificationsPanel({
  announcements,
  tenants,
  onPublishAnnouncement,
}: {
  announcements: SaasAnnouncement[];
  tenants: TenantAccount[];
  onPublishAnnouncement: (input: {
    title: string;
    audience: SaasAnnouncement['audience'];
    message: string;
  }) => void;
}) {
  const [title, setTitle] = useState('');
  const [audience, setAudience] =
    useState<SaasAnnouncement['audience']>('All Owners');
  const [selectedTenant, setSelectedTenant] = useState(
    tenants[0]?.businessName ?? ''
  );
  const [category, setCategory] = useState<BroadcastCategory>('Announcement');
  const [message, setMessage] = useState('');
  const [channels, setChannels] = useState({
    inApp: true,
    email: true,
    push: false,
  });
  const [filterAudience, setFilterAudience] = useState<
    'All' | SaasAnnouncement['audience']
  >('All');
  const [historySearch, setHistorySearch] = useState('');

  const pendingOwnersCount = tenants.filter(
    (t) => t.status === 'Pending Approval'
  ).length;
  const enterpriseCount = tenants.filter((t) => t.plan === 'Enterprise').length;

  const audienceCount =
    audience === 'All Owners'
      ? tenants.length
      : audience === 'Enterprise'
      ? enterpriseCount
      : pendingOwnersCount;

  const filteredAnnouncements = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return announcements.filter((a) => {
      if (filterAudience !== 'All' && a.audience !== filterAudience) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        a.audience.toLowerCase().includes(q)
      );
    });
  }, [announcements, filterAudience, historySearch]);

  const applyTemplate = (tpl: (typeof TEMPLATES)[number]) => {
    setCategory(tpl.category);
    setTitle(tpl.title);
    setAudience(tpl.audience);
    setMessage(tpl.message);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const channelList = [
      channels.inApp ? 'In-App' : null,
      channels.email ? 'Email' : null,
      channels.push ? 'Push' : null,
    ]
      .filter(Boolean)
      .join(', ');
    const targetPrefix =
      audience === 'All Owners' || !selectedTenant
        ? ''
        : `[Target: ${selectedTenant}] `;
    const finalMsg = `${targetPrefix}${message.trim()}${
      channelList ? ` · (${category} via ${channelList})` : ''
    }`;
    onPublishAnnouncement({ title: title.trim(), audience, message: finalMsg });
    setTitle('');
    setMessage('');
  };

  const ActiveIcon = CATEGORY_META[category].icon;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE3CF] bg-gradient-to-r from-[#FBF3E2] via-white to-[#F7ECE0] px-6 py-5 shadow-[0_6px_22px_-10px_rgba(43,30,18,0.08)]">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E1F13] to-[#4A321F] text-[#F4D58B] shadow-sm">
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#2B1E12]">
              Platform Notifications &amp; Broadcasts
            </h1>
            <p className="mt-0.5 text-xs text-[#7A634A]">
              Send real-time announcements, maintenance notices, billing alerts, and
              compliance updates to warehouse owners.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
          <CheckCircle2 className="h-3.5 w-3.5" /> Broadcast Engine Online
        </span>
      </div>

      {/* 4 Premium KPI Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-4 shadow-[0_4px_18px_-8px_rgba(43,30,18,0.07)]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-[#7A634A]">
              Broadcasts Sent
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FBF2DF] text-[#C89238]">
              <Bell className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2B1E12] tabular-nums">
            {announcements.length}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#8A7055]">
            Active platform notices
          </p>
        </div>

        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-4 shadow-[0_4px_18px_-8px_rgba(43,30,18,0.07)]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-[#7A634A]">
              Total Owners Reached
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-50 text-[#C85A32]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2B1E12] tabular-nums">
            {tenants.length}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#8A7055]">
            {enterpriseCount} Enterprise · {pendingOwnersCount} Pending
          </p>
        </div>

        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-4 shadow-[0_4px_18px_-8px_rgba(43,30,18,0.07)]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-[#7A634A]">
              Delivery Success Rate
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700 tabular-nums">
            100%
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#8A7055]">
            Zero bounced broadcasts
          </p>
        </div>

        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-4 shadow-[0_4px_18px_-8px_rgba(43,30,18,0.07)]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-[#7A634A]">
              Pending Alerts
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-50 text-[#8046B8]">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#8046B8] tabular-nums">
            {pendingOwnersCount}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#8A7055]">
            Onboarding owners to notify
          </p>
        </div>
      </div>

      {/* 2-Column Compose Studio + Live Preview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="lg:col-span-8 rounded-2xl border border-[#EFE3CF] bg-white p-5 shadow-[0_6px_24px_-10px_rgba(43,30,18,0.08)] space-y-4 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EDE2] pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#2B1E12]">
              <Sparkles className="h-4 w-4 text-[#C89238]" /> Compose New
              Broadcast
            </h2>
            <span className="text-[11px] font-medium text-[#7A634A]">
              Est. reach:{' '}
              <strong className="text-[#2B1E12]">
                {audienceCount} {audienceCount === 1 ? 'owner' : 'owners'}
              </strong>
            </span>
          </div>

          {/* Quick Templates */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#8A7055] mr-1">
              Templates:
            </span>
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="rounded-full border border-[#E5D4B8] bg-[#FBF6EC] px-2.5 py-1 text-[10px] font-semibold text-[#4A321F] transition hover:border-[#C89238] hover:bg-[#F4E7CE] cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CATEGORY_META) as BroadcastCategory[]).map((cat) => {
              const Icon = CATEGORY_META[cat].icon;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#2B1E12] text-[#FCE8B3] shadow-xs'
                      : 'border border-[#E5D4B8] bg-white text-[#6E5840] hover:bg-[#FBF5E8]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {cat}
                </button>
              );
            })}
          </div>

          {/* Inputs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="sm:col-span-1 font-semibold text-[#4A321F]">
              Broadcast Title *
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Scheduled Maintenance"
                className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3.5 py-2 font-normal text-[#2B1E12] placeholder:text-[#9A8265] focus:border-[#C89238] focus:bg-white focus:outline-none"
                required
              />
            </label>
            <label className="font-semibold text-[#4A321F]">
              Target Audience
              <select
                value={audience}
                onChange={(e) =>
                  setAudience(e.target.value as SaasAnnouncement['audience'])
                }
                className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12] focus:outline-none"
              >
                <option value="All Owners">All Warehouse Owners</option>
                <option value="Enterprise">Enterprise Tier Owners</option>
                <option value="Pending Owners">Pending Approval Owners</option>
              </select>
            </label>
            <label className="font-semibold text-[#4A321F]">
              Focus Tenant
              <select
                value={selectedTenant}
                onChange={(e) => setSelectedTenant(e.target.value)}
                disabled={audience === 'All Owners'}
                className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12] disabled:opacity-50 focus:outline-none"
              >
                {tenants.map((t) => (
                  <option key={t.id} value={t.businessName}>
                    {t.businessName}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block font-semibold text-[#4A321F]">
            <div className="flex items-center justify-between">
              <span>Message Body *</span>
              <span className="text-[10px] font-normal text-[#8A7055] tabular-nums">
                {message.length} / 500
              </span>
            </div>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 500))}
              placeholder="Write a clear announcement, maintenance notice, or billing reminder..."
              rows={4}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3.5 py-2.5 font-normal text-[#2B1E12] placeholder:text-[#9A8265] focus:border-[#C89238] focus:bg-white focus:outline-none"
              required
            />
          </label>

          {/* Delivery Channels + Submit */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EDE2] pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wide text-[#8A7055]">
                Channels:
              </span>
              {(
                [
                  { key: 'inApp', label: 'In-App', icon: Bell },
                  { key: 'email', label: 'Email', icon: Mail },
                  { key: 'push', label: 'Push', icon: Smartphone },
                ] as const
              ).map((ch) => {
                const Icon = ch.icon;
                const active = channels[ch.key];
                return (
                  <button
                    key={ch.key}
                    type="button"
                    onClick={() =>
                      setChannels((prev) => ({ ...prev, [ch.key]: !prev[ch.key] }))
                    }
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'border-[#E5D4B8] bg-white text-[#8A7055]'
                    }`}
                  >
                    <Icon className="h-3 w-3" /> {ch.label}
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#C85A32] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_-6px_rgba(200,90,50,0.5)] transition hover:brightness-105 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> Send Broadcast
            </button>
          </div>
        </form>

        {/* Live Owner Inbox Preview */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#EFE3CF] bg-[#1C140D] p-5 text-white shadow-[0_8px_24px_-10px_rgba(28,20,13,0.45)] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#F4D58B]">
                Live Owner Preview
              </span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#E2D1B8]">
                {audience}
              </span>
            </div>

            <div className="rounded-2xl border border-[#D4A042]/30 bg-white p-4 text-[#2B1E12] shadow-sm space-y-2">
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${CATEGORY_META[category].ring}`}
                >
                  <ActiveIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${CATEGORY_META[category].badge}`}
                    >
                      {category}
                    </span>
                    <span className="text-[10px] text-[#9A8265]">Just now</span>
                  </div>
                  <p className="mt-1 text-xs font-bold leading-snug text-[#2B1E12]">
                    {title.trim() || 'Your announcement headline appears here'}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#6E5840]">
                    {message.trim() ||
                      'Start typing your message or select a quick template to preview how warehouse owners will see this alert.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-[11px] text-[#E2D1B8]">
            <p className="font-semibold text-white">Delivery Summary</p>
            <p className="mt-0.5">
              Reaches <strong>{audienceCount}</strong> tenant{' '}
              {audienceCount === 1 ? 'account' : 'accounts'} via{' '}
              {[
                channels.inApp ? 'In-App' : null,
                channels.email ? 'Email' : null,
                channels.push ? 'Push' : null,
              ]
                .filter(Boolean)
                .join(' + ') || 'No channel selected'}
              .
            </p>
          </div>
        </aside>
      </div>

      {/* Broadcast History */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'All Owners', 'Enterprise', 'Pending Owners'] as const).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilterAudience(f)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    filterAudience === f
                      ? 'bg-[#2B1E12] text-[#FCE8B3]'
                      : 'border border-[#EFE3CF] bg-white text-[#6E5840] hover:bg-[#FBF5E8]'
                  }`}
                >
                  {f}
                </button>
              )
            )}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A8265]" />
            <input
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Search sent broadcasts..."
              className="w-full rounded-xl border border-[#E5D4B8] bg-white pl-9 pr-3 py-1.5 text-xs text-[#2B1E12] focus:border-[#C89238] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredAnnouncements.length === 0 ? (
            <div className="rounded-2xl border border-[#EFE3CF] bg-white p-8 text-center text-xs text-[#7A634A]">
              No notifications match your current filter.
            </div>
          ) : (
            filteredAnnouncements.map((a, idx) => {
              const isMaint = a.title.toLowerCase().includes('maintenance');
              return (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE3CF] bg-white p-4 shadow-[0_4px_16px_-8px_rgba(43,30,18,0.06)] transition hover:border-[#DEC28A]"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isMaint
                          ? 'bg-gradient-to-br from-[#DA6B3F] to-[#B04922] text-white'
                          : idx % 2 === 0
                          ? 'bg-gradient-to-br from-[#F4D58B] to-[#D69E2E] text-[#2B1E12]'
                          : 'bg-gradient-to-br from-[#9C5FD6] to-[#7439AE] text-white'
                      }`}
                    >
                      {isMaint ? (
                        <Wrench className="h-4 w-4" />
                      ) : (
                        <Bell className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-[#2B1E12]">
                          {a.title}
                        </p>
                        <span className="rounded-full bg-[#FBF2DF] px-2.5 py-0.5 text-[10px] font-bold text-[#8A611E] ring-1 ring-[#EAD8B5]">
                          {a.audience}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#6E5840]">
                        {a.message}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-3 w-3" /> Delivered
                    </span>
                    <span className="text-[10px] font-medium text-[#8A7055] tabular-nums">
                      {a.createdAt}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
