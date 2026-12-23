'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  LogOut,
  Plus,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import type { TenantAccount, TenantWarehouse } from '../../types/saas';
import {
  buildInitialGatePasses,
  type GatePassStatus,
  type VehicleGatePass,
} from './gatePassData';
import {
  GatePassCreateModal,
  GatePassFlagModal,
  GatePassPrintModal,
  type GatePassFormState,
} from './GatePassModals';

export type { GatePassStatus, VehicleGatePass };

export function OwnerGatePassTab({
  owner,
  warehouses,
  readOnly = false,
}: {
  owner: TenantAccount;
  warehouses: TenantWarehouse[];
  readOnly?: boolean;
}) {
  const [passes, setPasses] = useState<VehicleGatePass[]>(() =>
    buildInitialGatePasses(owner, warehouses)
  );

  useEffect(() => {
    let active = true;
    const qs = `?tenantId=${encodeURIComponent(owner.id)}`;
    fetch(`/api/saas/gate-passes${qs}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; gatePasses?: VehicleGatePass[] } | null) => {
        if (!active || !data?.ok || !Array.isArray(data.gatePasses)) return;
        if (data.gatePasses.length > 0) {
          setPasses(data.gatePasses);
        } else {
          const seeded = buildInitialGatePasses(owner, warehouses);
          setPasses(seeded);
          void fetch('/api/saas/gate-passes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ seedPasses: seeded }),
          }).catch(() => {});
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [owner.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [statusFilter, setStatusFilter] = useState<'All' | GatePassStatus>('All');
  const [showCreate, setShowCreate] = useState(false);
  const [printPass, setPrintPass] = useState<VehicleGatePass | null>(null);
  const [flagTarget, setFlagTarget] = useState<VehicleGatePass | null>(null);
  const [flagReason, setFlagReason] = useState('');

  const [form, setForm] = useState<GatePassFormState>({
    warehouseId: warehouses[0]?.id ?? '',
    vehicleNumber: '',
    vehicleType: '20ft Container Truck',
    driverName: '',
    driverPhone: '+91 ',
    licenseNumber: '',
    purpose: 'Inbound Receiving',
    dockDoor: 'Dock #1',
    sealNumber: '',
    cargoSummary: '',
    securityOfficer: 'Gate-A Security',
  });

  const stats = useMemo(
    () => ({
      inside: passes.filter((p) => p.status === 'Inside Yard').length,
      verified: passes.filter((p) => p.status === 'Verified').length,
      pending: passes.filter((p) => p.status === 'Pending Inspection').length,
      exited: passes.filter((p) => p.status === 'Exited').length,
    }),
    [passes]
  );

  const filtered = useMemo(
    () =>
      statusFilter === 'All'
        ? passes
        : passes.filter((p) => p.status === statusFilter),
    [passes, statusFilter]
  );

  const updateStatus = (id: string, status: GatePassStatus, reason?: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setPasses((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status,
              exitTime: status === 'Exited' ? now : p.exitTime,
              flagReason: status === 'Flagged' ? reason : undefined,
              checks:
                status === 'Verified'
                  ? {
                      idVerified: true,
                      sealIntact: true,
                      weightLogged: true,
                      cctvCaptured: true,
                    }
                  : p.checks,
            }
          : p
      )
    );
    void fetch('/api/saas/gate-passes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        status,
        flagReason: status === 'Flagged' ? reason : undefined,
        exitTime: status === 'Exited' ? now : undefined,
      }),
    }).catch(() => {});
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vehicleNumber.trim() || !form.driverName.trim()) return;
    const wh = warehouses.find((w) => w.id === form.warehouseId) ?? warehouses[0];
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newPass: VehicleGatePass = {
      id: `${owner.id.replace('TEN-', 'GP-')}-${Math.floor(1100 + Math.random() * 899)}`,
      tenantId: owner.id,
      warehouseId: wh?.id ?? `${owner.id}-WH-01`,
      warehouseName: wh?.name ?? `${owner.businessName} Hub`,
      vehicleNumber: form.vehicleNumber.trim().toUpperCase(),
      vehicleType: form.vehicleType,
      driverName: form.driverName.trim(),
      driverPhone: form.driverPhone.trim() || '+91 98000 00000',
      licenseNumber: form.licenseNumber.trim().toUpperCase() || 'VERIFIED-DL',
      purpose: form.purpose,
      dockDoor: form.dockDoor.trim() || 'Dock #1',
      sealNumber:
        form.sealNumber.trim().toUpperCase() || `SL-${Date.now().toString().slice(-5)}`,
      cargoSummary: form.cargoSummary.trim() || 'General Freight',
      entryTime: now,
      status: 'Pending Inspection',
      securityOfficer: form.securityOfficer.trim() || 'Gate-A Security',
      checks: {
        idVerified: true,
        sealIntact: true,
        weightLogged: false,
        cctvCaptured: true,
      },
    };
    setPasses((prev) => [newPass, ...prev]);
    void fetch('/api/saas/gate-passes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gatePass: newPass }),
    }).catch(() => {});
    setShowCreate(false);
    setForm({
      ...form,
      vehicleNumber: '',
      driverName: '',
      licenseNumber: '',
      sealNumber: '',
      cargoSummary: '',
    });
  };

  const renderBadge = (status: GatePassStatus) => {
    if (status === 'Verified') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
          <ShieldCheck className="h-3 w-3" /> Verified
        </span>
      );
    }
    if (status === 'Inside Yard') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF2DF] px-2.5 py-0.5 text-[10px] font-bold text-[#8A611E] ring-1 ring-[#EAD8B5]">
          <Truck className="h-3 w-3" /> Inside Yard
        </span>
      );
    }
    if (status === 'Pending Inspection') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-amber-200">
          <Clock className="h-3 w-3" /> Pending Inspection
        </span>
      );
    }
    if (status === 'Flagged') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
          <ShieldAlert className="h-3 w-3" /> Security Hold
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-[10px] font-bold text-[#8046B8] ring-1 ring-purple-200">
        <LogOut className="h-3 w-3" /> Exited
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5">
          <p className="text-[11px] font-medium text-[#7A634A]">Inside Yard</p>
          <p className="mt-1 text-xl font-extrabold text-[#C89238] tabular-nums">
            {stats.inside}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5">
          <p className="text-[11px] font-medium text-[#7A634A]">
            Verified &amp; Cleared
          </p>
          <p className="mt-1 text-xl font-extrabold text-emerald-700 tabular-nums">
            {stats.verified}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5">
          <p className="text-[11px] font-medium text-[#7A634A]">
            Pending Inspection
          </p>
          <p className="mt-1 text-xl font-extrabold text-[#C85A32] tabular-nums">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE3CF] bg-white p-3.5">
          <p className="text-[11px] font-medium text-[#7A634A]">Exited Today</p>
          <p className="mt-1 text-xl font-extrabold text-[#8046B8] tabular-nums">
            {stats.exited}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#EFE3CF] bg-white p-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              'All',
              'Pending Inspection',
              'Inside Yard',
              'Verified',
              'Flagged',
              'Exited',
            ] as const
          ).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                statusFilter === s
                  ? 'bg-[#2B1E12] text-[#FCE8B3]'
                  : 'bg-[#FBF5E8] text-[#6E5840] hover:text-[#2B1E12]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {readOnly ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D4B8] bg-[#FBF6EC] px-3 py-1.5 text-[11px] font-semibold text-[#7A634A]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C89238]" />
            Read-Only Audit View · Managed by Owner
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105"
          >
            <Plus className="h-3.5 w-3.5" /> Issue Gate Pass
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EFE3CF] bg-white shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EFE3CF] bg-[#FBF5E8] text-[11px] uppercase tracking-wide text-[#7A634A]">
            <tr>
              <th className="px-4 py-3">Pass &amp; Vehicle</th>
              <th className="px-4 py-3">Driver &amp; License</th>
              <th className="px-4 py-3">Warehouse &amp; Dock</th>
              <th className="px-4 py-3">Security Checks</th>
              <th className="px-4 py-3">Status &amp; Times</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EDE2]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#FBF6EC]/60">
                <td className="px-4 py-3">
                  <p className="font-mono text-[11px] font-bold text-[#C85A32]">
                    {p.id}
                  </p>
                  <p className="font-bold text-[#2B1E12]">{p.vehicleNumber}</p>
                  <p className="text-[10px] text-[#7A634A]">{p.vehicleType}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#2B1E12]">{p.driverName}</p>
                  <p className="text-[10px] text-[#7A634A]">{p.driverPhone}</p>
                  <p className="font-mono text-[10px] text-[#8A7055]">
                    DL: {p.licenseNumber}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#2B1E12]">{p.warehouseName}</p>
                  <p className="text-[10px] text-[#7A634A]">
                    {p.dockDoor} · {p.purpose}
                  </p>
                  <p className="font-mono text-[10px] text-[#8A7055]">
                    Seal: {p.sealNumber}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1 text-[10px] font-semibold">
                    {[
                      { k: 'ID', ok: p.checks.idVerified },
                      { k: 'Seal', ok: p.checks.sealIntact },
                      { k: 'Weight', ok: p.checks.weightLogged },
                      { k: 'CCTV', ok: p.checks.cctvCaptured },
                    ].map((c) => (
                      <span
                        key={c.k}
                        className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 ${
                          c.ok
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {c.ok ? (
                          <CheckCircle2 className="h-2.5 w-2.5" />
                        ) : (
                          <AlertTriangle className="h-2.5 w-2.5" />
                        )}
                        {c.k}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {renderBadge(p.status)}
                  <p className="mt-1 text-[10px] text-[#7A634A] tabular-nums">
                    In: {p.entryTime}
                  </p>
                  {p.exitTime && (
                    <p className="text-[10px] text-[#8046B8] tabular-nums">
                      Out: {p.exitTime}
                    </p>
                  )}
                  {p.flagReason && (
                    <p className="mt-1 max-w-[180px] rounded bg-rose-50 px-1.5 py-0.5 text-[10px] text-rose-700">
                      {p.flagReason}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex flex-wrap justify-end gap-1">
                    {!readOnly && p.status !== 'Verified' && p.status !== 'Exited' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(p.id, 'Verified')}
                        className="cursor-pointer rounded-lg bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-emerald-700"
                      >
                        Verify
                      </button>
                    )}
                    {!readOnly && p.status !== 'Exited' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(p.id, 'Exited')}
                        className="cursor-pointer rounded-lg border border-purple-200 bg-purple-50 px-2 py-1 text-[10px] font-bold text-[#8046B8] hover:bg-purple-100"
                      >
                        Exit
                      </button>
                    )}
                    {!readOnly && p.status !== 'Flagged' && p.status !== 'Exited' && (
                      <button
                        type="button"
                        onClick={() => {
                          setFlagTarget(p);
                          setFlagReason('');
                        }}
                        className="cursor-pointer rounded-lg border border-rose-200 p-1 text-rose-700 hover:bg-rose-50"
                        title="Flag Security Hold"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPrintPass(p)}
                      className="cursor-pointer rounded-lg border border-[#E5D4B8] p-1 text-[#2B1E12] hover:bg-[#F3E6CE]"
                      title="View / Print Gate Pass"
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <GatePassCreateModal
        open={showCreate}
        warehouses={warehouses}
        form={form}
        onFormChange={setForm}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />
      <GatePassFlagModal
        target={flagTarget}
        reason={flagReason}
        onReasonChange={setFlagReason}
        onClose={() => setFlagTarget(null)}
        onConfirm={() => {
          if (!flagTarget) return;
          updateStatus(
            flagTarget.id,
            'Flagged',
            flagReason.trim() || 'Flagged for security inspection'
          );
          setFlagTarget(null);
        }}
      />
      <GatePassPrintModal
        pass={printPass}
        onClose={() => setPrintPass(null)}
      />
    </div>
  );
}
