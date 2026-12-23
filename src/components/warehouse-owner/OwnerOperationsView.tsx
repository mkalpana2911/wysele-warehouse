'use client';

import React, { useState } from 'react';
import {
  Mail,
  Plus,
  Settings2,
  Shield,
} from 'lucide-react';
import type {
  ModulePermissionActions,
  SaasModuleKey,
  TenantEmployee,
  TenantRoleDefinition,
  TenantTask,
  TenantWarehouse,
} from '../../types/saas';
import { SAAS_MODULES } from '../../data/mockSaasData';
import { ErpWorkforceView } from '../erp/ErpShipmentsAndWorkforceView';
import type { ErpAttendanceRecord, ErpLeaveRequest, ErpShiftConfig } from '../../types/erpModules';
import { AddEmployeeModal } from './AddEmployeeModal';
import { InviteStatusBanner, type InviteNoticeState } from './InviteStatusBanner';
import { ManageEmployeeModal } from './ManageEmployeeModal';

interface InviteMutationResponse {
  emailSent?: boolean;
  emailError?: string;
  missingConfig?: string[];
  employee?: TenantEmployee;
  invite?: {
    ok?: boolean;
    deliveredVia?: string;
    error?: string;
    missingConfig?: string[];
    expiresAt: string;
  };
}

export function OwnerEmployeesRolesView({
  tenantId,
  employees,
  roles,
  warehouses,
  tasks,
  attendance,
  leaves,
  shifts,
  onAddEmployee,
  onToggleEmployeeStatus,
  onUpdateEmployeeAccess,
  onResendEmployeeInvite,
  onCreateCustomRole,
  onUpdateRolePermission,
  onCheckInOut,
  onDecideLeave,
  onCreateShift,
}: {
  tenantId?: string;
  employees: TenantEmployee[];
  roles: TenantRoleDefinition[];
  warehouses: TenantWarehouse[];
  tasks: TenantTask[];
  attendance: ErpAttendanceRecord[];
  leaves: ErpLeaveRequest[];
  shifts: ErpShiftConfig[];
  onAddEmployee: (
    emp: Omit<TenantEmployee, 'id' | 'tenantId' | 'createdAt' | 'lastLogin'>
  ) => Promise<InviteMutationResponse | void>;
  onToggleEmployeeStatus: (empId: string) => void;
  onUpdateEmployeeAccess?: (
    empId: string,
    patch: {
      status?: TenantEmployee['status'];
      roleId?: string;
      assignedWarehouseIds?: string[];
      allWarehouses?: boolean;
    }
  ) => Promise<unknown>;
  onResendEmployeeInvite?: (
    empId: string
  ) => Promise<InviteMutationResponse | void>;
  onCreateCustomRole?: (
    role: Omit<TenantRoleDefinition, 'id' | 'tenantId' | 'isSystem'>
  ) => Promise<unknown> | void;
  onUpdateRolePermission: (
    roleId: string,
    moduleKey: SaasModuleKey,
    action: keyof ModulePermissionActions,
    value: boolean
  ) => void;
  onCheckInOut: (empId: string) => void;
  onDecideLeave: (id: string, decision: 'Approved' | 'Rejected') => void;
  onCreateShift: (name: string, timing: string, supervisor: string, weekOffDays?: string[]) => void;
}) {
  const activeTenantId = tenantId ?? employees[0]?.tenantId ?? warehouses[0]?.tenantId ?? 'TEN-001';
  const suggestedEmpId = `EMP-${activeTenantId.replace('TEN-', '')}-${String(employees.length + 1).padStart(3, '0')}`;

  const [tab, setTab] = useState<'directory' | 'roles' | 'workforce'>('directory');
  const [showAddModal, setShowAddModal] = useState(false);
  const [managingEmp, setManagingEmp] = useState<TenantEmployee | null>(null);
  const [inviteNotice, setInviteNotice] = useState<InviteNoticeState | null>(null);
  const [resendingEmpId, setResendingEmpId] = useState<string | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id ?? '');
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');

  const activeRole = roles.find((r) => r.id === selectedRoleId) ?? roles[0];

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim() || !onCreateCustomRole) return;
    const basePerms =
      roles.find((r) => r.name === 'Warehouse Operator')?.permissions ??
      activeRole?.permissions;
    if (!basePerms) return;
    await onCreateCustomRole({
      name: newRoleName.trim(),
      description:
        newRoleDesc.trim() || 'Custom role configured by Warehouse Owner.',
      permissions: basePerms,
    });
    setNewRoleName('');
    setNewRoleDesc('');
  };

  const buildInviteNotice = (
    email: string,
    empId: string | undefined,
    res: InviteMutationResponse | void
  ): InviteNoticeState => {
    const emailSent = Boolean(res?.emailSent ?? res?.invite?.ok);
    return {
      email,
      empId,
      emailSent,
      deliveredVia: res?.invite?.deliveredVia,
      error: res?.emailError ?? res?.invite?.error,
      missingConfig: res?.missingConfig ?? res?.invite?.missingConfig,
    };
  };

  const handleDirectResend = async (empId: string, email: string) => {
    if (!onResendEmployeeInvite) return;
    setResendingEmpId(empId);
    try {
      const res = await onResendEmployeeInvite(empId);
      setInviteNotice(buildInviteNotice(email, empId, res));
    } catch (err) {
      setInviteNotice({
        email,
        empId,
        emailSent: false,
        error:
          err instanceof Error
            ? err.message
            : 'Could not resend invitation email.',
      });
    } finally {
      setResendingEmpId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#2B1E12]">Employees, Roles &amp; Workforce</h1>
          <p className="text-sm text-[#7A634A]">
            Manage team members for tenant{' '}
            <span className="rounded bg-[#FBF2DF] px-1.5 py-0.5 font-mono text-xs font-bold text-[#8A611E]">
              {activeTenantId}
            </span>
            , assign roles, and configure permissions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 rounded-xl border border-[#EFE3CF] bg-white p-1 text-xs">
            <button type="button" onClick={() => setTab('directory')} className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${tab === 'directory' ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'}`}>Directory ({employees.length})</button>
            <button type="button" onClick={() => setTab('roles')} className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${tab === 'roles' ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'}`}>Roles &amp; Permissions</button>
            <button type="button" onClick={() => setTab('workforce')} className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${tab === 'workforce' ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'}`}>Attendance &amp; Shifts</button>
          </div>

      {tab === 'directory' && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Employee
            </button>
          )}
        </div>
      </div>

      {inviteNotice && (
        <InviteStatusBanner
          notice={inviteNotice}
          resending={Boolean(inviteNotice.empId && resendingEmpId === inviteNotice.empId)}
          onResend={(empId) => void handleDirectResend(empId, inviteNotice.email)}
          onDismiss={() => setInviteNotice(null)}
        />
      )}

      {tab === 'directory' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase tracking-wide text-[#7A634A]">
              <tr>
                <th className="px-4 py-3">Emp ID</th>
                <th className="px-4 py-3">Tenant ID</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Scope</th>
                <th className="px-4 py-3">Last Login</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EDE2]">
              {employees.map((e) => (
                <tr key={e.id} className="hover:bg-[#FBF6EC]/60">
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-[#FBF3E0] px-2 py-0.5 font-mono text-[10px] font-bold text-[#8A611E] ring-1 ring-[#EAD8B5]">
                      {e.id}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-[#2B1E12] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FCE8B3]">
                      {e.tenantId || activeTenantId}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#2B1E12]">{e.fullName}</p>
                    <p className="text-[11px] text-[#7A634A]">{e.email}</p>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#2B1E12]">
                    <p>{e.roleName}</p>
                    {(e.department || e.designation) && (
                      <p className="text-[10px] font-normal text-[#7A634A]">
                        {[e.designation, e.department].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#7A634A]">
                    {e.allWarehouses
                      ? 'All Warehouses'
                      : warehouses
                          .filter((w) => e.assignedWarehouseIds.includes(w.id))
                          .map((w) => w.code)
                          .join(', ') || `${e.assignedWarehouseIds.length} Assigned`}
                  </td>
                  <td className="px-4 py-3 text-[#7A634A]">{e.lastLogin}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-1">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${e.status === 'Active' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'}`}>
                        {e.status}
                      </span>
                      {e.status === 'Invited' ? (
                        <span
                          className={`text-[10px] font-semibold ${
                            e.emailDeliveryError
                              ? 'text-rose-600'
                              : e.invitationStatus === 'EXPIRED'
                              ? 'text-rose-700'
                              : 'text-[#8A7055]'
                          }`}
                          title={e.emailDeliveryError || e.emailSentAt}
                        >
                          {e.emailDeliveryError
                            ? 'Email Failed'
                            : e.invitationStatus === 'EXPIRED'
                            ? 'Expired'
                            : 'Pending Invitation'}
                        </span>
                      ) : (
                        e.invitationStatus === 'ACCEPTED' && (
                          <span className="text-[10px] font-semibold text-emerald-700">
                            Accepted
                          </span>
                        )
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      {onResendEmployeeInvite &&
                        e.roleName !== 'Warehouse Owner' &&
                        (e.status === 'Invited' ||
                          e.invitationStatus === 'PENDING' ||
                          e.invitationStatus === 'EXPIRED') && (
                          <button
                            type="button"
                            disabled={resendingEmpId === e.id}
                            onClick={() => void handleDirectResend(e.id, e.email)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DECBB0] bg-[#FAF3E6] px-2.5 py-1 text-[11px] font-semibold text-[#493722] hover:bg-[#EFE3CF] disabled:opacity-60"
                          >
                            <Mail className="h-3 w-3 text-[#C89238]" />
                            <span>{resendingEmpId === e.id ? 'Sending...' : 'Resend Invite'}</span>
                          </button>
                        )}
                      {onUpdateEmployeeAccess && (
                        <button
                          type="button"
                          onClick={() => setManagingEmp(e)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E5D4B8] bg-[#FBF6EC] px-2.5 py-1 text-[11px] font-semibold text-[#2B1E12] hover:bg-[#F3E6CE]"
                        >
                          <Settings2 className="h-3 w-3 text-[#C89238]" /> Manage
                        </button>
                      )}
                      {e.roleName !== 'Warehouse Owner' && e.status !== 'Invited' && (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={e.status === 'Active'}
                          aria-label={`${e.status === 'Active' ? 'Deactivate' : 'Activate'} ${e.fullName}`}
                          onClick={() => onToggleEmployeeStatus(e.id)}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-full py-0.5 pl-1 pr-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A45]"
                          title={e.status === 'Active' ? 'Click to turn OFF' : 'Click to turn ON'}
                        >
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wide ${
                              e.status === 'Active' ? 'text-emerald-700' : 'text-[#9A8A76]'
                            }`}
                          >
                            {e.status === 'Active' ? 'On' : 'Off'}
                          </span>
                          <span
                            className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                              e.status === 'Active'
                                ? 'border-emerald-600/20 bg-emerald-500'
                                : 'border-[#DDD2C2] bg-[#E8DFD3]'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                e.status === 'Active' ? 'translate-x-5' : 'translate-x-0.5'
                              }`}
                            />
                          </span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAddModal && (
        <AddEmployeeModal
          activeTenantId={activeTenantId}
          suggestedEmpId={suggestedEmpId}
          employees={employees}
          roles={roles}
          warehouses={warehouses}
          onClose={() => setShowAddModal(false)}
          onAddEmployee={async (emp) => {
            const res = await onAddEmployee(emp);
            setInviteNotice(
              buildInviteNotice(emp.email, res?.employee?.id, res)
            );
          }}
        />
      )}

      {managingEmp && onUpdateEmployeeAccess && (
        <ManageEmployeeModal
          employee={managingEmp}
          roles={roles}
          warehouses={warehouses}
          onClose={() => setManagingEmp(null)}
          onSaveAccess={(empId, patch) => onUpdateEmployeeAccess(empId, patch)}
          onResendInvite={async (empId) => {
            if (!onResendEmployeeInvite) return;
            const res = await onResendEmployeeInvite(empId);
            setInviteNotice(buildInviteNotice(managingEmp.email, empId, res));
            return res;
          }}
        />
      )}

      {tab === 'roles' && activeRole && (
        <div className="space-y-4">
          {onCreateCustomRole && (
            <form
              onSubmit={handleCreateRole}
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EDE3D4] bg-white p-3 text-xs"
            >
              <input
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                placeholder="New custom role name (e.g. Shift Supervisor)"
                className="min-w-[200px] flex-1 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 outline-none focus:border-[#C99A45]"
                required
              />
              <input
                value={newRoleDesc}
                onChange={(e) => setNewRoleDesc(e.target.value)}
                placeholder="Short role description (optional)"
                className="min-w-[200px] flex-1 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 outline-none focus:border-[#C99A45]"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#C99A45] px-4 py-2 font-bold text-white hover:bg-[#B48534]"
              >
                <Plus className="h-3.5 w-3.5" /> Create Role
              </button>
            </form>
          )}
          <div className="flex flex-wrap gap-2">
            {roles.map((r) => (
              <button key={r.id} type="button" onClick={() => setSelectedRoleId(r.id)} className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${activeRole.id === r.id ? 'border-[#C99A45] bg-[#EFE2CC] text-[#493722]' : 'border-[#EDE3D4] bg-white text-[#6B5D4D]'}`}>
                <Shield className="h-3.5 w-3.5 text-[#C99A45]" /> {r.name}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
                <tr><th className="px-3 py-2">Module</th><th className="px-3 py-2 text-center">View</th><th className="px-3 py-2 text-center">Create</th><th className="px-3 py-2 text-center">Edit</th><th className="px-3 py-2 text-center">Approve</th><th className="px-3 py-2 text-center">Export</th></tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D4]">
                {SAAS_MODULES.map((mod) => {
                  const perms = activeRole.permissions[mod.key];
                  return (
                    <tr key={mod.key}>
                      <td className="px-3 py-2 font-semibold text-[#493722]">{mod.label}</td>
                      {(['view', 'create', 'edit', 'approve', 'export'] as const).map((act) => (
                        <td key={act} className="px-3 py-2 text-center">
                          <input type="checkbox" checked={perms[act]} onChange={(e) => onUpdateRolePermission(activeRole.id, mod.key, act, e.target.checked)} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'workforce' && (
        <ErpWorkforceView employees={employees} tasks={tasks} attendance={attendance} leaves={leaves} shifts={shifts} canManage={true} onCheckInOut={onCheckInOut} onDecideLeave={onDecideLeave} onCreateShift={onCreateShift} />
      )}
    </div>
  );
}
