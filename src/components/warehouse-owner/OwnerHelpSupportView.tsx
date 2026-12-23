'use client';

import React, { useMemo, useState } from 'react';
import {
  Clock,
  FileCheck2,
  Headphones,
  HelpCircle,
  LifeBuoy,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import type { ErpSupportTicket } from '../../types/erpModules';
import { ModalOverlay } from '../common/ModalOverlay';

const INITIAL_OWNER_TICKETS: ErpSupportTicket[] = [
  {
    id: 'SUP-2026-101',
    category: 'Inventory Issues',
    priority: 'Medium',
    subject: 'Bin capacity alert threshold calibration',
    description: 'Need help tuning low-stock alert thresholds for Hyderabad Hub.',
    assignedTo: 'WareFlow Support',
    status: 'In Progress',
    createdAt: '2026-12-18',
    notes: [
      {
        author: 'WareFlow Support',
        internal: false,
        text: 'We are reviewing your warehouse zone settings and will update shortly.',
        time: '2026-12-18 14:20',
      },
    ],
  },
];

const CATEGORIES: Array<ErpSupportTicket['category']> = [
  'Inventory Issues',
  'Order Issues',
  'Purchase Issues',
  'Shipment Issues',
  'Employee Issues',
  'Billing Issues',
  'Account Issues',
  'Technical Issues',
];

const PRIORITIES: Array<ErpSupportTicket['priority']> = [
  'Low',
  'Medium',
  'High',
];

const PRIORITY_STYLES: Record<ErpSupportTicket['priority'], string> = {
  Low: 'bg-slate-50 text-slate-600 ring-slate-200',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  High: 'bg-rose-50 text-rose-700 ring-rose-200',
};

const STATUS_STYLES: Record<ErpSupportTicket['status'], string> = {
  Open: 'bg-sky-50 text-sky-700 ring-sky-200',
  Assigned: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'In Progress': 'bg-[#FBF3E0] text-[#8A611E] ring-[#EAD8B5]',
  'Waiting for Response': 'bg-amber-50 text-amber-700 ring-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Closed: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export function OwnerHelpSupportView({
  ownerName,
  onNotify,
}: {
  ownerName: string;
  onNotify: (msg: string) => void;
}) {
  const [tickets, setTickets] = useState<ErpSupportTicket[]>(INITIAL_OWNER_TICKETS);
  const [statusFilter, setStatusFilter] = useState<'ALL' | ErpSupportTicket['status']>('ALL');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Ticket modal state (all fields start blank with placeholders)
  const [showModal, setShowModal] = useState(false);
  const [category, setCategory] = useState<'' | ErpSupportTicket['category']>('');
  const [priority, setPriority] = useState<ErpSupportTicket['priority']>('Medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const openTicketModal = (presetCategory?: ErpSupportTicket['category']) => {
    setCategory(presetCategory ?? '');
    setPriority('Medium');
    setSubject('');
    setDescription('');
    setFormError(null);
    setShowModal(true);
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !subject.trim() || !description.trim()) {
      setFormError('Please select a category and enter both subject and description.');
      return;
    }
    const id = `SUP-2026-${102 + tickets.length}`;
    setTickets((prev) => [
      {
        id,
        category,
        priority,
        subject: subject.trim(),
        description: description.trim(),
        assignedTo: 'WareFlow Support',
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
        notes: [],
      },
      ...prev,
    ]);
    setShowModal(false);
    setFormError(null);
    onNotify(`Support ticket ${id} submitted`);
  };

  const handlePostReply = (ticketId: string) => {
    const text = (replyDrafts[ticketId] ?? '').trim();
    if (!text) return;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              notes: [
                ...t.notes,
                {
                  author: ownerName,
                  internal: false,
                  text,
                  time: new Date().toISOString().slice(0, 16).replace('T', ' '),
                },
              ],
            }
          : t
      )
    );
    setReplyDrafts((prev) => ({ ...prev, [ticketId]: '' }));
    onNotify(`Reply posted on ${ticketId}`);
  };

  const handleStatusChange = (ticketId: string, status: ErpSupportTicket['status']) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
    );
    onNotify(`Ticket ${ticketId} marked ${status}`);
  };

  const filteredTickets = useMemo(
    () => (statusFilter === 'ALL' ? tickets : tickets.filter((t) => t.status === statusFilter)),
    [tickets, statusFilter]
  );

  const openCount = tickets.filter((t) => t.status === 'Open').length;
  const inProgressCount = tickets.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length;

  const quickCards: Array<{
    title: string;
    category: ErpSupportTicket['category'];
    desc: string;
    Icon: typeof LifeBuoy;
    tone: string;
    badge: string;
  }> = [
    {
      title: '24/7 Priority Desk',
      category: 'Order Issues',
      desc: 'Critical dispatch, inventory lock, or login escalations answered under 15 minutes.',
      Icon: LifeBuoy,
      tone: 'bg-rose-50 text-rose-600 ring-rose-200/70',
      badge: 'SLA < 15m',
    },
    {
      title: 'Onboarding & Documents',
      category: 'Account Issues',
      desc: 'Help with GST verification, agreement signing, or warehouse location setup.',
      Icon: FileCheck2,
      tone: 'bg-[#FBF3E0] text-[#B88022] ring-[#EAD8B5]',
      badge: 'Guided Setup',
    },
    {
      title: 'Billing & Upgrades',
      category: 'Billing Issues',
      desc: 'Need more warehouse pages, user seats, or custom API quotas? Request an upgrade.',
      Icon: Sparkles,
      tone: 'bg-emerald-50 text-emerald-600 ring-emerald-200/70',
      badge: 'Plan Scaling',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Premium Hero Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EFE3CF] bg-gradient-to-r from-[#FBF3E2] via-white to-[#F7ECE0] p-5 shadow-[0_6px_22px_-10px_rgba(43,30,18,0.08)]">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2B1E12] text-[#F7DF9E] shadow-xs">
            <HelpCircle className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-[#2B1E12]">Help &amp; Support</h1>
            <p className="mt-0.5 text-sm text-[#6E5840]">
              Raise support tickets, track resolutions, or reach the WareFlow operations desk.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#EDE3D4] bg-white px-2.5 py-1 font-semibold text-[#493722]">
                <Mail className="h-3.5 w-3.5 text-[#C99A45]" /> support@wareflow.io
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#EDE3D4] bg-white px-2.5 py-1 font-semibold text-[#493722]">
                <Phone className="h-3.5 w-3.5 text-[#C99A45]" /> +91 40 6812 4400
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openTicketModal()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" /> Raise Support Ticket
        </button>
      </div>

      {/* Interactive Quick-Help Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
        {quickCards.map(({ title, category: cat, desc, Icon, tone, badge }) => (
          <button
            key={title}
            type="button"
            onClick={() => openTicketModal(cat)}
            className="group rounded-2xl border border-[#EDE3D4] bg-white p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#C99A45] cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ring-1 ${tone}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="rounded-full bg-[#FBF6ED] px-2.5 py-0.5 text-[10px] font-bold text-[#7A5618]">
                {badge}
              </span>
            </div>
            <p className="mt-3 text-sm font-bold text-[#493722] group-hover:text-[#B48534] transition">
              {title}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#6B5D4D]">{desc}</p>
            <p className="mt-2.5 text-[11px] font-bold text-[#C99A45]">Start request →</p>
          </button>
        ))}
      </div>

      {/* Ticket Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EDE3D4] bg-white p-1 text-xs">
          {([
            { id: 'ALL', label: `All (${tickets.length})` },
            { id: 'Open', label: `Open (${openCount})` },
            { id: 'In Progress', label: `In Progress (${inProgressCount})` },
            { id: 'Resolved', label: `Resolved (${resolvedCount})` },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition ${
                statusFilter === item.id
                  ? 'bg-[#2B1E12] text-[#FCE8B3]'
                  : 'text-[#6B5D4D] hover:bg-[#FBF6ED]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#7A634A]">
          <Clock className="h-3.5 w-3.5 text-[#C99A45]" /> Avg. first response: 14 mins
        </span>
      </div>

      {/* Tickets Feed */}
      <div className="space-y-3">
        {filteredTickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#EDE3D4] bg-white px-6 py-10 text-center text-xs text-[#6B5D4D]">
            <Headphones className="mb-2 h-6 w-6 text-[#C99A45]/70" />
            <p className="font-semibold text-[#493722]">No support tickets in this view</p>
            <p className="mt-0.5">Click &ldquo;Raise Support Ticket&rdquo; whenever you need assistance.</p>
          </div>
        ) : (
          filteredTickets.map((t) => (
            <div key={t.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3.5 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#FBF3E0] px-2 py-0.5 font-mono text-[10px] font-bold text-[#8A611E] ring-1 ring-[#EAD8B5]">
                      {t.id}
                    </span>
                    <span className="rounded-full bg-[#FBF6ED] px-2.5 py-0.5 text-[10px] font-semibold text-[#6B5D4D]">
                      {t.category}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${PRIORITY_STYLES[t.priority]}`}>
                      {t.priority}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#2B1E12]">{t.subject}</h3>
                  <p className="text-[#6B5D4D]">{t.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${STATUS_STYLES[t.status]}`}>
                    {t.status}
                  </span>
                  <select
                    value={t.status}
                    onChange={(e) => handleStatusChange(t.id, e.target.value as ErpSupportTicket['status'])}
                    className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5 py-1 text-[11px] font-semibold text-[#493722] cursor-pointer"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              {t.notes.length > 0 && (
                <div className="space-y-2 border-t border-[#F0E6D8] pt-3">
                  {t.notes.map((n, idx) => (
                    <div key={`${t.id}-note-${idx}`} className="flex items-start gap-2.5 rounded-xl bg-[#FBF6ED] p-3">
                      <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C99A45]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-[#493722]">
                          {n.author} <span className="ml-1.5 font-normal text-[#9A8A76]">{n.time}</span>
                        </p>
                        <p className="mt-0.5 text-[#5C4A34]">{n.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <input
                  value={replyDrafts[t.id] ?? ''}
                  onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))}
                  placeholder="Write a reply or update..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handlePostReply(t.id);
                    }
                  }}
                  className="flex-1 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 text-xs text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C99A45] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handlePostReply(t.id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-bold text-white hover:bg-[#B48534]"
                >
                  <Send className="h-3.5 w-3.5" /> Reply
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Support Ticket Modal */}
      <ModalOverlay
        open={showModal}
        onClose={() => setShowModal(false)}
        maxWidthClass="max-w-lg"
        subtitle="WareFlow Support Desk"
        title={
          <>
            <Headphones className="h-4 w-4 text-[#C89238]" />
            Raise Support Ticket
          </>
        }
      >
        <form onSubmit={handleSubmitTicket} noValidate className="space-y-4 text-xs">
          {formError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
              {formError}
            </p>
          )}

          <label className="block font-semibold text-[#4A321F]">
            Category *
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as '' | ErpSupportTicket['category'])}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12] focus:border-[#C89238] focus:bg-white focus:outline-none"
            >
              <option value="">Select support category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <div>
            <span className="block font-semibold text-[#4A321F]">Priority *</span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`cursor-pointer rounded-xl border py-2 text-[11px] font-bold transition ${
                    priority === p
                      ? 'border-[#2B1E12] bg-[#2B1E12] text-[#FCE8B3]'
                      : 'border-[#DECBB0] bg-[#FBF6EC] text-[#6B5D4D] hover:bg-[#EFE2CC]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <label className="block font-semibold text-[#4A321F]">
            Subject *
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of the issue"
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block font-semibold text-[#4A321F]">
            Detailed Description *
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened, affected warehouse or SKU, and steps to reproduce..."
              className="mt-1 w-full resize-none rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none"
            />
          </label>

          <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A] hover:bg-[#FBF6EC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105"
            >
              <Send className="h-3.5 w-3.5" /> Submit Ticket
            </button>
          </div>
        </form>
      </ModalOverlay>
    </div>
  );
}
