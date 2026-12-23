import { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  FolderTree,
  LayoutDashboard,
  Plus,
  Shield,
  UserCheck,
  X,
} from 'lucide-react';
import {
  INITIAL_WAREHOUSE_ACTIVITIES,
  INITIAL_WAREHOUSE_LOCATIONS,
} from '../../data/mockWarehousesData';
import type {
  AuditCategory,
  AuditChangeDetail,
  AuditLogEntry,
  AuditResult,
} from '../../types/audit';
import type { ProductWarehouseInventory } from '../../types/products';
import type { SystemUser } from '../../types/users';
import type {
  UserRole,
  WarehouseActivity,
  WarehouseLocationNode,
  WarehouseRecord,
  WarehouseStatus,
} from '../../types/warehouses';
import { OperatorAssignmentsPanel } from './OperatorAssignmentsPanel';
import { WarehouseDetailsView } from './WarehouseDetailsView';
import { WarehouseDirectoryTable } from './WarehouseDirectoryTable';
import { WarehouseFormView } from './WarehouseFormView';
import { WarehouseLocationsPanel } from './WarehouseLocationsPanel';
import { WarehouseOverviewPanel } from './WarehouseOverviewPanel';

interface WarehousesModuleProps {
  globalSearch: string;
  warehouses: WarehouseRecord[];
  onWarehousesChange: React.Dispatch<React.SetStateAction<WarehouseRecord[]>>;
  inventoryRecords: ProductWarehouseInventory[];
  onInventoryChange: React.Dispatch<
    React.SetStateAction<ProductWarehouseInventory[]>
  >;
  users: SystemUser[];
  onUsersChange: React.Dispatch<React.SetStateAction<SystemUser[]>>;
  auditLogs: AuditLogEntry[];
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
  sessionRole?: UserRole;
  sessionWarehouseId?: string | null;
  onNotify: (message: string) => void;
}

type WarehouseTab =
  | 'overview'
  | 'directory'
  | 'add'
  | 'locations'
  | 'operators'
  | 'activity';

const ROLES: UserRole[] = [
  'Administrator',
  'Fulfilment Manager',
  'Warehouse Operator',
  'Auditor',
];

export function WarehousesModule({
  globalSearch,
  warehouses,
  onWarehousesChange: setWarehouses,
  users,
  onUsersChange: setUsers,
  onLogAudit,
  sessionRole,
  sessionWarehouseId,
  onNotify,
}: WarehousesModuleProps) {
  const [locations, setLocations] = useState<WarehouseLocationNode[]>(
    INITIAL_WAREHOUSE_LOCATIONS
  );
  const [activities, setActivities] = useState<WarehouseActivity[]>(
    INITIAL_WAREHOUSE_ACTIVITIES
  );

  const [role, setRole] = useState<UserRole>(sessionRole ?? 'Administrator');
  const assignedWarehouseId = sessionWarehouseId ?? 'wh-01';

  const [activeTab, setActiveTab] = useState<WarehouseTab>('overview');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string | null>(
    null
  );
  const [editingWarehouse, setEditingWarehouse] =
    useState<WarehouseRecord | null>(null);

  // Status Change Modal (requires reason)
  const [statusTarget, setStatusTarget] = useState<WarehouseRecord | null>(
    null
  );
  const [nextStatus, setNextStatus] = useState<WarehouseStatus>('Active');
  const [statusReason, setStatusReason] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);

  const canAddOrEdit =
    role === 'Administrator' || role === 'Fulfilment Manager';
  const isOperator = role === 'Warehouse Operator';

  const visibleWarehouses = useMemo(() => {
    if (isOperator) {
      return warehouses.filter((w) => w.id === assignedWarehouseId);
    }
    return warehouses;
  }, [warehouses, isOperator, assignedWarehouseId]);

  const selectedWarehouse = useMemo(
    () => visibleWarehouses.find((w) => w.id === selectedWarehouseId) ?? null,
    [visibleWarehouses, selectedWarehouseId]
  );

  const pushActivity = (
    warehouseId: string,
    type: WarehouseActivity['type'],
    description: string
  ) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        warehouseId,
        type,
        description,
        sku: '—',
        quantityDelta: 0,
        timestamp: 'Just now',
        actor: role,
      },
      ...prev,
    ]);
  };

  const handleSaveWarehouse = (
    data: Omit<
      WarehouseRecord,
      | 'id'
      | 'totalUnits'
      | 'availableUnits'
      | 'reservedUnits'
      | 'activeOrders'
      | 'pendingShipments'
      | 'createdDate'
      | 'lastSync'
    >,
    id?: string
  ) => {
    if (id) {
      setWarehouses((prev) =>
        prev.map((wh) => (wh.id === id ? { ...wh, ...data } : wh))
      );
      pushActivity(id, 'Warehouse updated', `Updated ${data.name}.`);
      onLogAudit({
        action: 'Warehouse Updated',
        category: 'Inventory',
        module: 'Warehouse Management',
        entityId: data.code,
        warehouseId: id,
        description: `Updated warehouse ${data.name}.`,
      });
      onNotify(`Warehouse "${data.name}" updated.`);
    } else {
      const newId = `wh-${String(warehouses.length + 1).padStart(2, '0')}`;
      const newWh: WarehouseRecord = {
        ...data,
        id: newId,
        totalUnits: 0,
        availableUnits: 0,
        reservedUnits: 0,
        activeOrders: 0,
        pendingShipments: 0,
        createdDate: '18 Dec 2026',
        lastSync: 'Just now',
      };
      setWarehouses((prev) => [...prev, newWh]);
      pushActivity(newId, 'Warehouse created', `Created ${data.name}.`);
      onLogAudit({
        action: 'Warehouse Created',
        category: 'Inventory',
        module: 'Warehouse Management',
        entityId: data.code,
        warehouseId: newId,
        description: `Registered warehouse ${data.name} (${data.city}).`,
      });
      onNotify(`Warehouse "${data.name}" added.`);
    }

    setEditingWarehouse(null);
    setActiveTab('directory');
  };

  const handleOpenStatusModal = (wh: WarehouseRecord) => {
    setStatusTarget(wh);
    setNextStatus(wh.status === 'Active' ? 'Inactive' : 'Active');
    setStatusReason('');
    setStatusError(null);
  };

  const handleConfirmStatusChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusTarget) return;
    if (!statusReason.trim()) {
      setStatusError('Reason for status change is required.');
      return;
    }

    setWarehouses((prev) =>
      prev.map((w) =>
        w.id === statusTarget.id ? { ...w, status: nextStatus } : w
      )
    );
    pushActivity(
      statusTarget.id,
      'Status changed',
      `Status changed from ${statusTarget.status} to ${nextStatus}: ${statusReason.trim()}`
    );
    onLogAudit({
      action: 'Warehouse Status Changed',
      category: 'Inventory',
      module: 'Warehouse Management',
      entityId: statusTarget.code,
      warehouseId: statusTarget.id,
      description: `Changed ${statusTarget.name} from ${statusTarget.status} to ${nextStatus}.`,
      reason: statusReason.trim(),
      changes: [
        {
          field: 'status',
          previousValue: statusTarget.status,
          newValue: nextStatus,
        },
      ],
    });
    onNotify(`${statusTarget.name} marked as ${nextStatus}.`);
    setStatusTarget(null);
  };

  // Location handlers
  const handleAddLocation = (
    data: Omit<WarehouseLocationNode, 'id' | 'createdDate'>
  ) => {
    const newLoc: WarehouseLocationNode = {
      ...data,
      id: `loc-${Date.now()}`,
      createdDate: '18 Dec 2026',
    };
    setLocations((prev) => [...prev, newLoc]);
    pushActivity(
      data.warehouseId,
      'Location updated',
      `Added ${data.type} ${data.code}.`
    );
    onNotify(`Added ${data.type} ${data.code}.`);
  };

  const handleEditLocation = (id: string, code: string, name: string) => {
    setLocations((prev) =>
      prev.map((l) => (l.id === id ? { ...l, code, name } : l))
    );
    onNotify(`Location ${code} updated.`);
  };

  const handleToggleLocationStatus = (node: WarehouseLocationNode) => {
    const next = node.status === 'Active' ? 'Inactive' : 'Active';
    setLocations((prev) =>
      prev.map((l) => (l.id === node.id ? { ...l, status: next } : l))
    );
    onNotify(`Location ${node.code} marked ${next}.`);
  };

  const handleDeleteLocation = (node: WarehouseLocationNode) => {
    setLocations((prev) => prev.filter((l) => l.id !== node.id));
    pushActivity(
      node.warehouseId,
      'Location updated',
      `Deleted ${node.type} ${node.code}.`
    );
    onNotify(`Location ${node.code} deleted.`);
  };

  // Operator assignment handlers (updates sharedUsers directly!)
  const handleAssignOperator = (userId: string, warehouseId: string) => {
    const op = users.find((u) => u.id === userId);
    const wh = warehouses.find((w) => w.id === warehouseId);
    if (!op || !wh) return;

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              assignedWarehouseIds: Array.from(
                new Set([...u.assignedWarehouseIds, warehouseId])
              ),
              assignmentDate: '18 Dec 2026',
              assignedBy: role,
            }
          : u
      )
    );

    pushActivity(
      warehouseId,
      'Operator assigned',
      `Assigned operator ${op.fullName} (${op.id}).`
    );
    onLogAudit({
      action: 'Warehouse Assigned',
      category: 'User Management',
      module: 'Warehouse Management',
      entityId: op.id,
      warehouseId,
      description: `Assigned operator ${op.fullName} to ${wh.code}.`,
    });
    onNotify(`Assigned ${op.fullName} to ${wh.code}.`);
  };

  const handleRemoveOperator = (userId: string, warehouseId: string) => {
    const op = users.find((u) => u.id === userId);
    const wh = warehouses.find((w) => w.id === warehouseId);
    if (!op || !wh) return;

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              assignedWarehouseIds: u.assignedWarehouseIds.filter(
                (id) => id !== warehouseId
              ),
            }
          : u
      )
    );

    pushActivity(
      warehouseId,
      'Operator assigned',
      `Removed operator ${op.fullName} (${op.id}).`
    );
    onLogAudit({
      action: 'Warehouse Access Removed',
      category: 'User Management',
      module: 'Warehouse Management',
      entityId: op.id,
      warehouseId,
      description: `Removed operator ${op.fullName} from ${wh.code}.`,
    });
    onNotify(`Removed ${op.fullName} from ${wh.code}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Warehouse Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage facilities, storage hierarchy, operator assignments, and
            operational status across StockFlow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs">
            <Shield className="h-3.5 w-3.5 text-indigo-600" />
            <span className="text-slate-500">Role:</span>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value as UserRole);
                setSelectedWarehouseId(null);
              }}
              aria-label="Simulated warehouse role"
              className="font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {canAddOrEdit && !selectedWarehouse && activeTab !== 'add' && (
            <button
              type="button"
              onClick={() => {
                setEditingWarehouse(null);
                setActiveTab('add');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Warehouse</span>
            </button>
          )}
        </div>
      </div>

      {/* Details View OR Tabs */}
      {selectedWarehouse ? (
        <WarehouseDetailsView
          warehouse={selectedWarehouse}
          warehouses={visibleWarehouses}
          locations={locations}
          users={users}
          activities={activities}
          role={role}
          onBack={() => setSelectedWarehouseId(null)}
          onUpdateGeneralInfo={(id, updates) => {
            setWarehouses((prev) =>
              prev.map((w) => (w.id === id ? { ...w, ...updates } : w))
            );
            pushActivity(
              id,
              'Warehouse updated',
              `Updated general information for ${updates.name ?? selectedWarehouse.name}.`
            );
            onNotify('Warehouse general information updated.');
          }}
          onRequestStatusChange={handleOpenStatusModal}
          onAddLocation={handleAddLocation}
          onEditLocation={handleEditLocation}
          onToggleLocationStatus={handleToggleLocationStatus}
          onDeleteLocation={handleDeleteLocation}
          onAssignOperator={handleAssignOperator}
          onRemoveOperator={handleRemoveOperator}
        />
      ) : (
        <>
          <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
            {[
              { id: 'overview', label: 'Warehouse Overview', icon: LayoutDashboard },
              { id: 'directory', label: 'All Warehouses', icon: Building2 },
              ...(canAddOrEdit
                ? [{ id: 'add', label: 'Add Warehouse', icon: Plus }]
                : []),
              { id: 'locations', label: 'Warehouse Locations', icon: FolderTree },
              { id: 'operators', label: 'Operator Assignments', icon: UserCheck },
              { id: 'activity', label: 'Warehouse Activity', icon: Activity },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (tab.id !== 'add') setEditingWarehouse(null);
                    setActiveTab(tab.id as WarehouseTab);
                  }}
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
            <WarehouseOverviewPanel
              warehouses={visibleWarehouses}
              users={users}
              activities={activities}
              onSelectWarehouse={(wh) => setSelectedWarehouseId(wh.id)}
            />
          )}

          {activeTab === 'directory' && (
            <WarehouseDirectoryTable
              warehouses={visibleWarehouses}
              users={users}
              globalSearch={globalSearch}
              role={role}
              assignedWarehouseId={assignedWarehouseId}
              onViewDetails={(wh) => setSelectedWarehouseId(wh.id)}
              onEditWarehouse={(wh) => {
                setEditingWarehouse(wh);
                setActiveTab('add');
              }}
              onRequestStatusChange={handleOpenStatusModal}
            />
          )}

          {activeTab === 'add' && canAddOrEdit && (
            <WarehouseFormView
              key={editingWarehouse?.id ?? 'new'}
              mode={editingWarehouse ? 'edit' : 'create'}
              initialWarehouse={editingWarehouse}
              existingWarehouses={warehouses}
              onCancel={() => {
                setEditingWarehouse(null);
                setActiveTab('directory');
              }}
              onSave={handleSaveWarehouse}
            />
          )}

          {activeTab === 'locations' && (
            <WarehouseLocationsPanel
              warehouses={visibleWarehouses}
              locations={locations}
              role={role}
              onAddLocation={handleAddLocation}
              onEditLocation={handleEditLocation}
              onToggleLocationStatus={handleToggleLocationStatus}
              onDeleteLocation={handleDeleteLocation}
            />
          )}

          {activeTab === 'operators' && (
            <OperatorAssignmentsPanel
              warehouses={visibleWarehouses}
              users={users}
              role={role}
              onAssignOperator={handleAssignOperator}
              onRemoveOperator={handleRemoveOperator}
            />
          )}

          {activeTab === 'activity' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3">
                Warehouse Activity Log
              </h3>
              <ul className="mt-3 divide-y divide-slate-100 text-xs">
                {activities
                  .filter(
                    (a) =>
                      !isOperator || a.warehouseId === assignedWarehouseId
                  )
                  .map((act) => (
                    <li
                      key={act.id}
                      className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {act.type}
                        </span>{' '}
                        <span className="text-slate-800 ml-1">
                          {act.description}
                        </span>{' '}
                        <span className="text-slate-500">
                          &middot; {act.actor}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {act.timestamp}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </>
      )}

      {/* Status Change Modal with Mandatory Reason */}
      {statusTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Change Status &mdash; {statusTarget.code}
              </h4>
              <button
                type="button"
                onClick={() => setStatusTarget(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleConfirmStatusChange}
              className="mt-4 space-y-3.5 text-xs"
            >
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  New Warehouse Status
                </label>
                <select
                  value={nextStatus}
                  onChange={(e) =>
                    setNextStatus(e.target.value as WarehouseStatus)
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                >
                  <option value="Active">Active</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Reason for Status Change{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={statusReason}
                  onChange={(e) => {
                    setStatusReason(e.target.value);
                    setStatusError(null);
                  }}
                  placeholder="Provide operational reason..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
                {statusError && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {statusError}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setStatusTarget(null)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Confirm Status Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
