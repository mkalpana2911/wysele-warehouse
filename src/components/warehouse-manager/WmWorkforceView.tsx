'use client';

import React, { useMemo, useState } from 'react';
import { ClipboardList, Eye, Plus, UserCheck, UserX, X } from 'lucide-react';
import type { TenantEmployee } from '../../types/saas';
import type { WmTaskCategory, WmTaskItem, WmTaskStatus } from '../../types/warehouseManager';

const TASK_CATEGORIES: WmTaskCategory[] = [
  'Receiving',
  'Picking',
  'Packing',
  'Dispatch',
  'Stock Counting',
  'Inventory Verification',
  'Storage Management',
  'Quality Inspection',
];

const TASK_STATUSES: WmTaskStatus[] = ['Pending', 'In Progress', 'Completed', 'Overdue', 'Cancelled'];

export function WmEmployeesView({
  employees,
  tasks,
  globalSearch,
  canManage,
  onToggleEmployee,
}: {
  employees: TenantEmployee[];
  tasks: WmTaskItem[];
  globalSearch: string;
  canManage: boolean;
  onToggleEmployee: (empId: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedEmp, setSelectedEmp] = useState<TenantEmployee | null>(null);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return employees.filter((e) => {
      if (roleFilter !== 'All' && e.roleName !== roleFilter) return false;
      if (!q) return true;
      return e.fullName.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.roleName.toLowerCase().includes(q);
    });
  }, [employees, search, globalSearch, roleFilter]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722]">Warehouse Employees</h1>
        <p className="text-xs text-[#887A68]">Supervise assigned Inventory Managers, Warehouse Operators, and Auditors.</p>
      </div>
      <div className="flex flex-wrap gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search employee name or email..." className="flex-1 min-w-[200px] rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs" />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs">
          <option value="All">All Roles</option>
          <option value="Inventory Manager">Inventory Manager</option>
          <option value="Warehouse Operator">Warehouse Operator</option>
          <option value="Auditor">Auditor</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">Employee</th><th className="px-4 py-3">Role</th><th className="px-4 py-3 text-right">Assigned Tasks</th><th className="px-4 py-3">Last Login</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.map((e) => {
              const empTasks = tasks.filter((t) => t.assigneeName === e.fullName);
              const done = empTasks.filter((t) => t.status === 'Completed').length;
              return (
                <tr key={e.id}>
                  <td className="px-4 py-3"><p className="font-semibold text-[#493722]">{e.fullName}</p><p className="text-[11px] text-[#887A68]">{e.email}</p></td>
                  <td className="px-4 py-3 font-medium">{e.roleName}</td>
                  <td className="px-4 py-3 text-right font-semibold">{done} / {empTasks.length} done</td>
                  <td className="px-4 py-3 text-[#887A68]">{e.lastLogin}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${e.status === 'Active' ? 'bg-[#829779]/15 text-[#5C6F54]' : 'bg-slate-100 text-slate-600'}`}>{e.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button type="button" onClick={() => setSelectedEmp(e)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#EFE2CC]"><Eye className="h-3.5 w-3.5" /></button>
                      {canManage && (
                        <button type="button" onClick={() => onToggleEmployee(e.id)} className="rounded-lg border border-[#EDE3D4] p-1.5 hover:bg-[#EFE2CC]" title="Toggle Access">
                          {e.status === 'Active' ? <UserX className="h-3.5 w-3.5 text-rose-600" /> : <UserCheck className="h-3.5 w-3.5 text-[#829779]" />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {selectedEmp && (
        <div className="rounded-2xl border border-[#E5C98E] bg-white p-4 text-xs shadow-sm flex items-center justify-between">
          <div>
            <p className="font-bold text-[#493722]">{selectedEmp.fullName} ({selectedEmp.roleName})</p>
            <p className="text-[#887A68]">Phone: {selectedEmp.phone} · Email: {selectedEmp.email} · Created: {selectedEmp.createdAt}</p>
          </div>
          <button type="button" onClick={() => setSelectedEmp(null)}><X className="h-4 w-4 text-[#887A68]" /></button>
        </div>
      )}
    </div>
  );
}

export function WmTaskManagementView({
  tasks,
  employees,
  canManage,
  onCreateTask,
  onUpdateTaskStatus,
  onAddComment,
}: {
  tasks: WmTaskItem[];
  employees: TenantEmployee[];
  canManage: boolean;
  onCreateTask: (task: Omit<WmTaskItem, 'id' | 'comments'>) => void;
  onUpdateTaskStatus: (taskId: string, status: WmTaskStatus) => void;
  onAddComment: (taskId: string, text: string) => void;
}) {
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WmTaskCategory>('Picking');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [assigneeId, setAssigneeId] = useState(employees[0]?.id ?? '');
  const [locationCode, setLocationCode] = useState('Zone A / R-01');
  const [dueDateTime, setDueDateTime] = useState('2026-12-20 17:00');
  const [selectedTask, setSelectedTask] = useState<WmTaskItem | null>(null);
  const [comment, setComment] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const emp = employees.find((x) => x.id === assigneeId) ?? employees[0];
    onCreateTask({
      title: title.trim(),
      category,
      priority,
      status: 'Pending',
      assigneeId: emp?.id ?? 'emp-4',
      assigneeName: emp?.fullName ?? 'Kiran Reddy',
      locationCode,
      dueDateTime,
      description: `${category} assignment at ${locationCode}`,
    });
    setTitle('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#493722]">Task Management</h1>
          <p className="text-xs text-[#887A68]">Assign receiving, picking, packing, dispatch, and verification tasks across shifts.</p>
        </div>
        <div className="flex rounded-xl border border-[#EDE3D4] bg-white p-1 text-xs">
          <button type="button" onClick={() => setViewMode('table')} className={`rounded-lg px-3 py-1 font-semibold ${viewMode === 'table' ? 'bg-[#C99A45] text-white' : 'text-[#887A68]'}`}>Table View</button>
          <button type="button" onClick={() => setViewMode('kanban')} className={`rounded-lg px-3 py-1 font-semibold ${viewMode === 'kanban' ? 'bg-[#C99A45] text-white' : 'text-[#887A68]'}`}>Kanban Board</button>
        </div>
      </div>

      {canManage && (
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs md:grid-cols-6 text-xs">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task Title *" className="md:col-span-2 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
          <select value={category} onChange={(e) => setCategory(e.target.value as WmTaskCategory)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            {TASK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value as 'High' | 'Medium' | 'Low')} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            <option value="High">High Priority</option><option value="Medium">Medium Priority</option><option value="Low">Low Priority</option>
          </select>
          <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2">
            {employees.map((e) => <option key={e.id} value={e.id}>{e.fullName}</option>)}
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#C99A45] px-3 py-2 font-semibold text-white">
            <Plus className="h-3.5 w-3.5" /> Assign Task
          </button>
          <input value={locationCode} onChange={(e) => setLocationCode(e.target.value)} placeholder="Warehouse Location" className="md:col-span-3 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5" />
          <input value={dueDateTime} onChange={(e) => setDueDateTime(e.target.value)} placeholder="Due Date & Time" className="md:col-span-3 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5" />
        </form>
      )}

      {viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
              <tr><th className="px-4 py-3">Task</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Assignee</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Due</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Details</th></tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]">
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3"><p className="font-semibold text-[#493722]">{t.title}</p><p className="text-[10px] text-[#887A68]">{t.id} · {t.priority}</p></td>
                  <td className="px-4 py-3">{t.category}</td>
                  <td className="px-4 py-3">{t.assigneeName}</td>
                  <td className="px-4 py-3 text-[#887A68]">{t.locationCode}</td>
                  <td className="px-4 py-3 text-[#887A68]">{t.dueDateTime}</td>
                  <td className="px-4 py-3">
                    <select value={t.status} onChange={(e) => onUpdateTaskStatus(t.id, e.target.value as WmTaskStatus)} className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-1 text-[11px] font-semibold">
                      {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => setSelectedTask(t)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#EFE2CC]"><ClipboardList className="h-3.5 w-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          {(['Pending', 'In Progress', 'Overdue', 'Completed'] as const).map((col) => (
            <div key={col} className="rounded-2xl border border-[#EDE3D4] bg-white p-3 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#887A68]">{col} ({tasks.filter((t) => t.status === col).length})</p>
              {tasks.filter((t) => t.status === col).map((t) => (
                <div key={t.id} onClick={() => setSelectedTask(t)} className="cursor-pointer rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-xs hover:border-[#C99A45]">
                  <p className="font-semibold text-[#493722]">{t.title}</p>
                  <p className="mt-1 text-[11px] text-[#887A68]">{t.assigneeName} · {t.category}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {selectedTask && (
        <div className="rounded-2xl border border-[#E5C98E] bg-white p-4 shadow-sm space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#493722]">{selectedTask.title} ({selectedTask.id})</h3>
            <button type="button" onClick={() => setSelectedTask(null)}><X className="h-4 w-4 text-[#887A68]" /></button>
          </div>
          <p className="text-[#887A68]">{selectedTask.description}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!comment.trim()) return;
              onAddComment(selectedTask.id, comment.trim());
              setComment('');
            }}
            className="flex gap-2"
          >
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add task update comment..." className="flex-1 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5" />
            <button type="submit" className="rounded-xl bg-[#C99A45] px-3 py-1.5 font-semibold text-white">Post</button>
          </form>
        </div>
      )}
    </div>
  );
}
