import { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Clock,
  FolderTree,
  Info,
  Mail,
  MapPin,
  Phone,
  Power,
  Save,
  UserCheck,
  Users,
} from 'lucide-react';
import type { SystemUser } from '../../types/users';
import type {
  UserRole,
  WarehouseActivity,
  WarehouseLocationNode,
  WarehouseRecord,
  WarehouseType,
} from '../../types/warehouses';
import { OperatorAssignmentsPanel } from './OperatorAssignmentsPanel';
import { WarehouseLocationsPanel } from './WarehouseLocationsPanel';

interface WarehouseDetailsViewProps {
  warehouse: WarehouseRecord;
  warehouses: WarehouseRecord[];
  locations: WarehouseLocationNode[];
  users: SystemUser[];
  activities: WarehouseActivity[];
  role: UserRole;
  onBack: () => void;
  onUpdateGeneralInfo: (
    id: string,
    updates: Partial<WarehouseRecord>
  ) => void;
  onRequestStatusChange: (warehouse: WarehouseRecord) => void;
  onAddLocation: (
    data: Omit<WarehouseLocationNode, 'id' | 'createdDate'>
  ) => void;
  onEditLocation: (id: string, code: string, name: string) => void;
  onToggleLocationStatus: (node: WarehouseLocationNode) => void;
  onDeleteLocation: (node: WarehouseLocationNode) => void;
  onAssignOperator: (userId: string, warehouseId: string) => void;
  onRemoveOperator: (userId: string, warehouseId: string) => void;
}

type DetailTab =
  | 'overview'
  | 'general'
  | 'locations'
  | 'operators'
  | 'activity';

export function WarehouseDetailsView({
  warehouse,
  warehouses,
  locations,
  users,
  activities,
  role,
  onBack,
  onUpdateGeneralInfo,
  onRequestStatusChange,
  onAddLocation,
  onEditLocation,
  onToggleLocationStatus,
  onDeleteLocation,
  onAssignOperator,
  onRemoveOperator,
}: WarehouseDetailsViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [editName, setEditName] = useState(warehouse.name);
  const [editType, setEditType] = useState<WarehouseType>(warehouse.type);
  const [editDesc, setEditDesc] = useState(warehouse.description);
  const [editContact, setEditContact] = useState(warehouse.contactPerson);
  const [editPhone, setEditPhone] = useState(warehouse.contactNumber);
  const [editEmail, setEditEmail] = useState(warehouse.email);
  const [editHours, setEditHours] = useState(warehouse.operatingHours);

  const canMutate = role === 'Administrator' || role === 'Fulfilment Manager';
  const warehouseActivities = activities.filter(
    (a) => a.warehouseId === warehouse.id
  );
  const utilizationPct =
    warehouse.capacityUnits > 0
      ? Math.min(
          100,
          Math.round((warehouse.totalUnits / warehouse.capacityUnits) * 100)
        )
      : 0;

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onUpdateGeneralInfo(warehouse.id, {
      name: editName.trim(),
      type: editType,
      description: editDesc.trim(),
      contactPerson: editContact.trim(),
      manager: editContact.trim(),
      contactNumber: editPhone.trim(),
      email: editEmail.trim(),
      operatingHours: editHours.trim(),
    });
  };

  const tabs: Array<{
    id: DetailTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: Info },
    { id: 'general', label: 'General Information', icon: Save },
    { id: 'locations', label: 'Locations', icon: FolderTree },
    { id: 'operators', label: 'Assigned Operators', icon: Users },
    { id: 'activity', label: 'Activity History', icon: Activity },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Warehouses / {warehouse.code}</span>
          </button>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-semibold text-slate-900">
              {warehouse.name}
            </h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                warehouse.status === 'Active'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : warehouse.status === 'Maintenance'
                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
              }`}
            >
              {warehouse.status}
            </span>
          </div>
        </div>

        {canMutate && (
          <button
            type="button"
            onClick={() => onRequestStatusChange(warehouse)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto cursor-pointer"
          >
            <Power className="h-3.5 w-3.5 text-indigo-600" />
            <span>Change Status</span>
          </button>
        )}
      </div>

      {/* 5 Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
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
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Warehouse Summary
            </h3>
            <p className="text-xs text-slate-600">{warehouse.description}</p>
            <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <dt className="text-slate-500">Address</dt>
                  <dd className="font-medium text-slate-900">
                    {warehouse.addressLine1}
                    {warehouse.addressLine2
                      ? `, ${warehouse.addressLine2}`
                      : ''}
                    <br />
                    {warehouse.city}, {warehouse.state} {warehouse.postalCode},{' '}
                    {warehouse.country}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <UserCheck className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <dt className="text-slate-500">Contact Person</dt>
                  <dd className="font-medium text-slate-900">
                    {warehouse.contactPerson}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <dt className="text-slate-500">Contact Phone</dt>
                  <dd className="font-medium text-slate-900">
                    {warehouse.contactNumber}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <dt className="text-slate-500">Contact Email</dt>
                  <dd className="font-medium text-slate-900">
                    {warehouse.email}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <dt className="text-slate-500">Operating Hours</dt>
                  <dd className="font-medium text-slate-900">
                    {warehouse.operatingHours}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Storage Capacity &amp; Stock
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Total Stock</p>
                <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                  {warehouse.totalUnits.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Available</p>
                <p className="mt-1 text-base font-bold text-indigo-600 tabular-nums">
                  {warehouse.availableUnits.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Reserved</p>
                <p className="mt-1 text-base font-bold text-sky-600 tabular-nums">
                  {warehouse.reservedUnits.toLocaleString()}
                </p>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600">
                  Capacity Utilization ({warehouse.capacityUnits.toLocaleString()}{' '}
                  {warehouse.capacityUnit})
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {utilizationPct}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full"
                  style={{ width: `${utilizationPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'general' && (
        <form
          onSubmit={handleSaveGeneral}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4"
        >
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Editable General Information
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Warehouse Name
              </label>
              <input
                type="text"
                disabled={!canMutate}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Warehouse Type
              </label>
              <select
                disabled={!canMutate}
                value={editType}
                onChange={(e) => setEditType(e.target.value as WarehouseType)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              >
                <option value="Fulfilment Center">Fulfilment Center</option>
                <option value="Distribution Hub">Distribution Hub</option>
                <option value="Regional Depot">Regional Depot</option>
                <option value="Cold Storage">Cold Storage</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contact Person
              </label>
              <input
                type="text"
                disabled={!canMutate}
                value={editContact}
                onChange={(e) => setEditContact(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contact Phone
              </label>
              <input
                type="tel"
                disabled={!canMutate}
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contact Email
              </label>
              <input
                type="email"
                disabled={!canMutate}
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Operating Hours
              </label>
              <input
                type="text"
                disabled={!canMutate}
                value={editHours}
                onChange={(e) => setEditHours(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                disabled={!canMutate}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              />
            </div>
          </div>

          {canMutate && (
            <div className="flex justify-end border-t border-slate-100 pt-3">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save General Info</span>
              </button>
            </div>
          )}
        </form>
      )}

      {activeTab === 'locations' && (
        <WarehouseLocationsPanel
          warehouses={warehouses}
          locations={locations}
          fixedWarehouseId={warehouse.id}
          role={role}
          onAddLocation={onAddLocation}
          onEditLocation={onEditLocation}
          onToggleLocationStatus={onToggleLocationStatus}
          onDeleteLocation={onDeleteLocation}
        />
      )}

      {activeTab === 'operators' && (
        <OperatorAssignmentsPanel
          warehouses={warehouses}
          users={users}
          fixedWarehouseId={warehouse.id}
          role={role}
          onAssignOperator={onAssignOperator}
          onRemoveOperator={onRemoveOperator}
        />
      )}

      {activeTab === 'activity' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3">
            Warehouse Activity History
          </h3>
          {warehouseActivities.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No activities recorded for this warehouse.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {warehouseActivities.map((act) => (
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
                    <span className="text-slate-500">&middot; {act.actor}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {act.timestamp}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
