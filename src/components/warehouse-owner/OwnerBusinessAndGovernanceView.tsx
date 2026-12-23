'use client';

import React, { useState } from 'react';
import {
  Building2,
  CreditCard,
  FileText,
  Lock,
  Plus,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DemoSessionUser } from '../../types/auth';
import type { TenantAccount, TenantWarehouse } from '../../types/saas';
import { OwnerProfileLocationsSection } from './OwnerProfileLocationsSection';
import type { AuditObservation, AuditSession, CorrectiveActionRecord } from '../../types/auditor';
import type { ErpBillingInvoice, ErpPurchaseOrder, ErpSalesOrder } from '../../types/erpModules';
import type { OwnerBusinessProfile, OwnerExpenseEntry } from '../../types/ownerPortal';

export function OwnerBusinessProfileView({
  profile,
  tenant,
  onSaveProfile,
  embedded = false,
}: {
  profile: OwnerBusinessProfile;
  tenant: TenantAccount;
  onSaveProfile: (next: OwnerBusinessProfile) => void;
  embedded?: boolean;
}) {
  const [draft, setDraft] = useState(profile);

  return (
    <div className="space-y-5">
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#493722]">Business Profile</h1>
            <p className="text-sm text-[#6B5D4D]">Manage your organization identity, registration, tax details, and compliance documents.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#829779]/15 px-3 py-1 text-xs font-semibold text-[#5C6F54]">{tenant.status} · {tenant.plan} Plan</span>
            {tenant.ownerActivationStatus && (
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tenant.ownerActivationStatus === 'ACCEPTED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                Account Activation: {tenant.ownerActivationStatus === 'ACCEPTED' ? 'Activated' : tenant.ownerActivationStatus}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-4 border-b border-[#EDE3D4] pb-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE2CC] text-lg font-bold text-[#C99A45]">
            {draft.logoInitials}
          </div>
          <div>
            <p className="text-base font-bold text-[#493722]">{draft.businessName}</p>
            <p className="text-xs text-[#6B5D4D]">{draft.category} · Tenant ID: {tenant.id}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
          <label className="font-semibold text-[#493722]">Business Name<input value={draft.businessName} onChange={(e) => setDraft({ ...draft, businessName: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
          <label className="font-semibold text-[#493722]">Business Category<input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
          <label className="font-semibold text-[#493722]">Registration No.<input value={draft.registrationNumber} onChange={(e) => setDraft({ ...draft, registrationNumber: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
          <label className="font-semibold text-[#493722]">GST / Tax ID<input value={draft.gstNumber} onChange={(e) => setDraft({ ...draft, gstNumber: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
          <label className="font-semibold text-[#493722]">Contact Email<input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
          <label className="font-semibold text-[#493722]">Contact Phone<input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
          <label className="md:col-span-2 font-semibold text-[#493722]">Business Address<input value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" /></label>
        </div>
        <div className="flex justify-end">
          <button type="button" onClick={() => onSaveProfile(draft)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer">
            <Save className="h-3.5 w-3.5" /> Save Business Profile
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-3">
        <h3 className="text-base font-bold text-[#493722] flex items-center gap-2"><Building2 className="h-4 w-4 text-[#C99A45]" /> Registered Business Documents</h3>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
          {profile.documents.map((doc) => (
            <div key={doc.id} className="flex items-center gap-2.5 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-xs">
              <FileText className="h-4 w-4 text-[#C99A45] shrink-0" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#493722]">{doc.name}</p>
                <p className="text-[11px] text-[#6B5D4D]">{doc.type} · {doc.uploadedAt}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function OwnerFinanceOverviewView({
  salesOrders,
  purchaseOrders,
  invoices,
  expenses,
  onAddExpense,
}: {
  salesOrders: ErpSalesOrder[];
  purchaseOrders: ErpPurchaseOrder[];
  invoices: ErpBillingInvoice[];
  expenses: OwnerExpenseEntry[];
  onAddExpense: (exp: Omit<OwnerExpenseEntry, 'id' | 'date'>) => void;
}) {
  const [category, setCategory] = useState<OwnerExpenseEntry['category']>('Utilities');
  const [description, setDescription] = useState('');
  const warehouseName = 'Hyderabad Warehouse';
  const [amount, setAmount] = useState(12500);

  const revenue = salesOrders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);
  const purchasesTotal = purchaseOrders.filter((p) => p.status !== 'Cancelled').reduce((s, p) => s + p.totalAmount, 0);
  const opEx = expenses.reduce((s, e) => s + e.amount, 0);
  const netPosition = revenue - (purchasesTotal + opEx);
  const pendingReceivables = invoices.filter((i) => i.partyType === 'Customer' && i.status !== 'Paid').reduce((s, i) => s + i.amount, 0);
  const pendingPayables = invoices.filter((i) => i.partyType === 'Supplier' && i.status !== 'Paid').reduce((s, i) => s + i.amount, 0);

  const chartData = [
    { name: 'Sales Revenue', amount: revenue },
    { name: 'Purchase Spend', amount: purchasesTotal },
    { name: 'Operational Expenses', amount: opEx },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#493722]">Financial Overview (Business Operations)</h1>
        <p className="text-sm text-[#6B5D4D]">Strictly separated from Super Admin WareFlow platform subscription billing. No live gateway is claimed.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5"><p className="text-xs text-[#6B5D4D]">Sales Revenue</p><p className="mt-1.5 text-2xl font-bold text-[#829779]">₹{revenue.toLocaleString('en-IN')}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5"><p className="text-xs text-[#6B5D4D]">Purchase + OpEx</p><p className="mt-1.5 text-2xl font-bold text-[#C99A45]">₹{(purchasesTotal + opEx).toLocaleString('en-IN')}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5"><p className="text-xs text-[#6B5D4D]">Pending Receivables</p><p className="mt-1.5 text-2xl font-bold text-[#4D8B86]">₹{pendingReceivables.toLocaleString('en-IN')}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5"><p className="text-xs text-[#6B5D4D]">Pending Payables</p><p className="mt-1.5 text-2xl font-bold text-rose-700">₹{pendingPayables.toLocaleString('en-IN')}</p></div>
      </div>

      <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-[#493722] flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-[#C99A45]" /> Profit &amp; Loss Breakdown</h3>
          <span className={`text-xs font-bold ${netPosition >= 0 ? 'text-[#829779]' : 'text-rose-700'}`}>Net: ₹{netPosition.toLocaleString('en-IN')}</span>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE3D4" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B5D4D' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6B5D4D' }} />
              <Tooltip />
              <Legend />
              <Bar name="Amount (₹)" dataKey="amount" fill="#C99A45" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!description.trim() || amount <= 0) return;
          onAddExpense({ category, description: description.trim(), warehouseName, amount });
          setDescription('');
        }}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs md:grid-cols-5 text-xs"
      >
        <select value={category} onChange={(e) => setCategory(e.target.value as OwnerExpenseEntry['category'])} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
          <option>Rent &amp; Lease</option><option>Utilities</option><option>Transport &amp; Freight</option><option>Labor &amp; Shifts</option><option>Packaging</option><option>Maintenance</option>
        </select>
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Expense description *" className="md:col-span-2 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
        <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C99A45] px-3 py-2 font-semibold text-white cursor-pointer">
          <Plus className="h-3.5 w-3.5" /> Record Expense
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Warehouse</th><th className="px-4 py-3">Description</th><th className="px-4 py-3 text-right">Amount</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {expenses.map((ex) => (
              <tr key={ex.id}>
                <td className="px-4 py-2.5 text-[#6B5D4D]">{ex.date}</td>
                <td className="px-4 py-2.5 font-semibold">{ex.category}</td>
                <td className="px-4 py-2.5 text-[#6B5D4D]">{ex.warehouseName}</td>
                <td className="px-4 py-2.5">{ex.description}</td>
                <td className="px-4 py-2.5 text-right font-bold text-[#493722]">₹{ex.amount.toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function OwnerAuditComplianceView({
  sessions,
  observations,
  correctiveActions,
  onSubmitResponse,
}: {
  sessions: AuditSession[];
  observations: AuditObservation[];
  correctiveActions: CorrectiveActionRecord[];
  onSubmitResponse: (findingId: string, response: string) => void;
}) {
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#493722]">Audit &amp; Compliance</h1>
          <p className="text-sm text-[#6B5D4D]">Connected to independent Auditor records. Owners may submit explanations and evidence, but cannot edit audits or self-approve corrective actions.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFE2CC] px-3 py-1.5 text-xs font-semibold text-[#493722]"><Lock className="h-3.5 w-3.5" /> Auditor Independence Enforced</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><p className="text-xs text-[#6B5D4D]">Scheduled / Active Audits</p><p className="mt-1 text-2xl font-bold text-[#C99A45]">{sessions.filter((s) => s.status !== 'Completed' && s.status !== 'Cancelled').length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><p className="text-xs text-[#6B5D4D]">Open Findings</p><p className="mt-1 text-2xl font-bold text-rose-700">{observations.filter((o) => o.status !== 'Closed').length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-4"><p className="text-xs text-[#6B5D4D]">Corrective Actions</p><p className="mt-1 text-2xl font-bold text-[#829779]">{correctiveActions.length}</p></div>
      </div>

      <div className="space-y-3">
        {observations.map((obs) => (
          <div key={obs.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#C99A45]" />
                <span className="font-bold text-[#493722]">{obs.title} ({obs.id})</span>
                <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold">{obs.severity}</span>
              </div>
              <span className="rounded-full bg-[#FBF6ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#6B5D4D]">{obs.status}</span>
            </div>
            <p className="text-[#6B5D4D]">{obs.description} · {obs.warehouseName}</p>
            <div className="flex justify-end">
              <button type="button" onClick={() => setReplyId(obs.id)} className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1 font-semibold text-[#493722] hover:bg-[#EFE2CC] cursor-pointer">
                Submit Management Response
              </button>
            </div>
          </div>
        ))}
      </div>

      {replyId && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!replyText.trim()) return;
            onSubmitResponse(replyId, replyText.trim());
            setReplyText('');
            setReplyId(null);
          }}
          className="flex gap-2 rounded-2xl border border-[#E5C98E] bg-[#FAF3E6] p-4 text-xs"
        >
          <input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder={`Management response / evidence ref for ${replyId}...`} className="flex-1 rounded-xl border border-[#EDE3D4] bg-white px-3 py-2" required />
          <button type="submit" className="rounded-xl bg-[#C99A45] px-4 py-2 font-semibold text-white cursor-pointer">Submit</button>
        </form>
      )}
    </div>
  );
}

export function OwnerSettingsAndProfileView({
  mode,
  currentUser,
  tenant,
  profile,
  warehouses = [],
  onSaveProfile,
  onSaveSettings,
}: {
  mode: 'settings' | 'profile';
  currentUser: DemoSessionUser;
  tenant: TenantAccount;
  profile?: OwnerBusinessProfile;
  warehouses?: TenantWarehouse[];
  onSaveProfile?: (next: OwnerBusinessProfile) => void;
  onSaveSettings: (msg: string) => void;
}) {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [taxRate, setTaxRate] = useState('18');
  const [lowStockAlert, setLowStockAlert] = useState(true);
  const [mfaRequired, setMfaRequired] = useState(true);

  if (mode === 'profile') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#493722]">My Profile</h1>
            <p className="text-sm text-[#6B5D4D]">
              Manage your personal account, organization identity, registration,
              tax details, and compliance documents.
            </p>
          </div>
          <span className="rounded-full bg-[#829779]/15 px-3 py-1 text-xs font-semibold text-[#5C6F54]">
            {tenant.status} · {tenant.plan} Plan
          </span>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE2CC] text-[#C99A45]">
            <User className="h-6 w-6" />
          </div>
          <div className="text-sm">
            <p className="font-bold text-[#493722]">{currentUser.name}</p>
            <p className="text-[#6B5D4D]">
              {currentUser.email} · {currentUser.role}
            </p>
            <p className="mt-1 text-xs text-[#887A68]">
              Organization: {tenant.businessName} ({tenant.id})
            </p>
          </div>
        </div>

        {profile && onSaveProfile && (
          <OwnerBusinessProfileView
            profile={profile}
            tenant={tenant}
            onSaveProfile={onSaveProfile}
            embedded
          />
        )}

        <OwnerProfileLocationsSection warehouses={warehouses} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#493722]">Business Settings</h1>
        <p className="text-sm text-[#6B5D4D]">Tenant-scoped preferences only. Platform-wide Super Admin settings are isolated.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs md:grid-cols-2 text-xs">
        <label className="font-semibold text-[#493722]">
          Operating Currency
          <select value={currency} onChange={(e) => setCurrency(e.target.value as 'INR' | 'USD')} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            <option value="INR">INR (₹)</option><option value="USD">USD ($)</option>
          </select>
        </label>
        <label className="font-semibold text-[#493722]">
          Default GST / Tax Rate (%)
          <input value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="mt-1 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" />
        </label>
        <div className="md:col-span-2 space-y-2 pt-2">
          <label className="flex items-center gap-2"><input type="checkbox" checked={lowStockAlert} onChange={(e) => setLowStockAlert(e.target.checked)} /> Enable Low-Stock &amp; Capacity Threshold Notifications</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={mfaRequired} onChange={(e) => setMfaRequired(e.target.checked)} /> Require 2FA for Business Approvers</label>
        </div>
        <div className="md:col-span-2 flex justify-end">
          <button type="button" onClick={() => onSaveSettings(`Saved business settings (${currency}, GST ${taxRate}%)`)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-5 py-2 font-semibold text-white cursor-pointer">
            <Save className="h-3.5 w-3.5" /> Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
