'use client';

import React, { useState } from 'react';
import { CheckCircle2, Clock, Download, Plus, Truck, XCircle } from 'lucide-react';
import type { TenantEmployee, TenantTask } from '../../types/saas';
import type {
  ErpAttendanceRecord,
  ErpLeaveRequest,
  ErpSalesOrder,
  ErpShiftConfig,
  ErpShipment,
} from '../../types/erpModules';
import { exportErpCsv } from '../../services/erpModulesService';
import { CreateShipmentModal, type CreateShipmentExtras } from './CreateShipmentModal';

export function ErpShipmentsView({
  shipments,
  orders,
  canEdit,
  onCreateShipment,
  onAdvanceShipment,
}: {
  shipments: ErpShipment[];
  orders: ErpSalesOrder[];
  canEdit: boolean;
  onCreateShipment: (
    orderNumber: string,
    provider: ErpShipment['provider'],
    method: ErpShipment['method'],
    weightKg: number,
    shippingCost: number,
    extras?: CreateShipmentExtras
  ) => void;
  onAdvanceShipment: (id: string, next: ErpShipment['status'], podSignedBy?: string) => void;
}) {
  const eligibleOrders = orders.filter((o) => o.status === 'Confirmed' || o.status === 'Picking' || o.status === 'Packing');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const nextStatus = (s: ErpShipment['status']): { label: string; next: ErpShipment['status'] } | null => {
    if (s === 'Shipment Created') return { label: 'Start Packing', next: 'Packing' };
    if (s === 'Packing') return { label: 'Ready for Dispatch', next: 'Ready for Dispatch' };
    if (s === 'Ready for Dispatch') return { label: 'Dispatch', next: 'Dispatched' };
    if (s === 'Dispatched') return { label: 'In Transit', next: 'In Transit' };
    if (s === 'In Transit') return { label: 'Out for Delivery', next: 'Out for Delivery' };
    if (s === 'Out for Delivery') return { label: 'Confirm Delivery', next: 'Delivered' };
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Total Shipments</p><p className="mt-1 text-lg font-bold text-[#493722]">{shipments.length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Packing / Ready</p><p className="mt-1 text-lg font-bold text-[#C99A45]">{shipments.filter((s) => s.status === 'Packing' || s.status === 'Ready for Dispatch').length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">In Transit</p><p className="mt-1 text-lg font-bold text-[#493722]">{shipments.filter((s) => s.status === 'Dispatched' || s.status === 'In Transit' || s.status === 'Out for Delivery').length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Delivered</p><p className="mt-1 text-lg font-bold text-[#829779]">{shipments.filter((s) => s.status === 'Delivered').length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Failed / Returned</p><p className="mt-1 text-lg font-bold text-rose-700">{shipments.filter((s) => s.status === 'Delivery Failed' || s.status === 'Returned').length}</p></div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <button type="button" onClick={() => exportErpCsv('shipments.csv', ['Shipment#', 'Tracking', 'Order#', 'Customer', 'Provider', 'Cost', 'Status'], shipments.map((s) => [s.shipmentNumber, s.trackingCode, s.orderNumber, s.customerName, s.provider, s.shippingCost, s.status]))} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3.5 py-2 text-xs font-semibold text-[#493722] hover:bg-[#FBF6ED]">
          <Download className="h-3.5 w-3.5" /> Export Shipment Report
        </button>
        {canEdit && eligibleOrders.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105"
          >
            <Truck className="h-3.5 w-3.5" /> Create Shipment
          </button>
        )}
      </div>

      <CreateShipmentModal
        open={showCreateModal}
        orders={eligibleOrders}
        onClose={() => setShowCreateModal(false)}
        onSubmit={(orderNumber, provider, method, weightKg, shippingCost, extras) =>
          onCreateShipment(orderNumber, provider, method, weightKg, shippingCost, extras)
        }
      />

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
            <tr><th className="px-4 py-3">Shipment / Tracking</th><th className="px-4 py-3">Order &amp; Customer</th><th className="px-4 py-3">Carrier &amp; Specs</th><th className="px-4 py-3 text-right">Freight</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Tracking Step</th></tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {shipments.map((s) => {
              const step = nextStatus(s.status);
              return (
                <tr key={s.id}>
                  <td className="px-4 py-3"><p className="font-mono font-bold text-[#493722]">{s.shipmentNumber}</p><p className="text-[10px] text-[#887A68]">{s.trackingCode}</p></td>
                  <td className="px-4 py-3"><p className="font-semibold">{s.orderNumber}</p><p className="text-[11px] text-[#887A68]">{s.customerName} · {s.warehouseName}</p></td>
                  <td className="px-4 py-3 text-[#887A68]">{s.provider} ({s.method}) · {s.weightKg}kg</td>
                  <td className="px-4 py-3 text-right font-semibold">₹{s.shippingCost.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[10px] font-semibold">{s.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      {canEdit && step && <button type="button" onClick={() => onAdvanceShipment(s.id, step.next, step.next === 'Delivered' ? 'Receiver POD Verified' : undefined)} className="rounded-lg bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white">{step.label}</button>}
                      {canEdit && s.status === 'Out for Delivery' && <button type="button" onClick={() => onAdvanceShipment(s.id, 'Delivery Failed')} className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white">Failed</button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ErpWorkforceView({
  employees,
  tasks,
  attendance,
  leaves,
  shifts,
  canManage,
  onCheckInOut,
  onDecideLeave,
  onCreateShift,
}: {
  employees: TenantEmployee[];
  tasks: TenantTask[];
  attendance: ErpAttendanceRecord[];
  leaves: ErpLeaveRequest[];
  shifts: ErpShiftConfig[];
  canManage: boolean;
  onCheckInOut: (empId: string) => void;
  onDecideLeave: (id: string, decision: 'Approved' | 'Rejected') => void;
  onCreateShift: (name: string, timing: string, supervisor: string, weekOffDays?: string[]) => void;
}) {
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
  const [tab, setTab] = useState<'attendance' | 'shifts' | 'weekoffs' | 'leaves'>('attendance');
  const [shiftName, setShiftName] = useState('');
  const [shiftTiming, setShiftTiming] = useState('14:00 – 22:00');
  const [supervisor, setSupervisor] = useState(employees[0]?.fullName ?? 'Meera Nair');
  const [shiftWeekOffs, setShiftWeekOffs] = useState<string[]>(['Sun']);
  const [employeeWeekOffs, setEmployeeWeekOffs] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    employees.forEach((emp, idx) => {
      initial[emp.id] = idx % 3 === 0 ? ['Sun'] : idx % 3 === 1 ? ['Sat', 'Sun'] : ['Tue'];
    });
    return initial;
  });

  const toggleDay = (list: string[], day: string) =>
    list.includes(day) ? list.filter((d) => d !== day) : [...list, day];

  const handleToggleEmployeeWeekOff = (empId: string, day: string) => {
    setEmployeeWeekOffs((prev) => ({
      ...prev,
      [empId]: toggleDay(prev[empId] ?? [], day),
    }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Total Workforce</p><p className="mt-1 text-lg font-bold text-[#493722]">{employees.length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Present Today</p><p className="mt-1 text-lg font-bold text-[#829779]">{attendance.filter((a) => a.status === 'Present' || a.status === 'Late').length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Pending Leaves</p><p className="mt-1 text-lg font-bold text-amber-700">{leaves.filter((l) => l.status === 'Pending').length}</p></div>
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-3.5"><p className="text-[11px] text-[#887A68]">Active Tasks</p><p className="mt-1 text-lg font-bold text-[#493722]">{tasks.filter((t) => t.status !== 'Completed').length} pending</p></div>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EDE3D4] bg-white p-1 text-xs w-fit">
        <button type="button" onClick={() => setTab('attendance')} className={`rounded-lg px-3 py-1 font-semibold cursor-pointer ${tab === 'attendance' ? 'bg-[#C99A45] text-white' : 'text-[#887A68]'}`}>Attendance</button>
        <button type="button" onClick={() => setTab('shifts')} className={`rounded-lg px-3 py-1 font-semibold cursor-pointer ${tab === 'shifts' ? 'bg-[#C99A45] text-white' : 'text-[#887A68]'}`}>Shifts ({shifts.length})</button>
        <button type="button" onClick={() => setTab('weekoffs')} className={`rounded-lg px-3 py-1 font-semibold cursor-pointer ${tab === 'weekoffs' ? 'bg-[#C99A45] text-white' : 'text-[#887A68]'}`}>Week-Offs</button>
        <button type="button" onClick={() => setTab('leaves')} className={`rounded-lg px-3 py-1 font-semibold cursor-pointer ${tab === 'leaves' ? 'bg-[#C99A45] text-white' : 'text-[#887A68]'}`}>Leave Requests ({leaves.length})</button>
      </div>

      {tab === 'attendance' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
              <tr><th className="px-4 py-3">Employee</th><th className="px-4 py-3">Shift</th><th className="px-4 py-3">Check-In</th><th className="px-4 py-3">Check-Out</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]">
              {attendance.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3"><p className="font-semibold text-[#493722]">{a.employeeName}</p><p className="text-[11px] text-[#887A68]">{a.roleName}</p></td>
                  <td className="px-4 py-3">{a.shiftName}</td>
                  <td className="px-4 py-3 font-mono">{a.checkIn}</td>
                  <td className="px-4 py-3 font-mono">{a.checkOut}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[10px] font-semibold">{a.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => onCheckInOut(a.employeeId)} className="inline-flex items-center gap-1 rounded-lg border border-[#EDE3D4] px-2.5 py-1 text-[11px] font-semibold text-[#493722]">
                      <Clock className="h-3 w-3 text-[#C99A45]" /> {a.checkOut === '—' ? 'Check Out' : 'Checked Out'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'shifts' && (
        <div className="space-y-3">
          {canManage && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!shiftName.trim()) return;
                onCreateShift(shiftName.trim(), shiftTiming, supervisor, shiftWeekOffs);
                setShiftName('');
                setShiftWeekOffs(['Sun']);
              }}
              className="space-y-3 rounded-2xl border border-[#EDE3D4] bg-white p-4 text-xs"
            >
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-4">
                <input value={shiftName} onChange={(e) => setShiftName(e.target.value)} placeholder="Shift Name (e.g. Afternoon)" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
                <input value={shiftTiming} onChange={(e) => setShiftTiming(e.target.value)} placeholder="Timing" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
                <input value={supervisor} onChange={(e) => setSupervisor(e.target.value)} placeholder="Supervisor" className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2" required />
                <button type="submit" className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#C99A45] px-3 py-2 font-semibold text-white hover:bg-[#B48534]"><Plus className="h-3.5 w-3.5" /> Create Shift</button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-[#6B5D4D]">Week-Off Days:</span>
                {DAYS.map((day) => {
                  const active = shiftWeekOffs.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setShiftWeekOffs((prev) => toggleDay(prev, day))}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-[#C99A45] bg-[#C99A45]/15 text-[#6B4B13]'
                          : 'border-[#EDE3D4] bg-[#FBF6ED] text-[#887A68] hover:bg-[#EFE2CC]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </form>
          )}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {shifts.map((sh) => {
              const offDays = sh.weekOffDays && sh.weekOffDays.length > 0 ? sh.weekOffDays : ['Sun'];
              return (
                <div key={sh.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-xs text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-[#493722]">{sh.name}</p>
                    <span className="rounded-full bg-[#FBF6ED] border border-[#EDE3D4] px-2 py-0.5 text-[10px] font-semibold text-[#7A5618]">
                      Off: {offDays.join(', ')}
                    </span>
                  </div>
                  <p className="text-[#C99A45] font-semibold">{sh.timing}</p>
                  <p className="text-[#887A68]">Supervisor: {sh.supervisor} · Assigned: {sh.assignedCount}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'weekoffs' && (
        <div className="space-y-3">
          {/* Daily off-coverage summary */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
            {DAYS.map((day) => {
              const offCount = employees.filter((e) => (employeeWeekOffs[e.id] ?? []).includes(day)).length;
              return (
                <div key={day} className="rounded-xl border border-[#EDE3D4] bg-white p-2.5 text-center shadow-xs">
                  <p className="text-[11px] font-bold uppercase text-[#6B5D4D]">{day}</p>
                  <p className={`mt-0.5 text-sm font-bold tabular-nums ${offCount > 0 ? 'text-[#C99A45]' : 'text-[#887A68]'}`}>
                    {offCount} off
                  </p>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Weekly Off Days (Click to toggle)</th>
                  <th className="px-4 py-3 text-right">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D4]">
                {employees.map((emp) => {
                  const days = employeeWeekOffs[emp.id] ?? [];
                  return (
                    <tr key={emp.id} className="hover:bg-[#FBF6ED]/50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#493722]">{emp.fullName}</p>
                        <p className="font-mono text-[10px] text-[#887A68]">{emp.id}</p>
                      </td>
                      <td className="px-4 py-3 text-[#6B5D4D]">{emp.roleName}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {DAYS.map((day) => {
                            const isOff = days.includes(day);
                            return (
                              <button
                                key={day}
                                type="button"
                                disabled={!canManage}
                                onClick={() => handleToggleEmployeeWeekOff(emp.id, day)}
                                className={`rounded-lg border px-2 py-1 text-[10px] font-bold transition cursor-pointer disabled:cursor-default ${
                                  isOff
                                    ? 'border-[#C99A45] bg-[#C99A45] text-white'
                                    : 'border-[#EDE3D4] bg-[#FBF6ED] text-[#887A68] hover:border-[#C99A45]'
                                }`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="rounded-full bg-[#FBF6ED] px-2.5 py-0.5 text-[10px] font-semibold text-[#7A5618]">
                          {days.length === 0 ? 'No week-off' : `${days.length}d · ${days.join(', ')}`}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'leaves' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#887A68]">
              <tr><th className="px-4 py-3">Employee</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Dates</th><th className="px-4 py-3">Reason</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Approval</th></tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]">
              {leaves.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-semibold">{l.employeeName}</td>
                  <td className="px-4 py-3">{l.leaveType}</td>
                  <td className="px-4 py-3 text-[#887A68]">{l.fromDate} → {l.toDate}</td>
                  <td className="px-4 py-3 text-[#887A68]">{l.reason}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold">{l.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    {canManage && l.status === 'Pending' && (
                      <div className="inline-flex gap-1">
                        <button type="button" onClick={() => onDecideLeave(l.id, 'Approved')} className="rounded-lg bg-[#829779] p-1 text-white"><CheckCircle2 className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => onDecideLeave(l.id, 'Rejected')} className="rounded-lg bg-rose-600 p-1 text-white"><XCircle className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
