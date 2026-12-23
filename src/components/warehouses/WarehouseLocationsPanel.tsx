import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Edit3,
  FolderTree,
  Plus,
  Power,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  LocationNodeType,
  UserRole,
  WarehouseLocationNode,
  WarehouseRecord,
} from '../../types/warehouses';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface WarehouseLocationsPanelProps {
  warehouses: WarehouseRecord[];
  locations: WarehouseLocationNode[];
  fixedWarehouseId?: string;
  role: UserRole;
  onAddLocation: (
    data: Omit<WarehouseLocationNode, 'id' | 'createdDate'>
  ) => void;
  onEditLocation: (id: string, code: string, name: string) => void;
  onToggleLocationStatus: (node: WarehouseLocationNode) => void;
  onDeleteLocation: (node: WarehouseLocationNode) => void;
}

const NEXT_CHILD_TYPE: Record<LocationNodeType, LocationNodeType | null> = {
  Zone: 'Aisle',
  Aisle: 'Rack',
  Rack: 'Bin',
  Bin: null,
};

const TYPE_BADGE: Record<LocationNodeType, string> = {
  Zone: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Aisle: 'bg-sky-50 text-sky-700 border-sky-200',
  Rack: 'bg-amber-50 text-amber-700 border-amber-200',
  Bin: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function WarehouseLocationsPanel({
  warehouses,
  locations,
  fixedWarehouseId,
  role,
  onAddLocation,
  onEditLocation,
  onToggleLocationStatus,
  onDeleteLocation,
}: WarehouseLocationsPanelProps) {
  const [selectedWhId, setSelectedWhId] = useState(
    fixedWarehouseId ?? warehouses[0]?.id ?? 'wh-01'
  );
  const activeWhId = fixedWarehouseId ?? selectedWhId;

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | LocationNodeType>('All');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'loc-hyd-za': true,
    'loc-hyd-aa1': true,
    'loc-hyd-ra101': true,
    'loc-che-za': true,
  });

  // Modal state for Add / Edit location
  const [modalState, setModalState] = useState<{
    mode: 'create' | 'edit';
    parentId: string | null;
    type: LocationNodeType;
    node?: WarehouseLocationNode;
  } | null>(null);
  const [locCode, setLocCode] = useState('');
  const [locName, setLocName] = useState('');
  const [locError, setLocError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<WarehouseLocationNode | null>(null);

  const canManage = role === 'Administrator' || role === 'Fulfilment Manager';

  const whLocations = useMemo(
    () => locations.filter((l) => l.warehouseId === activeWhId),
    [locations, activeWhId]
  );

  const deleteBlockedReason = useMemo(() => {
    if (!deleteTarget) return null;
    const hasChildren = whLocations.some(
      (l) => l.parentId === deleteTarget.id
    );
    if (hasChildren) {
      return `Cannot delete "${deleteTarget.name}" because it has dependent child locations. Remove or deactivate child locations first.`;
    }
    return null;
  }, [deleteTarget, whLocations]);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openCreateModal = (
    parentId: string | null,
    type: LocationNodeType
  ) => {
    setLocCode('');
    setLocName('');
    setLocError(null);
    setModalState({ mode: 'create', parentId, type });
  };

  const openEditModal = (node: WarehouseLocationNode) => {
    setLocCode(node.code);
    setLocName(node.name);
    setLocError(null);
    setModalState({
      mode: 'edit',
      parentId: node.parentId,
      type: node.type,
      node,
    });
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalState) return;
    if (!locCode.trim() || !locName.trim()) {
      setLocError('Both Location Code and Name are required.');
      return;
    }

    if (modalState.mode === 'create') {
      onAddLocation({
        warehouseId: activeWhId,
        parentId: modalState.parentId,
        type: modalState.type,
        code: locCode.trim().toUpperCase(),
        name: locName.trim(),
        status: 'Active',
      });
      if (modalState.parentId) {
        setExpanded((prev) => ({ ...prev, [modalState.parentId!]: true }));
      }
    } else if (modalState.node) {
      onEditLocation(
        modalState.node.id,
        locCode.trim().toUpperCase(),
        locName.trim()
      );
    }

    setModalState(null);
  };

  // Recursive tree renderer
  const renderNodes = (parentId: string | null, depth: number) => {
    const children = whLocations.filter((l) => l.parentId === parentId);
    if (children.length === 0) return null;

    return (
      <ul className={depth > 0 ? 'ml-6 border-l border-slate-200 pl-3 space-y-1.5 mt-1.5' : 'space-y-2'}>
        {children.map((node) => {
          const hasChildren = whLocations.some((l) => l.parentId === node.id);
          const isExpanded = expanded[node.id] ?? false;
          const nextChildType = NEXT_CHILD_TYPE[node.type];

          const q = search.trim().toLowerCase();
          const matchesFilter =
            (typeFilter === 'All' || node.type === typeFilter) &&
            (!q ||
              node.name.toLowerCase().includes(q) ||
              node.code.toLowerCase().includes(q));

          return (
            <li key={node.id}>
              {matchesFilter && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs hover:border-slate-300">
                  <div className="flex items-center gap-2 min-w-0">
                    {hasChildren ? (
                      <button
                        type="button"
                        onClick={() => toggleExpand(node.id)}
                        className="rounded p-0.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                        aria-label={isExpanded ? 'Collapse' : 'Expand'}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </button>
                    ) : (
                      <span className="w-4" />
                    )}

                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                        TYPE_BADGE[node.type]
                      }`}
                    >
                      {node.type}
                    </span>

                    <span className="font-mono font-semibold text-slate-900">
                      {node.code}
                    </span>
                    <span className="text-slate-600 truncate">{node.name}</span>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        node.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {node.status}
                    </span>
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-1">
                      {nextChildType && (
                        <button
                          type="button"
                          onClick={() => openCreateModal(node.id, nextChildType)}
                          className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-1 text-[10px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add {nextChildType}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(node)}
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                        title="Edit location"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleLocationStatus(node)}
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-amber-600 cursor-pointer"
                        title={
                          node.status === 'Active' ? 'Deactivate' : 'Activate'
                        }
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(node)}
                        className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        title="Delete location"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
              {(isExpanded || q || typeFilter !== 'All') &&
                renderNodes(node.id, depth + 1)}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <FolderTree className="h-4 w-4 text-indigo-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Warehouse Location Hierarchy (Zone &rarr; Aisle &rarr; Rack &rarr;
              Bin)
            </h3>
            <p className="text-xs text-slate-500">
              Manage physical storage topology inside each facility
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!fixedWarehouseId && (
            <select
              value={activeWhId}
              onChange={(e) => setSelectedWhId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
            >
              {warehouses.map((wh) => (
                <option key={wh.id} value={wh.id}>
                  {wh.code} – {wh.city}
                </option>
              ))}
            </select>
          )}

          <div className="relative w-48">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search location..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-6 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'All' | LocationNodeType)
            }
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="All">All Types</option>
            <option value="Zone">Zone</option>
            <option value="Aisle">Aisle</option>
            <option value="Rack">Rack</option>
            <option value="Bin">Bin</option>
          </select>

          {canManage && (
            <button
              type="button"
              onClick={() => openCreateModal(null, 'Zone')}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Zone</span>
            </button>
          )}
        </div>
      </div>

      {whLocations.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          No locations configured for this warehouse yet.
        </p>
      ) : (
        <div className="rounded-lg bg-slate-50/70 p-4 border border-slate-100">
          {renderNodes(null, 0)}
        </div>
      )}

      {/* Add / Edit Location Modal */}
      {modalState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-semibold text-slate-900">
                {modalState.mode === 'create'
                  ? `Add ${modalState.type}`
                  : `Edit ${modalState.type}`}
              </h4>
              <button
                type="button"
                onClick={() => setModalState(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="mt-4 space-y-3.5">
              {locError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {locError}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Location Code
                </label>
                <input
                  type="text"
                  value={locCode}
                  onChange={(e) => setLocCode(e.target.value)}
                  placeholder={`e.g. ${modalState.type.toUpperCase()}-01`}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Location Name
                </label>
                <input
                  type="text"
                  value={locName}
                  onChange={(e) => setLocName(e.target.value)}
                  placeholder="Descriptive label..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setModalState(null)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Safe Delete Location Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.code ?? 'Location'}?`}
        description="Deleting removes this location node from the warehouse topology."
        confirmLabel="Delete Location"
        variant="danger"
        blockedReason={deleteBlockedReason}
        onConfirm={() => {
          if (deleteTarget && !deleteBlockedReason) {
            onDeleteLocation(deleteTarget);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
