import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Ban,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  MapPin,
  PackageOpen,
  Power,
  Search,
  X,
} from 'lucide-react';
import type { AccountStatus, SystemRole, SystemUser } from '../../types/users';
import type { WarehouseRecord } from '../../types/warehouses';

interface UsersTableProps {
  users: SystemUser[];
  warehouses: WarehouseRecord[];
  globalSearch: string;
  currentRole: SystemRole;
  onViewUser: (user: SystemUser) => void;
  onEditUser: (user: SystemUser) => void;
  onManageWarehouseAccess: () => void;
  onRequestStatusChange: (user: SystemUser, nextStatus: AccountStatus) => void;
  onExportCsv: (filtered: SystemUser[]) => void;
}

const STATUS_BADGE: Record<AccountStatus, string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Inactive: 'border-slate-200 bg-slate-100 text-slate-600',
  'Pending Invitation': 'border-amber-200 bg-amber-50 text-amber-700',
  Suspended: 'border-rose-200 bg-rose-50 text-rose-700',
};

type SortField = 'fullName' | 'role' | 'createdDateIso' | 'lastLoginIso';
const PAGE_SIZE = 6;

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function UsersTable({
  users,
  warehouses,
  globalSearch,
  currentRole,
  onViewUser,
  onEditUser,
  onManageWarehouseAccess,
  onRequestStatusChange,
  onExportCsv,
}: UsersTableProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | SystemRole>('All');
  const [warehouseFilter, setWarehouseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AccountStatus>('All');
  const [createdDateFilter, setCreatedDateFilter] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdDateIso');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  const isAdmin = currentRole === 'Admin';

  const warehouseNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const wh of warehouses) {
      map[wh.id] = wh.code;
    }
    return map;
  }, [warehouses]);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = users.filter((user) => {
      if (roleFilter !== 'All' && user.role !== roleFilter) return false;
      if (statusFilter !== 'All' && user.status !== statusFilter) return false;
      if (
        warehouseFilter !== 'All' &&
        !user.allWarehousesAccess &&
        !user.assignedWarehouseIds.includes(warehouseFilter)
      ) {
        return false;
      }
      if (createdDateFilter && user.createdDateIso !== createdDateFilter) {
        return false;
      }
      if (!effectiveQuery) return true;
      return (
        user.id.toLowerCase().includes(effectiveQuery) ||
        user.fullName.toLowerCase().includes(effectiveQuery) ||
        user.email.toLowerCase().includes(effectiveQuery) ||
        user.employeeId.toLowerCase().includes(effectiveQuery)
      );
    });

    return [...filtered].sort((a, b) => {
      const cmp = a[sortField].localeCompare(b[sortField]);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    users,
    roleFilter,
    statusFilter,
    warehouseFilter,
    createdDateFilter,
    effectiveQuery,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearch('');
    setRoleFilter('All');
    setWarehouseFilter('All');
    setStatusFilter('All');
    setCreatedDateFilter('');
    setCurrentPage(1);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, email, User ID, Employee ID..."
              aria-label="Search users"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCurrentPage(1);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={clearAllFilters}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Clear Filters
            </button>
            <button
              type="button"
              onClick={() => onExportCsv(filteredAndSorted)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-indigo-600" />
              <span>Export CSV ({filteredAndSorted.length})</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as 'All' | SystemRole);
              setCurrentPage(1);
            }}
            aria-label="Filter by role"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="All">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Fulfilment Manager">Fulfilment Manager</option>
            <option value="Warehouse Operator">Warehouse Operator</option>
            <option value="Auditor">Auditor</option>
            <option value="Customer">Customer</option>
          </select>

          <select
            value={warehouseFilter}
            onChange={(e) => {
              setWarehouseFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by warehouse"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="All">All Warehouses</option>
            {warehouses.map((wh) => (
              <option key={wh.id} value={wh.id}>
                {wh.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'All' | AccountStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Pending Invitation">Pending Invitation</option>
            <option value="Suspended">Suspended</option>
          </select>

          <input
            type="date"
            value={createdDateFilter}
            onChange={(e) => {
              setCreatedDateFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by creation date"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-3 py-3">User ID</th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('fullName')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>User</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">Email</th>
              <th className="px-3 py-3">Phone</th>
              <th className="px-3 py-3">Emp ID</th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('role')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Role</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">Assigned WH</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('lastLoginIso')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Last Login</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('createdDateIso')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Created</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-4 py-12 text-center">
                  <PackageOpen className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-slate-900">
                    No users match your filters
                  </p>
                </td>
              </tr>
            ) : (
              paginated.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-3 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                    {user.id}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewUser(user)}
                      className="inline-flex items-center gap-2 text-left cursor-pointer group"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">
                        {getInitials(user.fullName)}
                      </span>
                      <span className="font-semibold text-slate-900 group-hover:text-indigo-600">
                        {user.fullName}
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-3 text-slate-600 whitespace-nowrap">
                    {user.email}
                  </td>
                  <td className="px-3 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                    {user.phone}
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {user.employeeId}
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-800 whitespace-nowrap">
                    {user.role}
                  </td>
                  <td className="px-3 py-3 text-slate-600 whitespace-nowrap">
                    {user.role === 'Customer'
                      ? 'N/A'
                      : user.allWarehousesAccess
                        ? 'All Warehouses'
                        : user.assignedWarehouseIds
                            .map((id) => warehouseNameById[id] ?? id)
                            .join(', ') || 'None'}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE[user.status]
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                    {user.lastLogin}
                  </td>
                  <td className="px-3 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                    {user.createdDate}
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onViewUser(user)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                        title="View Profile"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditUser(user)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                            title="Edit User / Change Role"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          {user.role !== 'Customer' && (
                            <button
                              type="button"
                              onClick={onManageWarehouseAccess}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                              title="Manage Warehouse Access"
                            >
                              <MapPin className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              onRequestStatusChange(
                                user,
                                user.status === 'Active' ? 'Inactive' : 'Active'
                              )
                            }
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600 cursor-pointer"
                            title={
                              user.status === 'Active'
                                ? 'Deactivate Account'
                                : 'Activate Account'
                            }
                          >
                            <Power className="h-3.5 w-3.5" />
                          </button>
                          {user.status !== 'Suspended' && (
                            <button
                              type="button"
                              onClick={() =>
                                onRequestStatusChange(user, 'Suspended')
                              }
                              className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              title="Suspend Account"
                            >
                              <Ban className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500 tabular-nums">
          Showing{' '}
          <span className="font-medium text-slate-900">
            {filteredAndSorted.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
          </span>{' '}
          to{' '}
          <span className="font-medium text-slate-900">
            {Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)}
          </span>{' '}
          of{' '}
          <span className="font-medium text-slate-900">
            {filteredAndSorted.length}
          </span>{' '}
          users
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setCurrentPage(page)}
              className={`h-7 w-7 rounded-md text-xs font-medium tabular-nums cursor-pointer ${
                safePage === page
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
