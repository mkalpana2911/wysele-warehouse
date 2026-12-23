'use client';

import React, { useMemo, useState } from 'react';
import { FileText, Headphones, Lock, Save, Send } from 'lucide-react';
import type { SaasSupportTicket } from '../../types/saas';
import type { SuperAdminAuditLog, SuperAdminSystemSettings, SuperAdminTicketNote } from '../../types/superAdmin';

const SUPPORT_STAFF = ['Aarav Mehta (L3 Lead)', 'Sneha Iyer (Billing Ops)', 'Rohan Kulkarni (Platform SRE)'];

export function SuperAdminSupportView({
  tickets,
  notes,
  onReplyTicket,
  onAddTicketNote,
}: {
  tickets: SaasSupportTicket[];
  notes: SuperAdminTicketNote[];
  onReplyTicket: (ticketId: string, reply: string, resolve: boolean) => void;
  onAddTicketNote: (ticketId: string, isInternal: boolean, message: string) => void;
}) {
  const [selectedId, setSelectedId] = useState(tickets[0]?.id ?? '');
  const [assignedStaff, setAssignedStaff] = useState<Record<string, string>>({});
  const [replyText, setReplyText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [resolveOnSend, setResolveOnSend] = useState(false);

  const activeTicket = tickets.find((t) => t.id === selectedId) ?? tickets[0];
  const ticketNotes = notes.filter((n) => n.ticketId === activeTicket?.id);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    onAddTicketNote(activeTicket.id, isInternal, replyText.trim());
    if (!isInternal) onReplyTicket(activeTicket.id, replyText.trim(), resolveOnSend);
    setReplyText('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Support Tickets &amp; Resolution Desk</h1>
        <p className="text-xs text-[#887A68]">Assign support staff, log internal notes, and resolve tenant escalations.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-2">
          {tickets.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`w-full rounded-2xl border p-3.5 text-left text-xs transition ${
                activeTicket?.id === t.id ? 'border-[#C99A45] bg-[#FAF3E6]' : 'border-[#EDE3D4] bg-white hover:bg-[#FBF6ED]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#493722]">{t.id}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${t.status === 'Resolved' ? 'bg-[#829779]/15 text-[#5C6F54]' : 'bg-amber-100 text-amber-800'}`}>{t.status}</span>
              </div>
              <p className="mt-1 font-semibold text-[#493722]">{t.subject}</p>
              <p className="mt-0.5 text-[11px] text-[#887A68]">{t.businessName} · Priority: {t.priority}</p>
            </button>
          ))}
        </div>

        {activeTicket && (
          <div className="lg:col-span-2 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDE3D4] pb-3">
              <div className="flex items-center gap-2">
                <Headphones className="h-4 w-4 text-[#C99A45]" />
                <div>
                  <h3 className="text-sm font-bold text-[#493722]">{activeTicket.subject}</h3>
                  <p className="text-[11px] text-[#887A68]">{activeTicket.businessName} · Created: {activeTicket.createdAt}</p>
                </div>
              </div>
              <select
                value={assignedStaff[activeTicket.id] ?? SUPPORT_STAFF[0]}
                onChange={(e) => setAssignedStaff((prev) => ({ ...prev, [activeTicket.id]: e.target.value }))}
                className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-2.5 py-1.5 text-xs"
              >
                {SUPPORT_STAFF.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="wf-scroll space-y-2 max-h-60 overflow-y-auto">
              {ticketNotes.map((n) => (
                <div key={n.id} className={`rounded-xl border p-3 ${n.isInternal ? 'border-amber-200 bg-amber-50/70' : 'border-[#EDE3D4] bg-[#FBF6ED]'}`}>
                  <p className="font-semibold text-[#493722]">{n.author} {n.isInternal && <span className="ml-1 text-[10px] text-amber-800">(Internal Note)</span>}</p>
                  <p className="mt-0.5 text-[#493722]">{n.message}</p>
                  <p className="mt-1 text-[10px] text-[#887A68]">{n.timestamp}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="space-y-2 border-t border-[#EDE3D4] pt-3">
              <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} rows={2} placeholder="Write response or internal note..." className="w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} /> Internal Note Only</label>
                  {!isInternal && <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={resolveOnSend} onChange={(e) => setResolveOnSend(e.target.checked)} /> Mark Resolved</label>}
                </div>
                <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 font-semibold text-white">
                  <Send className="h-3.5 w-3.5" /> Submit
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export function SuperAdminAuditView({
  auditLogs,
  globalSearch,
}: {
  auditLogs: SuperAdminAuditLog[];
  globalSearch: string;
}) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (categoryFilter !== 'All' && l.category !== categoryFilter) return false;
      if (!q) return true;
      return l.actorName.toLowerCase().includes(q) || l.action.toLowerCase().includes(q) || l.target.toLowerCase().includes(q);
    });
  }, [auditLogs, categoryFilter, search, globalSearch]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Platform Audit Logs (Immutable)</h1>
          <p className="text-xs text-[#887A68]">Tamper-evident record of admin actions, logins, status updates, and security events.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFE2CC] px-3 py-1.5 text-xs font-semibold text-[#493722]"><Lock className="h-3.5 w-3.5" /> Read-Only Ledger</span>
      </div>
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#EDE3D4] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search actor, action, or target..." className="flex-1 min-w-[200px] rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs" />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs">
          <option value="All">All Categories</option>
          <option value="Admin Activity">Admin Activity</option>
          <option value="Login History">Login History</option>
          <option value="Account Status">Account Status</option>
          <option value="Subscription Change">Subscription Change</option>
          <option value="Permission Change">Permission Change</option>
          <option value="Security Event">Security Event</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">Timestamp</th><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Action &amp; Target</th><th className="px-4 py-3">IP Address</th><th className="px-4 py-3">Outcome</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-2.5 text-[#887A68]">{l.timestamp}</td>
                <td className="px-4 py-2.5"><p className="font-semibold text-[#493722]">{l.actorName}</p><p className="text-[10px] text-[#887A68]">{l.actorRole}</p></td>
                <td className="px-4 py-2.5"><span className="inline-flex items-center gap-1 rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]"><FileText className="h-2.5 w-2.5" />{l.category}</span></td>
                <td className="px-4 py-2.5 text-[#493722]">{l.action} — <span className="font-semibold">{l.target}</span></td>
                <td className="px-4 py-2.5 font-mono text-[11px] text-[#887A68]">{l.ipAddress}</td>
                <td className="px-4 py-2.5"><span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${l.outcome === 'Success' ? 'bg-[#829779]/15 text-[#5C6F54]' : 'bg-rose-100 text-rose-700'}`}>{l.outcome}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SuperAdminSettingsView({
  settings,
  onSaveSettings,
}: {
  settings: SuperAdminSystemSettings;
  onSaveSettings: (next: SuperAdminSystemSettings) => void;
}) {
  const [draft, setDraft] = useState(settings);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Platform System Settings</h1>
        <p className="text-xs text-[#887A68]">Configure platform identity, account policies, security rules, notifications, and subscription defaults.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs md:grid-cols-2 text-xs">
        <label className="font-semibold text-[#493722]">Platform Name<input value={draft.platformName} onChange={(e) => setDraft({ ...draft, platformName: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
        <label className="font-semibold text-[#493722]">Support Email<input value={draft.supportEmail} onChange={(e) => setDraft({ ...draft, supportEmail: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
        <label className="font-semibold text-[#493722]">Default Currency<select value={draft.defaultCurrency} onChange={(e) => setDraft({ ...draft, defaultCurrency: e.target.value as 'INR' | 'USD' })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2"><option value="INR">INR (₹)</option><option value="USD">USD ($)</option></select></label>
        <label className="font-semibold text-[#493722]">Timezone<input value={draft.timezone} onChange={(e) => setDraft({ ...draft, timezone: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
        <label className="font-semibold text-[#493722]">Session Timeout (Minutes)<input type="number" min={10} value={draft.sessionTimeoutMins} onChange={(e) => setDraft({ ...draft, sessionTimeoutMins: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
        <label className="font-semibold text-[#493722]">Default Trial Duration (Days)<input type="number" min={0} value={draft.defaultTrialDays} onChange={(e) => setDraft({ ...draft, defaultTrialDays: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
        <div className="md:col-span-2 grid grid-cols-1 gap-2 sm:grid-cols-2 pt-2">
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.autoApproveOwners} onChange={(e) => setDraft({ ...draft, autoApproveOwners: e.target.checked })} /> Auto-Approve New Warehouse Owners</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.enforceMfaForAdmins} onChange={(e) => setDraft({ ...draft, enforceMfaForAdmins: e.target.checked })} /> Enforce MFA for Super Admins</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.notifyOnFailedPayment} onChange={(e) => setDraft({ ...draft, notifyOnFailedPayment: e.target.checked })} /> Alert on Failed Subscription Payments</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.maintenanceMode} onChange={(e) => setDraft({ ...draft, maintenanceMode: e.target.checked })} /> Enable Platform Maintenance Banner</label>
        </div>
        <div className="md:col-span-2 flex justify-end pt-2">
          <button type="button" onClick={() => onSaveSettings(draft)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-5 py-2 font-semibold text-white">
            <Save className="h-3.5 w-3.5" /> Save System Settings
          </button>
        </div>
      </div>
    </div>
  );
}
