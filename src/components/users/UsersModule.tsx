import { useMemo, useState } from 'react';
import {
  Activity,
  LayoutDashboard,
  Mail,
  MapPin,
  Plus,
  Shield,
  Users,
} from 'lucide-react';
import type {
  AuditCategory,
  AuditChangeDetail,
  AuditLogEntry,
  AuditResult,
} from '../../types/audit';
import type { AccountStatus, SystemRole, SystemUser } from '../../types/users';
import type { WarehouseRecord } from '../../types/warehouses';
import { UserStatusDialog } from './UserStatusDialog';
import { InvitationsPanel } from './InvitationsPanel';
import { RolesPermissionsPanel } from './RolesPermissionsPanel';
import { UserDetailsView } from './UserDetailsView';
import { UserFormModal } from './UserFormModal';
import { UserOverviewPanel } from './UserOverviewPanel';
import {
  UsersActivityTab,
  exportUsersCsv,
  type UserEventNotification,
} from './UsersActivityTab';
import { UsersTable } from './UsersTable';
import { WarehouseAccessPanel } from './WarehouseAccessPanel';

interface UsersModuleProps {
  globalSearch: string;
  users: SystemUser[];
  onUsersChange: React.Dispatch<React.SetStateAction<SystemUser[]>>;
  warehouses: WarehouseRecord[];
  auditLogs: AuditLogEntry[];
  sessionRole?: SystemRole;
  sessionWarehouseId?: string | null;
  onLogAudit: (params: {
    action: string;
    category: AuditCategory;
    module: string;
    entityId: string;
    description: string;
    warehouseId?: string;
    result?: AuditResult;
    reason?: string;
    changes?: AuditChangeDetail[];
  }) => void;
  onNotify: (message: string) => void;
}

type UsersTab =
  | 'overview'
  | 'directory'
  | 'roles'
  | 'warehouses'
  | 'invitations'
  | 'activity';

const ROLES: SystemRole[] = [
  'Admin',
  'Fulfilment Manager',
  'Warehouse Operator',
  'Auditor',
  'Customer',
];

export function UsersModule({
  globalSearch,
  users,
  onUsersChange: setUsers,
  warehouses,
  auditLogs,
  sessionRole,
  sessionWarehouseId,
  onLogAudit,
  onNotify,
}: UsersModuleProps) {
  const [currentRole, setCurrentRole] = useState<SystemRole>(
    sessionRole ?? 'Admin'
  );
  const assignedWarehouseId = sessionWarehouseId ?? 'wh-01';

  const [activeTab, setActiveTab] = useState<UsersTab>('overview');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);

  const [userNotifications, setUserNotifications] = useState<
    UserEventNotification[]
  >([
    {
      id: 'UN-1',
      title: 'Invitation Sent',
      detail: 'Pending invitation sent to Sneha Reddy (WH-CHE-002).',
      timestamp: '16 Dec 2026',
    },
    {
      id: 'UN-2',
      title: 'Account Suspended',
      detail: 'Manish Verma suspended pending off-hours export review.',
      timestamp: '10 Dec 2026',
    },
  ]);

  const [statusTarget, setStatusTarget] = useState<{
    user: SystemUser;
    nextStatus: AccountStatus;
  } | null>(null);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [suspensionError, setSuspensionError] = useState<string | null>(null);
  const [activitySearch, setActivitySearch] = useState('');
  const [activityActionFilter, setActivityActionFilter] = useState('All');

  const isAdmin = currentRole === 'Admin';

  const visibleUsers = useMemo(() => {
    if (currentRole === 'Warehouse Operator') {
      return users.filter(
        (u) =>
          u.allWarehousesAccess ||
          u.assignedWarehouseIds.includes(assignedWarehouseId)
      );
    }
    return users;
  }, [users, currentRole, assignedWarehouseId]);

  const selectedUser = useMemo(
    () => visibleUsers.find((u) => u.id === selectedUserId) ?? null,
    [visibleUsers, selectedUserId]
  );

  const pushUserNotification = (title: string, detail: string) => {
    setUserNotifications((prev) => [
      { id: `UN-${Date.now()}`, title, detail, timestamp: 'Just now' },
      ...prev,
    ]);
  };

  const handleSaveUser = (
    data: {
      fullName: string;
      email: string;
      phone: string;
      department?: string;
      address?: string;
      employeeId: string;
      role: SystemRole;
      assignedWarehouseIds: string[];
      allWarehousesAccess: boolean;
      status: AccountStatus;
    },
    id?: string
  ) => {
    if (id) {
      const prevUser = users.find((u) => u.id === id);
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, ...data } : u))
      );

      const roleChanged = prevUser && prevUser.role !== data.role;
      onLogAudit({
        action: roleChanged ? 'Role Changed' : 'User Updated',
        category: 'User Management',
        module: 'User Management',
        entityId: id,
        description: `Updated ${data.fullName} (${data.role}).`,
        changes: prevUser
          ? [
              { field: 'role', previousValue: prevUser.role, newValue: data.role },
              {
                field: 'status',
                previousValue: prevUser.status,
                newValue: data.status,
              },
            ]
          : undefined,
      });

      if (roleChanged) {
        pushUserNotification(
          'Role Changed',
          `${data.fullName} changed from ${prevUser.role} to ${data.role}.`
        );
      }
      onNotify(`User "${data.fullName}" updated.`);
    } else {
      const nextId = `USR-${String(users.length + 1).padStart(3, '0')}`;
      const newUser: SystemUser = {
        id: nextId,
        ...data,
        assignmentDate: data.role === 'Customer' ? 'N/A' : '18 Dec 2026',
        assignedBy: currentRole,
        lastPasswordChange: 'Just now (Demo)',
        lastLogin: 'Never',
        lastLoginIso: '',
        createdDate: '18 Dec 2026',
        createdDateIso: new Date().toISOString().slice(0, 10),
        activityCounts: {
          ordersCreated: 0,
          inventoryAdjustments: 0,
          reservationsManaged: 0,
          shipmentsHandled: 0,
        },
      };

      setUsers((prev) => [newUser, ...prev]);

      onLogAudit({
        action: 'User Created',
        category: 'User Management',
        module: 'User Management',
        entityId: nextId,
        description: `Created ${data.fullName} (${data.role}).`,
        changes: [
          { field: 'role', previousValue: 'None', newValue: data.role },
          { field: 'status', previousValue: 'None', newValue: data.status },
        ],
      });

      pushUserNotification(
        'New User Created',
        `${data.fullName} (${data.role}) added as ${nextId}.`
      );
      onNotify(`User "${data.fullName}" (${nextId}) created.`);
    }
    setFormOpen(false);
  };

  const activeAdminCount = useMemo(
    () =>
      users.filter((u) => u.role === 'Admin' && u.status === 'Active').length,
    [users]
  );

  const statusBlockedReason = useMemo(() => {
    if (!statusTarget) return null;
    const { user, nextStatus } = statusTarget;
    if (
      user.isCurrentSessionUser &&
      user.role === 'Admin' &&
      nextStatus !== 'Active' &&
      activeAdminCount <= 1
    ) {
      return 'Cannot deactivate or suspend the only active Administrator account.';
    }
    return null;
  }, [statusTarget, activeAdminCount]);

  const handleConfirmStatusChange = () => {
    if (!statusTarget || statusBlockedReason) return;
    const { user, nextStatus } = statusTarget;

    if (nextStatus === 'Suspended' && !suspensionReason.trim()) {
      setSuspensionError('Suspension reason is required.');
      return;
    }

    const wasSuspended = user.status === 'Suspended';
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id
          ? {
              ...u,
              status: nextStatus,
              suspensionReason:
                nextStatus === 'Suspended' ? suspensionReason.trim() : undefined,
            }
          : u
      )
    );

    const actionName =
      nextStatus === 'Active'
        ? wasSuspended
          ? 'Account Reactivated'
          : 'Account Activated'
        : nextStatus === 'Suspended'
          ? 'Account Suspended'
          : 'Account Deactivated';

    onLogAudit({
      action: actionName,
      category: 'User Management',
      module: 'User Management',
      entityId: user.id,
      description: `${actionName} for ${user.fullName}.`,
      reason:
        nextStatus === 'Suspended' ? suspensionReason.trim() : undefined,
      changes: [
        { field: 'status', previousValue: user.status, newValue: nextStatus },
      ],
    });

    if (nextStatus === 'Suspended' || (nextStatus === 'Active' && wasSuspended)) {
      pushUserNotification(actionName, `${user.fullName} is now ${nextStatus}.`);
    }

    onNotify(`${user.fullName} is now ${nextStatus}.`);
    setStatusTarget(null);
    setSuspensionReason('');
    setSuspensionError(null);
  };

  const handleAssignWarehouse = (userId: string, warehouseId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    const wh = warehouses.find((w) => w.id === warehouseId);
    if (!targetUser || !wh) return;

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              assignedWarehouseIds: Array.from(
                new Set([...u.assignedWarehouseIds, warehouseId])
              ),
              assignmentDate: '18 Dec 2026',
              assignedBy: currentRole,
            }
          : u
      )
    );

    onLogAudit({
      action: 'Warehouse Assigned',
      category: 'User Management',
      module: 'User Management',
      entityId: userId,
      warehouseId,
      description: `Assigned ${targetUser.fullName} to ${wh.code}.`,
      changes: [
        {
          field: 'assignedWarehouses',
          previousValue: targetUser.assignedWarehouseIds.join(', ') || 'None',
          newValue: [...targetUser.assignedWarehouseIds, warehouseId].join(', '),
        },
      ],
    });

    pushUserNotification(
      'Warehouse Access Changed',
      `${targetUser.fullName} granted access to ${wh.code}.`
    );
    onNotify(`Assigned ${targetUser.fullName} to ${wh.code}.`);
  };

  const handleRemoveWarehouse = (userId: string, warehouseId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    const wh = warehouses.find((w) => w.id === warehouseId);
    if (!targetUser || !wh) return;

    if (
      targetUser.role === 'Warehouse Operator' &&
      targetUser.assignedWarehouseIds.length <= 1
    ) {
      onNotify(
        'Warehouse Operators must retain at least one assigned warehouse.'
      );
      return;
    }

    const nextIds = targetUser.assignedWarehouseIds.filter(
      (id) => id !== warehouseId
    );
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, assignedWarehouseIds: nextIds } : u
      )
    );

    onLogAudit({
      action: 'Warehouse Access Removed',
      category: 'User Management',
      module: 'User Management',
      entityId: userId,
      warehouseId,
      description: `Removed ${targetUser.fullName} from ${wh.code}.`,
      changes: [
        {
          field: 'assignedWarehouses',
          previousValue: targetUser.assignedWarehouseIds.join(', '),
          newValue: nextIds.join(', ') || 'None',
        },
      ],
    });

    pushUserNotification(
      'Warehouse Access Changed',
      `Removed ${targetUser.fullName} from ${wh.code}.`
    );
    onNotify(`Removed ${targetUser.fullName} from ${wh.code}.`);
  };

  const handleSendInvitation = (payload: {
    fullName: string;
    email: string;
    role: SystemRole;
    warehouseId: string;
  }) => {
    const nextId = `USR-${String(users.length + 1).padStart(3, '0')}`;
    const invited: SystemUser = {
      id: nextId,
      employeeId:
        payload.role === 'Customer'
          ? `CUST-${users.length + 1}`
          : `EMP-${1010 + users.length}`,
      fullName: payload.fullName,
      email: payload.email,
      phone: 'Pending',
      role: payload.role,
      assignedWarehouseIds:
        payload.role === 'Customer' ? [] : [payload.warehouseId],
      allWarehousesAccess: false,
      assignmentDate: payload.role === 'Customer' ? 'N/A' : '18 Dec 2026',
      assignedBy: currentRole,
      status: 'Pending Invitation',
      invitationSentAt: '18 Dec 2026, Just now',
      lastPasswordChange: 'Pending',
      lastLogin: 'Never',
      lastLoginIso: '',
      createdDate: '18 Dec 2026',
      createdDateIso: new Date().toISOString().slice(0, 10),
      activityCounts: {
        ordersCreated: 0,
        inventoryAdjustments: 0,
        reservationsManaged: 0,
        shipmentsHandled: 0,
      },
    };
    setUsers((prev) => [invited, ...prev]);
    onLogAudit({
      action: 'Invitation Sent',
      category: 'User Management',
      module: 'User Management',
      entityId: nextId,
      description: `Sent invitation to ${payload.fullName} (${payload.email}).`,
    });
    pushUserNotification(
      'Invitation Sent',
      `Invitation sent to ${payload.fullName} (${payload.role}).`
    );
    onNotify(`Invitation sent to ${payload.email}.`);
  };

  const handleResendInvitation = (user: SystemUser) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id
          ? { ...u, invitationSentAt: '18 Dec 2026, Resent' }
          : u
      )
    );
    onLogAudit({
      action: 'Invitation Resent',
      category: 'User Management',
      module: 'User Management',
      entityId: user.id,
      description: `Resent invitation to ${user.email}.`,
    });
    onNotify(`Resent invitation to ${user.email}.`);
  };

  const handleCancelInvitation = (user: SystemUser) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: 'Inactive' } : u))
    );
    onLogAudit({
      action: 'Invitation Cancelled',
      category: 'User Management',
      module: 'User Management',
      entityId: user.id,
      description: `Cancelled pending invitation for ${user.email}.`,
    });
    onNotify(`Cancelled invitation for ${user.fullName}.`);
  };

  const handleAcceptInvitation = (user: SystemUser) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id
          ? {
              ...u,
              status: 'Active',
              lastPasswordChange: '18 Dec 2026',
            }
          : u
      )
    );
    onLogAudit({
      action: 'Account Activated',
      category: 'User Management',
      module: 'User Management',
      entityId: user.id,
      description: `Invitation accepted; ${user.fullName} activated.`,
    });
    pushUserNotification(
      'Invitation Accepted',
      `${user.fullName} accepted invitation and is now Active.`
    );
    onNotify(`${user.fullName} invitation accepted and activated.`);
  };

  const handlePasswordReset = (user: SystemUser) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id ? { ...u, lastPasswordChange: '18 Dec 2026 (Reset)' } : u
      )
    );
    onLogAudit({
      action: 'Password Reset Requested',
      category: 'User Management',
      module: 'User Management',
      entityId: user.id,
      description: `Simulated password reset link dispatched to ${user.email}.`,
    });
    onNotify(`Simulated password reset sent to ${user.email}.`);
  };

  const userActivityLogs = useMemo(
    () =>
      auditLogs.filter(
        (l) =>
          l.category === 'User Management' || l.category === 'Authentication'
      ),
    [auditLogs]
  );

  return (
    <div className="space-y-6">
      {/* Header & Role Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            User Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage users, roles, permissions, warehouse access, invitations, and
            account lifecycle.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs">
            <Shield className="h-3.5 w-3.5 text-indigo-600" />
            <span className="text-slate-500">Role:</span>
            <select
              value={currentRole}
              onChange={(e) => {
                setCurrentRole(e.target.value as SystemRole);
                setSelectedUserId(null);
              }}
              aria-label="Simulated user management role"
              className="font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {isAdmin && !selectedUser && (
            <button
              type="button"
              onClick={() => {
                setFormMode('create');
                setEditingUser(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add User</span>
            </button>
          )}
        </div>
      </div>

      {/* Details View OR 6 Tabs */}
      {selectedUser ? (
        <UserDetailsView
          user={selectedUser}
          warehouses={warehouses}
          auditLogs={auditLogs}
          currentRole={currentRole}
          onBack={() => setSelectedUserId(null)}
          onEdit={(u) => {
            setFormMode('edit');
            setEditingUser(u);
            setFormOpen(true);
          }}
          onRequestStatusChange={(u, nextStatus) => {
            setSuspensionReason('');
            setSuspensionError(null);
            setStatusTarget({ user: u, nextStatus });
          }}
          onRequestPasswordReset={handlePasswordReset}
        />
      ) : (
        <>
          <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
            {[
              { id: 'overview', label: 'User Overview', icon: LayoutDashboard },
              { id: 'directory', label: 'All Users', icon: Users },
              { id: 'roles', label: 'Roles & Permissions', icon: Shield },
              { id: 'warehouses', label: 'Warehouse Access', icon: MapPin },
              { id: 'invitations', label: 'Invitations', icon: Mail },
              { id: 'activity', label: 'User Activity', icon: Activity },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as UsersTab)}
                  className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'overview' && (
            <UserOverviewPanel
              users={visibleUsers}
              warehouses={warehouses}
              auditLogs={auditLogs}
              onSelectUser={(u) => setSelectedUserId(u.id)}
            />
          )}

          {activeTab === 'directory' && (
            <UsersTable
              users={visibleUsers}
              warehouses={warehouses}
              globalSearch={globalSearch}
              currentRole={currentRole}
              onViewUser={(u) => setSelectedUserId(u.id)}
              onEditUser={(u) => {
                setFormMode('edit');
                setEditingUser(u);
                setFormOpen(true);
              }}
              onManageWarehouseAccess={() => setActiveTab('warehouses')}
              onRequestStatusChange={(u, nextStatus) => {
                setSuspensionReason('');
                setSuspensionError(null);
                setStatusTarget({ user: u, nextStatus });
              }}
              onExportCsv={(filtered) => {
                exportUsersCsv(filtered, warehouses);
                onNotify(`Exported ${filtered.length} user(s) to CSV.`);
              }}
            />
          )}

          {activeTab === 'roles' && <RolesPermissionsPanel />}

          {activeTab === 'warehouses' && (
            <WarehouseAccessPanel
              users={visibleUsers}
              warehouses={warehouses}
              auditLogs={auditLogs}
              currentRole={currentRole}
              onAssignWarehouse={handleAssignWarehouse}
              onRemoveWarehouse={handleRemoveWarehouse}
            />
          )}

          {activeTab === 'invitations' && (
            <InvitationsPanel
              users={visibleUsers}
              warehouses={warehouses}
              currentRole={currentRole}
              onSendInvitation={handleSendInvitation}
              onResendInvitation={handleResendInvitation}
              onCancelInvitation={handleCancelInvitation}
              onAcceptInvitation={handleAcceptInvitation}
            />
          )}

          {activeTab === 'activity' && (
            <UsersActivityTab
              userNotifications={userNotifications}
              userActivityLogs={userActivityLogs}
              activitySearch={activitySearch}
              onActivitySearchChange={setActivitySearch}
              activityActionFilter={activityActionFilter}
              onActivityActionFilterChange={setActivityActionFilter}
            />
          )}
        </>
      )}

      {/* Add / Edit User Modal */}
      {formOpen && (
        <UserFormModal
          open={formOpen}
          mode={formMode}
          initialUser={editingUser}
          existingUsers={users}
          warehouses={warehouses}
          onClose={() => setFormOpen(false)}
          onSave={handleSaveUser}
        />
      )}

      <UserStatusDialog
        statusTarget={statusTarget}
        statusBlockedReason={statusBlockedReason}
        suspensionReason={suspensionReason}
        suspensionError={suspensionError}
        onSuspensionReasonChange={(v) => {
          setSuspensionReason(v);
          setSuspensionError(null);
        }}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setStatusTarget(null)}
      />
    </div>
  );
}
