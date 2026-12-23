'use client';

import React from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Play,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import type { TenantTask } from '../../types/saas';
import { InteractiveCard } from '../landing/SubpageMotion';

const PRIORITY_STYLES: Record<TenantTask['priority'], string> = {
  High: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  Medium: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  Low: 'bg-[#F3E9D8] text-[#6B5D4D] ring-1 ring-[#DECBB0]',
};

const STATUS_STYLES: Record<TenantTask['status'], string> = {
  Pending: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  'In Progress': 'bg-[#FAF3E6] text-[#8A611E] ring-1 ring-[#E5C98E]',
  Completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
};

export function OperatorTaskCard({
  task,
  selected,
  isMutating,
  onSelect,
  onUpdateTask,
  onReportIssue,
}: {
  task: TenantTask;
  selected: boolean;
  isMutating: boolean;
  onSelect: () => void;
  onUpdateTask: (payload: {
    taskId: string;
    status?: TenantTask['status'];
    progressPct?: number;
    notes?: string;
  }) => Promise<void>;
  onReportIssue: (task: TenantTask) => void;
}) {
  const pct = task.progressPct ?? (task.status === 'Completed' ? 100 : 0);

  return (
    <InteractiveCard
      selected={selected}
      onClick={onSelect}
      className="flex h-full flex-col justify-between p-5"
    >
      <div className="space-y-3.5">
        {/* Top Metadata Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className="rounded-md bg-[#FBF3E0] px-2 py-0.5 font-mono font-bold text-[#8A611E] ring-1 ring-[#EAD8B5]">
              {task.id}
            </span>
            <span className="rounded-md bg-[#2B1E12] px-2 py-0.5 font-mono font-bold text-[#FCE8B3]">
              WH: {task.warehouseId}
            </span>
            <span className="rounded-md bg-[#EFE2CC] px-2 py-0.5 font-bold text-[#493722]">
              {task.type}
            </span>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${PRIORITY_STYLES[task.priority]}`}
          >
            {task.priority}
          </span>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="text-base font-bold leading-snug text-[#2B1E12]">
            {task.title}
          </h3>
          <p className="mt-1 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-[#6B5D4D]">
            {task.description || 'Execute assigned floor operation according to warehouse SOP.'}
          </p>
        </div>

        {/* Assigned By & Due Date */}
        <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#EFE3CF] bg-[#FBF6ED]/80 px-3 py-2.5 text-[11px] sm:grid-cols-2">
          <div className="flex items-center gap-1.5 text-[#5D4E3D]">
            <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#C99A45]" />
            <span className="truncate">
              By: <strong className="text-[#2B1E12]">{task.assignedBy || 'Warehouse Manager'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#5D4E3D] sm:justify-end">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#C99A45]" />
            <span>
              Due: <strong className="text-[#2B1E12]">{task.dueDate}</strong>
            </span>
          </div>
        </div>

        {/* Status & Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span
              className={`rounded-full px-2.5 py-0.5 font-bold ${STATUS_STYLES[task.status]}`}
            >
              {task.status}
            </span>
            <span className="font-bold tabular-nums text-[#493722]">
              {pct}% Complete
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3E9D8]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D69E2E] to-[#5C6F54] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Issue Reports */}
        {task.issueReports && task.issueReports.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {task.issueReports.map((iss) => (
              <div
                key={iss.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-rose-50/80 px-2.5 py-1.5 text-[11px] text-rose-800 ring-1 ring-rose-100"
              >
                <span className="truncate">
                  <strong>[{iss.severity}]</strong> {iss.description}
                </span>
                {iss.imageUrl && (
                  <span className="shrink-0 font-semibold underline">Photo</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Aligned Card Footer Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F3EDE2] pt-3.5">
        {task.status === 'Completed' ? (
          <div className="flex w-full items-center justify-between gap-2 text-[11px] text-emerald-800">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Completed {task.completedAt ? `on ${task.completedAt}` : ''}
            </span>
            {task.notes && (
              <span className="max-w-[55%] truncate text-[#6B5D4D]" title={task.notes}>
                {task.notes}
              </span>
            )}
          </div>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {task.status === 'Pending' && (
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={(e) => {
                    e.stopPropagation();
                    void onUpdateTask({
                      taskId: task.id,
                      status: 'In Progress',
                      progressPct: 25,
                    });
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C99A45] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#B48534] disabled:opacity-60"
                >
                  <Play className="h-3 w-3" /> Accept &amp; Start
                </button>
              )}

              {task.status === 'In Progress' && (
                <>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={(e) => {
                      e.stopPropagation();
                      void onUpdateTask({
                        taskId: task.id,
                        status: 'In Progress',
                        progressPct: Math.min(95, pct + 25),
                      });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#DECBB0] bg-[#FAF3E6] px-3 py-1.5 text-xs font-semibold text-[#493722] transition hover:bg-[#EFE3CF] disabled:opacity-60"
                  >
                    <TrendingUp className="h-3 w-3 text-[#C99A45]" /> Update Progress
                  </button>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={(e) => {
                      e.stopPropagation();
                      void onUpdateTask({
                        taskId: task.id,
                        status: 'Completed',
                        progressPct: 100,
                      });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReportIssue(task);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <AlertTriangle className="h-3 w-3" /> Report Issue
            </button>
          </div>
        )}
      </div>
    </InteractiveCard>
  );
}
