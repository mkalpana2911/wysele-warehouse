import { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Edit3,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Power,
  Shield,
} from 'lucide-react';
import {
  ROLE_DESCRIPTIONS,
  ROLE_PERMISSION_MATRIX,
} from '../../data/mockUsersData';
import type { AuditLogEntry } from '../../types/audit';
import type { AccountStatus, SystemRole, SystemUser } from '../../types/users';
import type { WarehouseRecord } from '../../types/warehouses';

interface UserDetailsViewProps {
  user: SystemUser;
  warehouses: WarehouseRecord[];
  auditLogs: AuditLogEntry[];
  currentRole: SystemRole;
  onBack: () => void;
  onEdit: (user: SystemUser) => void;
  onRequestStatusChange: (user: SystemUser, nextStatus: AccountStatus) => void;
  onRequestPasswordReset: (user: SystemUser) => void;
}

type DetailTab =
  | 'overview'
  | 'account'
  | 'warehouse'
  | 'activity'
  | 'permissions';

export function UserDetailsView({
  user,
  warehouses,
  auditLogs,
  currentRole,
  onBack,
  onEdit,
  onRequestStatusChange,
  onRequestPasswordReset,
}: UserDetailsViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const isAdmin = currentRole === 'Admin';

  const accessibleModules = ROLE_PERMISSION_MATRIX.filter(
    (row) => row.permissionsByRole[user.role].length > 0
  );

  const userAuditEvents = auditLogs.filter(
    (l) =>
      l.username.toLowerCase() === user.fullName.toLowerCase() ||
      l.entityId === user.id
  );

  const assignedWarehouseNames =
    user.role === 'Customer'
      ? []
      : user.allWarehousesAccess
        ? warehouses.map((w) => w.name)
        : warehouses
            .filter((w) => user.assignedWarehouseIds.includes(w.id))
            .map((w) => w.name);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 self-start cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Users</span>
        </button>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(user)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit User</span>
            </button>
            <button
              type="button"
              onClick={() => onRequestPasswordReset(user)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
              <span>Reset Password (Demo)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onRequestStatusChange(
                  user,
                  user.status === 'Active' ? 'Inactive' : 'Active'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Power className="h-3.5 w-3.5" />
              <span>
                {user.status === 'Active' ? 'Deactivate' : 'Activate'}
              </span>
            </button>
            {user.status !== 'Suspended' && (
              <button
                type="button"
                onClick={() => onRequestStatusChange(user, 'Suspended')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <Ban className="h-3.5 w-3.5" />
                <span>Suspend</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Profile Header + Tabs */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {user.fullName}
            </h2>
            <p className="font-mono text-xs text-indigo-600">
              {user.id} &middot; {user.employeeId}
              {user.department ? ` · ${user.department}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              {user.role}
            </span>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
              {user.status}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'account', label: 'Account Information' },
              { id: 'warehouse', label: 'Warehouse Assignment' },
              { id: 'activity', label: 'Activity History' },
              { id: 'permissions', label: 'Permissions' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-6 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Personal Details
            </h3>
            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">User ID</dt>
                <dd className="font-mono font-semibold text-indigo-600">
                  {user.id}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  Email
                </dt>
                <dd className="font-medium text-slate-900">{user.email}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  Phone
                </dt>
                <dd className="text-slate-800">{user.phone}</dd>
              </div>
              {user.address && (
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Address</dt>
                  <dd className="text-slate-800">{user.address}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-slate-400" />
                  Assigned Role
                </dt>
                <dd className="font-semibold text-slate-900">{user.role}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2.5">
                <dt className="text-slate-500">Registration Date</dt>
                <dd className="tabular-nums text-slate-700">
                  {user.createdDate}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Last Login</dt>
                <dd className="tabular-nums text-slate-700">
                  {user.lastLogin}
                </dd>
              </div>
            </dl>
          </div>

          <div className="xl:col-span-6 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="text-sm font-semibold text-slate-900">
              Activity Summary
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Orders Created</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {user.activityCounts.ordersCreated}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Adjustments</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {user.activityCounts.inventoryAdjustments}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Reservations</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {user.activityCounts.reservationsManaged}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Shipments</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {user.activityCounts.shipmentsHandled}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'account' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Account Information
          </h3>
          <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <dt className="text-slate-500">Assigned Role</dt>
              <dd className="mt-1 font-semibold text-slate-900">{user.role}</dd>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <dt className="text-slate-500">Account Status</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {user.status}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <dt className="text-slate-500">Created Date</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {user.createdDate}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <dt className="text-slate-500">Last Password Change</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {user.lastPasswordChange}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <dt className="text-slate-500">Invitation Status</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {user.status === 'Pending Invitation'
                  ? `Pending (${user.invitationSentAt ?? 'Sent'})`
                  : 'Accepted / Active'}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <dt className="text-slate-500">Provisioned By</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {user.assignedBy}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {activeTab === 'warehouse' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Warehouse Assignment
            </h3>
            <span className="text-xs text-slate-500">
              Assigned on {user.assignmentDate} by {user.assignedBy}
            </span>
          </div>
          {assignedWarehouseNames.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
              No internal warehouse access assigned for this account.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {warehouses
                .filter(
                  (w) =>
                    user.allWarehousesAccess ||
                    user.assignedWarehouseIds.includes(w.id)
                )
                .map((wh) => (
                  <div
                    key={wh.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-indigo-600">
                        {wh.code}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        {wh.status}
                      </span>
                    </div>
                    <p className="mt-1.5 font-semibold text-slate-900">
                      {wh.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-slate-500">
                      <MapPin className="h-3 w-3 text-indigo-500" />
                      {wh.city}, {wh.state}
                    </p>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900">
            Activity History
          </h3>
          {userAuditEvents.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No recent audit events recorded for {user.fullName}.
            </p>
          ) : (
            <ol className="mt-4 space-y-3">
              {userAuditEvents.map((evt) => (
                <li key={evt.id} className="flex items-start gap-3 text-xs">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {evt.action}{' '}
                        <span className="font-mono text-[11px] text-indigo-600">
                          ({evt.entityId})
                        </span>
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {evt.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-slate-600">{evt.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {activeTab === 'permissions' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            <p>
              <strong>Role Scope:</strong>{' '}
              {ROLE_DESCRIPTIONS[user.role].summary}
            </p>
            <p className="mt-1 text-slate-500">
              <strong>Restrictions:</strong>{' '}
              {ROLE_DESCRIPTIONS[user.role].restrictions}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Module</th>
                  <th className="px-4 py-2.5 text-center">Read</th>
                  <th className="px-4 py-2.5 text-center">Create</th>
                  <th className="px-4 py-2.5 text-center">Update</th>
                  <th className="px-4 py-2.5 text-center">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accessibleModules.map((row) => {
                  const perms = row.permissionsByRole[user.role];
                  const cell = (allowed: boolean) => (
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                        allowed
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {allowed ? 'Yes' : 'No'}
                    </span>
                  );
                  return (
                    <tr key={row.module}>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {row.module}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        {cell(perms.includes('View'))}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        {cell(perms.includes('Create'))}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        {cell(perms.includes('Edit'))}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        {cell(perms.includes('Delete'))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
