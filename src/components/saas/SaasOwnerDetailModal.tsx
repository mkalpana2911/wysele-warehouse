'use client';

import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import type {
  SubscriptionPlan,
  TenantAccount,
  TenantEmployee,
  TenantWarehouse,
} from '../../types/saas';

interface SaasOwnerDetailModalProps {
  tenant: TenantAccount;
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  onClose: () => void;
  onApprove: (tenantId: string) => void;
  onReject: (tenantId: string, reason: string) => void;
  onSuspend: (tenantId: string, reason: string) => void;
  onActivate: (tenantId: string) => void;
  onChangePlan: (tenantId: string, plan: SubscriptionPlan) => void;
}

export function SaasOwnerDetailModal({
  tenant,
  warehouses,
  employees,
  onClose,
  onApprove,
  onReject,
  onSuspend,
  onActivate,
  onChangePlan,
}: SaasOwnerDetailModalProps) {
  const [actionMode, setActionMode] = useState<'none' | 'suspend' | 'reject'>(
    'none'
  );
  const [reason, setReason] = useState('');

  const handleConfirmReason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    if (actionMode === 'suspend') {
      onSuspend(tenant.id, reason.trim());
    } else if (actionMode === 'reject') {
      onReject(tenant.id, reason.trim());
    }
    setActionMode('none');
    setReason('');
  };

  return (
    <div
      onClick={onClose}
      className="wf-scroll fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-5 text-xs"
      >
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101B2D] text-[#D6B779]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#101B2D]">
                {tenant.businessName}
              </h3>
              <p className="text-slate-500">
                {tenant.id} &middot; Status:{' '}
                <strong className="text-[#101B2D]">{tenant.status}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-[#101B2D] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Business & Owner Info */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[#F5F3EE] p-3.5 space-y-1.5">
            <p className="font-bold text-[#101B2D]">Owner Contact</p>
            <p className="font-semibold text-slate-700">{tenant.ownerName}</p>
            <p className="flex items-center gap-1.5 text-slate-600">
              <Mail className="h-3.5 w-3.5" /> {tenant.ownerEmail}
            </p>
            <p className="flex items-center gap-1.5 text-slate-600">
              <Phone className="h-3.5 w-3.5" /> {tenant.ownerPhone}
            </p>
          </div>
          <div className="rounded-xl bg-[#F5F3EE] p-3.5 space-y-1.5">
            <p className="font-bold text-[#101B2D]">Business &amp; Plan</p>
            <p className="text-slate-700">
              Reg No:{' '}
              <span className="font-mono font-semibold">
                {tenant.registrationNumber ?? 'Pending Verification'}
              </span>
            </p>
            <p className="flex items-start gap-1.5 text-slate-600">
              <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>{tenant.businessAddress ?? `${tenant.country}`}</span>
            </p>
            <p className="text-slate-700">
              Registered: <strong>{tenant.registeredAt}</strong> &middot;
              Renewal: <strong>{tenant.renewalDate}</strong>
            </p>
          </div>
        </div>

        {tenant.statusReason && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-700">
            <strong>Status Reason:</strong> {tenant.statusReason}
          </div>
        )}

        {/* Metrics + Subscription Switcher */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-slate-500">Warehouses</p>
            <p className="mt-1 text-lg font-bold text-[#101B2D]">
              {warehouses.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-slate-500">Employees</p>
            <p className="mt-1 text-lg font-bold text-[#101B2D]">
              {employees.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-slate-500 mb-1">Subscription Plan</p>
            <select
              value={tenant.plan}
              onChange={(e) =>
                onChangePlan(tenant.id, e.target.value as SubscriptionPlan)
              }
              className="h-8 w-full rounded-lg border border-slate-200 px-2 font-semibold text-[#101B2D]"
            >
              <option value="Starter">Starter</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>
        </div>

        {/* Registered Warehouses List */}
        <div className="space-y-1.5">
          <p className="font-bold text-[#101B2D]">Registered Warehouses</p>
          {warehouses.length === 0 ? (
            <p className="text-slate-500">No warehouses registered yet.</p>
          ) : (
            <div className="wf-scroll max-h-36 overflow-y-auto space-y-1.5">
              {warehouses.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                >
                  <div>
                    <span className="font-semibold text-[#101B2D]">
                      {w.name}
                    </span>{' '}
                    <span className="text-slate-500">
                      ({w.city}, {w.state})
                    </span>
                  </div>
                  <span className="text-slate-600">
                    {w.productCount} products &middot; {w.employeeCount} staff
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Suspend / Reject Reason Input */}
        {actionMode !== 'none' && (
          <form
            onSubmit={handleConfirmReason}
            className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5"
          >
            <p className="font-bold text-[#101B2D]">
              {actionMode === 'suspend'
                ? 'Suspend Owner Account (Data preserved, login blocked)'
                : 'Reject Registration Application'}
            </p>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter audit reason..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActionMode('none')}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white cursor-pointer"
              >
                Confirm {actionMode === 'suspend' ? 'Suspension' : 'Rejection'}
              </button>
            </div>
          </form>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
          {tenant.status === 'Pending Approval' && (
            <>
              <button
                type="button"
                onClick={() => onApprove(tenant.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#101B2D] px-3.5 py-2 font-semibold text-[#D6B779] cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Approve Owner</span>
              </button>
              <button
                type="button"
                onClick={() => setActionMode('reject')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 font-semibold text-rose-700 cursor-pointer"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Reject</span>
              </button>
            </>
          )}
          {tenant.status === 'Active' && (
            <button
              type="button"
              onClick={() => setActionMode('suspend')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 font-semibold text-rose-700 cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Suspend Account</span>
            </button>
          )}
          {(tenant.status === 'Suspended' ||
            tenant.status === 'Inactive' ||
            tenant.status === 'Rejected') && (
            <button
              type="button"
              onClick={() => onActivate(tenant.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 font-semibold text-white cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Reactivate Account</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
