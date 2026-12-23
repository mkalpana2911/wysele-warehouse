'use client';

import React from 'react';
import { Bell, Clock, LogIn, LogOut } from 'lucide-react';
import type {
  OperatorAttendanceRecord,
  OperatorNotification,
  OperatorShiftSchedule,
} from '../../types/operator';

export function OperatorAttendanceView({
  shifts,
  attendance,
  notifications,
  isMutating,
  onClockAction,
}: {
  shifts: OperatorShiftSchedule[];
  attendance: OperatorAttendanceRecord[];
  notifications: OperatorNotification[];
  isMutating: boolean;
  onClockAction: (action: 'clockIn' | 'clockOut') => Promise<void>;
}) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayRec = attendance.find((a) => a.date === todayStr);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B1E12]">
            Attendance &amp; Shift Schedules
          </h1>
          <p className="text-xs text-[#7A634A]">
            View assigned floor shifts, clock in/out, and inspect attendance records.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            disabled={isMutating || todayRec?.status === 'Clocked In' || todayRec?.status === 'Completed'}
            onClick={() => void onClockAction('clockIn')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <LogIn className="h-3.5 w-3.5" /> Clock In
          </button>
          <button
            type="button"
            disabled={isMutating || todayRec?.status !== 'Clocked In'}
            onClick={() => void onClockAction('clockOut')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2B1E12] px-4 py-2 font-bold text-[#FCE8B3] hover:brightness-110 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" /> Clock Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-3 text-xs">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#2B1E12]">
            <Clock className="h-4 w-4 text-[#C99A45]" /> Assigned Shifts
          </h2>
          {shifts.length === 0 ? (
            <p className="text-[#7A634A]">No shift schedule published yet.</p>
          ) : (
            shifts.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-[#EFE3CF] bg-[#FBF6ED] p-3.5"
              >
                <div className="flex justify-between font-bold text-[#2B1E12]">
                  <span>{s.shiftName}</span>
                  <span>
                    {s.startTime} – {s.endTime}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#6B5D4D]">
                  Date: {s.date} · Zone: {s.zone} · Supervisor: {s.supervisorName}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-3 text-xs">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#2B1E12]">
            <Bell className="h-4 w-4 text-[#C99A45]" /> Shift &amp; Floor Notifications
          </h2>
          {notifications.length === 0 ? (
            <p className="text-[#7A634A]">No notifications.</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-[#EFE3CF] bg-[#FBF6ED] p-3"
              >
                <div className="flex justify-between">
                  <span className="font-bold text-[#493722]">{n.title}</span>
                  <span className="text-[10px] text-[#8A7055]">{n.createdAt}</span>
                </div>
                <p className="mt-1 text-[11px] text-[#6B5D4D]">{n.message}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#7A634A]">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Shift</th>
              <th className="px-4 py-3">Clock In</th>
              <th className="px-4 py-3">Clock Out</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EDE2]">
            {attendance.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-mono font-semibold text-[#493722]">{a.date}</td>
                <td className="px-4 py-3">{a.shiftName}</td>
                <td className="px-4 py-3 font-mono">{a.clockInTime ?? '—'}</td>
                <td className="px-4 py-3 font-mono">{a.clockOutTime ?? '—'}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      a.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : a.status === 'Clocked In'
                          ? 'bg-[#FAF3E6] text-[#8A611E]'
                          : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
