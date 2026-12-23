'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  History,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import type {
  DiscrepancyCategory,
  DiscrepancyRecord,
  DiscrepancyStatus,
  SeverityLevel,
  StockMovementAuditRecord,
} from '../../types/auditor';
import type { TenantEmployee } from '../../types/saas';

const CATEGORIES: DiscrepancyCategory[] = [
  'Stock shortage',
  'Excess stock',
  'Damaged products',
  'Expired products',
  'Missing documentation',
  'Unauthorized adjustment',
  'Incorrect warehouse location',
  'Purchase quantity mismatch',
  'Shipment mismatch',
  'Unusual transaction',
];

interface DiscrepancyViewProps {
  discrepancies: DiscrepancyRecord[];
  warehouses: Array<{ id: string; name: string }>;
  globalSearch: string;
  onCreateDiscrepancy: (d: DiscrepancyRecord) => void;
  onUpdateStatus: (id: string, status: DiscrepancyStatus) => void;
}

export function AuditorDiscrepancyView({
  discrepancies,
  warehouses,
  globalSearch,
  onCreateDiscrepancy,
  onUpdateStatus,
}: DiscrepancyViewProps) {
  const [sevFilter, setSevFilter] = useState<'All' | SeverityLevel>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | DiscrepancyStatus>('All');
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DiscrepancyCategory>('Stock shortage');
  const [severity, setSeverity] = useState<SeverityLevel>('High');
  const [whName, setWhName] = useState(warehouses[0]?.name ?? 'Hyderabad Warehouse');
  const [relatedRef, setRelatedRef] = useState('');
  const [department, setDepartment] = useState('Inventory Operations');
  const [description, setDescription] = useState('');

  const q = globalSearch.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      discrepancies.filter((d) => {
        if (sevFilter !== 'All' && d.severity !== sevFilter) return false;
        if (statusFilter !== 'All' && d.status !== statusFilter) return false;
        if (!q) return true;
        return (
          d.id.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q) ||
          d.relatedRef.toLowerCase().includes(q)
        );
      }),
    [discrepancies, sevFilter, statusFilter, q]
  );

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D4] px-5 py-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#C99A45]" />
            <h2 className="text-sm font-bold text-[#493722]">
              Discrepancy Management ({filtered.length})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sevFilter}
              onChange={(e) => setSevFilter(e.target.value as 'All' | SeverityLevel)}
              className="h-8 rounded-lg border border-[#EDE3D4] px-2 text-xs"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | DiscrepancyStatus)
              }
              className="h-8 rounded-lg border border-[#EDE3D4] px-2 text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Under Investigation">Under Investigation</option>
              <option value="Action Required">Action Required</option>
              <option value="Awaiting Verification">Awaiting Verification</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Raise Discrepancy
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#887A68]">
              <tr>
                <th className="px-4 py-3">ID &amp; Finding</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Warehouse &amp; Dept</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]/70">
              {filtered.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#493722]">{d.title}</p>
                    <p className="font-mono text-[10px] text-[#887A68]">
                      {d.id} &middot; Ref: {d.relatedRef}
                    </p>
                  </td>
                  <td className="px-4 py-3">{d.category}</td>
                  <td className="px-4 py-3">
                    <p>{d.warehouseName}</p>
                    <p className="text-[10px] text-[#887A68]">{d.department}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        d.severity === 'Critical'
                          ? 'bg-rose-100 text-rose-700'
                          : d.severity === 'High'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#EFE2CC] text-[#493722]'
                      }`}
                    >
                      {d.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={d.status}
                      onChange={(e) =>
                        onUpdateStatus(d.id, e.target.value as DiscrepancyStatus)
                      }
                      className="rounded-lg border border-[#EDE3D4] bg-white px-2 py-1 text-[11px]"
                    >
                      <option value="Open">Open</option>
                      <option value="Under Investigation">Under Investigation</option>
                      <option value="Action Required">Action Required</option>
                      <option value="Awaiting Verification">Awaiting Verification</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {d.status !== 'Closed' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(d.id, 'Closed')}
                        className="rounded-lg bg-[#829779] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        Close Finding
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {showCreate && (
        <div
          onClick={() => setShowCreate(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              onCreateDiscrepancy({
                id: `DISC-${404 + discrepancies.length}`,
                title: title.trim(),
                category,
                severity,
                status: 'Open',
                warehouseName: whName,
                relatedRef: relatedRef.trim() || 'MANUAL-AUDIT',
                department,
                description: description.trim() || 'Raised during warehouse audit.',
                createdAt: new Date().toISOString().slice(0, 10),
              });
              setTitle('');
              setDescription('');
              setShowCreate(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs"
          >
            <h3 className="text-base font-bold text-[#493722]">
              Create Discrepancy Record
            </h3>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Discrepancy Title"
              className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DiscrepancyCategory)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={whName}
                onChange={(e) => setWhName(e.target.value)}
                className="h-9 rounded-lg border border-[#EDE3D4] px-2"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={relatedRef}
                onChange={(e) => setRelatedRef(e.target.value)}
                placeholder="SKU / PO / TXN Ref"
                className="h-9 rounded-lg border border-[#EDE3D4] px-3"
              />
            </div>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Responsible Department"
              className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed audit description..."
              className="w-full rounded-lg border border-[#EDE3D4] p-2.5"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg border border-[#EDE3D4] px-3.5 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#C99A45] px-3.5 py-2 font-semibold text-white cursor-pointer"
              >
                Submit Finding
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AuditorEmployeeActivityView({
  employees,
  movements,
}: {
  employees: TenantEmployee[];
  movements: StockMovementAuditRecord[];
}) {
  return (
    <section className="rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
      <div className="flex items-center gap-2 border-b border-[#EDE3D4] px-5 py-4">
        <Users className="h-4 w-4 text-[#C99A45]" />
        <h2 className="text-sm font-bold text-[#493722]">
          Employee Activity Monitoring (Read-Only · {employees.length} Staff)
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#887A68]">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Transactions Logged</th>
              <th className="px-4 py-3">Flagged Activity</th>
              <th className="px-4 py-3">Last Login</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]/70">
            {employees.map((e) => {
              const empTxns = movements.filter((m) => m.performedBy === e.fullName);
              const flagged = empTxns.filter((m) => m.status === 'Flagged').length;
              return (
                <tr key={e.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#493722]">{e.fullName}</p>
                    <p className="text-[11px] text-[#887A68]">{e.email}</p>
                  </td>
                  <td className="px-4 py-3">{e.roleName}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold">
                    {empTxns.length}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {flagged > 0 ? (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 font-semibold text-rose-700">
                        {flagged} flagged
                      </span>
                    ) : (
                      <span className="text-[#5D7A54]">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#887A68] tabular-nums">
                    {e.lastLogin}
                  </td>
                  <td className="px-4 py-3">{e.status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function AuditorTransactionHistoryView({
  movements,
  globalSearch,
}: {
  movements: StockMovementAuditRecord[];
  globalSearch: string;
}) {
  const [search, setSearch] = useState('');
  const q = (search || globalSearch).trim().toLowerCase();
  const filtered = movements.filter(
    (m) =>
      !q ||
      m.id.toLowerCase().includes(q) ||
      m.sku.toLowerCase().includes(q) ||
      m.referenceDoc.toLowerCase().includes(q) ||
      m.performedBy.toLowerCase().includes(q)
  );

  return (
    <section className="rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D4] px-5 py-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#C99A45]" />
          <h2 className="text-sm font-bold text-[#493722]">
            Centralized Read-Only Transaction History ({filtered.length})
          </h2>
        </div>
        <div className="relative w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#887A68]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, SKU, doc..."
            className="h-8 w-full rounded-lg border border-[#EDE3D4] pl-8 pr-2 text-xs"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#887A68]">
            <tr>
              <th className="px-4 py-3">Transaction</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3">Actor &amp; Approval</th>
              <th className="px-4 py-3">Doc Ref</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]/70">
            {filtered.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-3 font-mono font-semibold">{m.id}</td>
                <td className="px-4 py-3">{m.movementType}</td>
                <td className="px-4 py-3">{m.warehouseName}</td>
                <td className="px-4 py-3">
                  {m.performedBy} &rarr;{' '}
                  <span className="text-[#887A68]">{m.approvedBy}</span>
                </td>
                <td className="px-4 py-3 font-mono">{m.referenceDoc}</td>
                <td className="px-4 py-3 text-[#887A68] tabular-nums">{m.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
