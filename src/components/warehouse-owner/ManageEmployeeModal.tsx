'use client';

import React, { useState } from 'react';
import { Mail, Save, Shield, X } from 'lucide-react';
import type {
  TenantEmployee,
  TenantRoleDefinition,
  TenantWarehouse,
} from '../../types/saas';

interface ManageEmployeeModalProps {
  employee: TenantEmployee;
  roles: TenantRoleDefinition[];
  warehouses: TenantWarehouse[];
  onClose: () => void;
  onSaveAccess: (
    empId: string,
    patch: {
      status?: TenantEmployee['status'];
      roleId?: string;
      assignedWarehouseIds?: string[];
      allWarehouses?: boolean;
    }
  ) => Promise<unknown>;
  onResendInvite: (empId: string) => Promise<{
    emailSent?: boolean;
    emailError?: string;
    invite?: { ok?: boolean; error?: string };
  } | void>;
}

export function ManageEmployeeModal({
  employee,
  roles,
  warehouses,
  onClose,
  onSaveAccess,
  onResendInvite,
}: ManageEmployeeModalProps) {
  const isOwnerRow = employee.roleName === 'Warehouse Owner';
  const selectableRoles = roles.filter(
    (r) =>
      r.name !== 'Warehouse Owner' &&
      r.name !== 'SaaS Super Admin' &&
      r.name !== 'Customer'
  );

  const [roleId, setRoleId] = useState(employee.roleId);
  const [status, setStatus] = useState<TenantEmployee['status']>(employee.status);
  const [allWarehouses, setAllWarehouses] = useState(employee.allWarehouses);
  const [assignedIds, setAssignedIds] = useState<string[]>(
    employee.assignedWarehouseIds
  );
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleWarehouse = (whId: string) => {
    setAssignedIds((prev) =>
      prev.includes(whId) ? prev.filter((id) => id !== whId) : [...prev, whId]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!allWarehouses && assignedIds.length === 0) {
      setError('Select at least one warehouse or enable All Warehouses.');
      return;
    }
    setSaving(true);
    try {
      await onSaveAccess(employee.id, {
        roleId: isOwnerRow ? undefined : roleId,
        status: isOwnerRow ? undefined : status,
        allWarehouses,
        assignedWarehouseIds: allWarehouses
          ? warehouses.map((w) => w.id)
          : assignedIds,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update employee access.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setResending(true);
    try {
      const res = await onResendInvite(employee.id);
      if (res && (res.emailSent === false || res.invite?.ok === false)) {
        setError(
          res.emailError ||
            res.invite?.error ||
            'Invitation email delivery failed. Check email configuration.'
        );
        return;
      }
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not resend invitation.'
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/55 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSave}
        className="wf-scroll max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5D4B8] bg-white shadow-2xl text-xs"
      >
        <div className="flex items-center justify-between border-b border-[#EFE3CF] bg-[#FBF6EC] px-5 py-4">
          <div>
            <h3 className="text-sm font-bold text-[#2B1E12]">
              Manage Employee Access — {employee.fullName}
            </h3>
            <p className="text-[11px] text-[#7A634A]">
              {employee.email} · Joined {employee.joiningDate ?? employee.createdAt}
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

        <div className="space-y-4 p-5">
          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block font-semibold text-[#4A321F]">
              Assigned Role
              <div className="relative mt-1">
                <select
                  disabled={isOwnerRow}
                  value={roleId}
                  onChange={(e) => setRoleId(e.target.value)}
                  className="w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs text-[#2B1E12] disabled:opacity-60"
                >
                  {isOwnerRow ? (
                    <option value={employee.roleId}>{employee.roleName}</option>
                  ) : (
                    selectableRoles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </label>

            <label className="block font-semibold text-[#4A321F]">
              Account Status
              <select
                disabled={isOwnerRow || employee.status === 'Invited'}
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as TenantEmployee['status'])
                }
                className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs text-[#2B1E12] disabled:opacity-60"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                {employee.status === 'Invited' && (
                  <option value="Invited">Invited (Pending Activation)</option>
                )}
              </select>
            </label>
          </div>

          <div className="space-y-2 rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#2B1E12]">
                <Shield className="h-3.5 w-3.5 text-[#C89238]" />
                Warehouse Assignments
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#4A321F]">
                <input
                  type="checkbox"
                  checked={allWarehouses}
                  onChange={(e) => setAllWarehouses(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#C89238]"
                />
                All Warehouses
              </label>
            </div>
            {!allWarehouses && (
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {warehouses.map((w) => (
                  <label
                    key={w.id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5D4B8] bg-white px-2.5 py-2 text-[11px] font-medium text-[#2B1E12]"
                  >
                    <input
                      type="checkbox"
                      checked={assignedIds.includes(w.id)}
                      onChange={() => toggleWarehouse(w.id)}
                      className="h-3.5 w-3.5 accent-[#169868]"
                    />
                    <span className="truncate">
                      {w.name} ({w.code})
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {!isOwnerRow && employee.status === 'Invited' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5C98E] bg-[#FAF3E6] p-3">
              <span className="text-[11px] text-[#493722]">
                Awaiting password setup via invitation link.
              </span>
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2B1E12] px-3 py-1.5 text-[11px] font-semibold text-[#FCE8B3] hover:brightness-110 disabled:opacity-60"
              >
                <Mail className="h-3 w-3" />
                <span>{resending ? 'Sending...' : 'Resend Invite'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] bg-[#FBF6EC] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving...' : 'Save Access'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
