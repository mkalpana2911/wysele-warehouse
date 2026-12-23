import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  PackageOpen,
  Search,
  X,
} from 'lucide-react';
import type {
  AuditLogEntry,
  AuditResult,
  AuditRole,
} from '../../types/audit';

interface AuditLogsTableProps {
  logs: AuditLogEntry[];
  globalSearch: string;
  onViewDetails: (entry: AuditLogEntry) => void;
  onRequestExportCsv: (filteredLogs: AuditLogEntry[]) => void;
}

const RESULT_BADGE: Record<AuditResult, string> = {
  Success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Failed: 'border-amber-200 bg-amber-50 text-amber-700',
  Denied: 'border-rose-200 bg-rose-50 text-rose-700',
};

type SortField = 'dateIso' | 'action';
const PAGE_SIZE = 7;

export function AuditLogsTable({
  logs,
  globalSearch,
  onViewDetails,
  onRequestExportCsv,
}: AuditLogsTableProps) {
  const [search, setSearch] = useState('');
  const [userFilter, setUserFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState<'All' | AuditRole>('All');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [resultFilter, setResultFilter] = useState<'All' | AuditResult>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortField, setSortField] = useState<SortField>('dateIso');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const users = useMemo(
    () => ['All', ...Array.from(new Set(logs.map((l) => l.username))).sort()],
    [logs]
  );
  const modules = useMemo(
    () => ['All', ...Array.from(new Set(logs.map((l) => l.module))).sort()],
    [logs]
  );
  const actions = useMemo(
    () => ['All', ...Array.from(new Set(logs.map((l) => l.action))).sort()],
    [logs]
  );

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = logs.filter((entry) => {
      if (userFilter !== 'All' && entry.username !== userFilter) return false;
      if (roleFilter !== 'All' && entry.userRole !== roleFilter) return false;
      if (moduleFilter !== 'All' && entry.module !== moduleFilter) return false;
      if (actionFilter !== 'All' && entry.action !== actionFilter) return false;
      if (resultFilter !== 'All' && entry.result !== resultFilter) return false;
      if (dateFrom && entry.dateIso < dateFrom) return false;
      if (dateTo && entry.dateIso > dateTo) return false;
      if (!effectiveQuery) return true;
      return (
        entry.id.toLowerCase().includes(effectiveQuery) ||
        entry.username.toLowerCase().includes(effectiveQuery) ||
        entry.action.toLowerCase().includes(effectiveQuery) ||
        entry.entityId.toLowerCase().includes(effectiveQuery) ||
        entry.description.toLowerCase().includes(effectiveQuery)
      );
    });

    return [...filtered].sort((a, b) => {
      const cmp =
        sortField === 'action'
          ? a.action.localeCompare(b.action)
          : a.dateIso.localeCompare(b.dateIso) || a.id.localeCompare(b.id);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    logs,
    userFilter,
    roleFilter,
    moduleFilter,
    actionFilter,
    resultFilter,
    dateFrom,
    dateTo,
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

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search Audit ID, username, action, Entity ID..."
              aria-label="Search audit logs"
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

          <button
            type="button"
            onClick={() => onRequestExportCsv(filteredAndSorted)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start lg:self-auto cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-indigo-600" />
            <span>Export Filtered CSV ({filteredAndSorted.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={userFilter}
            onChange={(e) => {
              setUserFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by user"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {users.map((u) => (
              <option key={u} value={u}>
                {u === 'All' ? 'All Users' : u}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as 'All' | AuditRole);
              setCurrentPage(1);
            }}
            aria-label="Filter by role"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Fulfilment Manager">Fulfilment Manager</option>
            <option value="Warehouse Operator">Warehouse Operator</option>
            <option value="Auditor">Auditor</option>
          </select>

          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by module"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {modules.map((m) => (
              <option key={m} value={m}>
                {m === 'All' ? 'All Modules' : m}
              </option>
            ))}
          </select>

          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by action"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {actions.map((a) => (
              <option key={a} value={a}>
                {a === 'All' ? 'All Actions' : a}
              </option>
            ))}
          </select>

          <select
            value={resultFilter}
            onChange={(e) => {
              setResultFilter(e.target.value as 'All' | AuditResult);
              setCurrentPage(1);
            }}
            aria-label="Filter by result"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Results</option>
            <option value="Success">Success</option>
            <option value="Failed">Failed</option>
            <option value="Denied">Denied</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Date from"
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Date to"
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Audit ID</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('dateIso')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Timestamp</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('action')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Action</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">Module</th>
              <th className="px-4 py-3">Entity ID</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">IP Address</th>
              <th className="px-4 py-3">Result</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-4 py-12 text-center">
                  <PackageOpen className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-slate-900">
                    No audit records match your filters
                  </p>
                </td>
              </tr>
            ) : (
              paginated.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails(entry)}
                      className="hover:underline cursor-pointer"
                    >
                      {entry.id}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                    {entry.timestamp}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                    {entry.username}
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {entry.userRole}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {entry.module}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">
                    {entry.entityId}
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                    {entry.description}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {entry.ipAddress}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        RESULT_BADGE[entry.result]
                      }`}
                    >
                      {entry.result}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails(entry)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View</span>
                    </button>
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
          records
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
