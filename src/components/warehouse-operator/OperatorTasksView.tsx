'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ImagePlus,
  Layers,
  X,
} from 'lucide-react';
import type { TenantTask } from '../../types/saas';
import { InteractiveCard } from '../landing/SubpageMotion';
import { OperatorTaskCard } from './OperatorTaskCard';

export function OperatorTasksView({
  tasks,
  isMutating,
  onUpdateTask,
  onReportIssue,
}: {
  tasks: TenantTask[];
  isMutating: boolean;
  onUpdateTask: (payload: {
    taskId: string;
    status?: TenantTask['status'];
    progressPct?: number;
    notes?: string;
  }) => Promise<void>;
  onReportIssue: (payload: {
    taskId: string;
    description: string;
    severity: 'Low' | 'Medium' | 'High';
    imageUrl?: string;
  }) => Promise<void>;
}) {
  const [tab, setTab] = useState<'active' | 'history'>('active');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TenantTask['status']>('ALL');
  const [selectedSummary, setSelectedSummary] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const [issueTask, setIssueTask] = useState<TenantTask | null>(null);
  const [issueDesc, setIssueDesc] = useState('');
  const [issueSeverity, setIssueSeverity] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [issueImage, setIssueImage] = useState<string | undefined>(undefined);

  const pendingCount = tasks.filter((t) => t.status === 'Pending').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;

  const filtered = tasks.filter((t) => {
    if (tab === 'active' && t.status === 'Completed') return false;
    if (tab === 'history' && t.status !== 'Completed') return false;
    if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    return true;
  });

  const handleSummaryClick = (status: TenantTask['status']) => {
    setSelectedSummary(status);
    if (status === 'Completed') {
      setTab('history');
      setStatusFilter('ALL');
    } else {
      setTab('active');
      setStatusFilter((prev) => (prev === status ? 'ALL' : status));
    }
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setIssueImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTask || !issueDesc.trim()) return;
    await onReportIssue({
      taskId: issueTask.id,
      description: issueDesc.trim(),
      severity: issueSeverity,
      imageUrl: issueImage,
    });
    setIssueTask(null);
    setIssueDesc('');
    setIssueImage(undefined);
  };

  const summaryCards: Array<{
    label: string;
    status: TenantTask['status'];
    count: number;
    accent: string;
    bg: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { label: 'Pending Tasks', status: 'Pending', count: pendingCount, accent: 'text-amber-700', bg: 'bg-amber-50', icon: Clock },
    { label: 'In Progress', status: 'In Progress', count: inProgressCount, accent: 'text-[#C99A45]', bg: 'bg-[#FBF3E0]', icon: Layers },
    { label: 'Completed Tasks', status: 'Completed', count: completedCount, accent: 'text-emerald-700', bg: 'bg-emerald-50', icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B1E12]">
            Operator Task Management
          </h1>
          <p className="text-xs text-[#7A634A]">
            Tasks assigned by Warehouse Manager with live progress updates and issue reporting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-[#EDE3D4] bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setTab('active');
                setStatusFilter('ALL');
              }}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition ${
                tab === 'active' ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'
              }`}
            >
              Assigned Queue ({pendingCount + inProgressCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('history');
                setStatusFilter('ALL');
              }}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition ${
                tab === 'history' ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'
              }`}
            >
              Task History ({completedCount})
            </button>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by task category"
            className="rounded-xl border border-[#EDE3D4] bg-white px-3 py-2 text-xs font-semibold text-[#493722] outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="Receiving">Receiving</option>
            <option value="Putaway">Putaway</option>
            <option value="Picking">Picking</option>
            <option value="Packing">Packing</option>
            <option value="Cycle Count">Cycle Count</option>
            <option value="Transfer">Transfer</option>
            <option value="Dispatch">Dispatch</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | TenantTask['status'])
            }
            aria-label="Filter by task status"
            className="rounded-xl border border-[#EDE3D4] bg-white px-3 py-2 text-xs font-semibold text-[#493722] outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <InteractiveCard
              key={card.label}
              selected={selectedSummary === card.status}
              onClick={() => handleSummaryClick(card.status)}
              className="p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#7A634A]">
                  {card.label}
                </span>
                <span className={`rounded-lg p-1.5 ${card.bg}`}>
                  <Icon className={`h-4 w-4 ${card.accent}`} />
                </span>
              </div>
              <p className={`mt-2 text-2xl font-extrabold tabular-nums ${card.accent}`}>
                {card.count}
              </p>
            </InteractiveCard>
          );
        })}
      </div>

      {/* 2-Column Desktop / 1-Column Mobile Card Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-10 text-center text-xs text-[#7A634A]">
          <ClipboardList className="mx-auto mb-2 h-8 w-8 text-[#C99A45]/60" />
          No tasks found matching the selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((t) => (
            <OperatorTaskCard
              key={t.id}
              task={t}
              selected={selectedTaskId === t.id}
              isMutating={isMutating}
              onSelect={() => setSelectedTaskId(t.id)}
              onUpdateTask={onUpdateTask}
              onReportIssue={setIssueTask}
            />
          ))}
        </div>
      )}

      {issueTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleIssueSubmit}
            className="wf-scroll max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E5D4B8] bg-white p-5 text-xs shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#EFE3CF] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#2B1E12]">
                  Report Floor Issue — {issueTask.id}
                </h3>
                <p className="text-[11px] text-[#7A634A]">{issueTask.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setIssueTask(null)}
                className="cursor-pointer rounded-lg p-1 text-[#7A634A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block font-semibold text-[#4A321F]">Severity</label>
              <select
                value={issueSeverity}
                onChange={(e) => setIssueSeverity(e.target.value as 'Low' | 'Medium' | 'High')}
                className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#4A321F]">
                Issue Description *
              </label>
              <textarea
                required
                rows={3}
                value={issueDesc}
                onChange={(e) => setIssueDesc(e.target.value)}
                placeholder="Describe damaged packaging, blocked aisle, or scanner mismatch..."
                className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#4A321F]">
                Supporting Image (Optional)
              </label>
              <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#C99A45] bg-[#FAF3E6] px-3 py-2.5 text-[#493722]">
                <ImagePlus className="h-4 w-4 text-[#C99A45]" />
                <span>{issueImage ? 'Image attached (click to replace)' : 'Attach photo evidence'}</span>
                <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIssueTask(null)}
                className="cursor-pointer rounded-xl border border-[#DECBB0] px-4 py-2 font-semibold text-[#7A634A]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isMutating}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                Submit Issue
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
