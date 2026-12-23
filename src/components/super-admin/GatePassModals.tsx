'use client';

import React from 'react';
import { Printer, Truck } from 'lucide-react';
import type { TenantWarehouse } from '../../types/saas';
import { ModalOverlay } from '../common/ModalOverlay';
import type { VehicleGatePass } from './gatePassData';

export interface GatePassFormState {
  warehouseId: string;
  vehicleNumber: string;
  vehicleType: string;
  driverName: string;
  driverPhone: string;
  licenseNumber: string;
  purpose: VehicleGatePass['purpose'];
  dockDoor: string;
  sealNumber: string;
  cargoSummary: string;
  securityOfficer: string;
}

export function GatePassCreateModal({
  open,
  warehouses,
  form,
  onFormChange,
  onClose,
  onSubmit,
}: {
  open: boolean;
  warehouses: TenantWarehouse[];
  form: GatePassFormState;
  onFormChange: (next: GatePassFormState) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      title={
        <>
          <Truck className="h-4 w-4 text-[#C89238]" /> Issue Vehicle Gate Pass
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-3 text-xs">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <select
            value={form.warehouseId}
            onChange={(e) => onFormChange({ ...form, warehouseId: e.target.value })}
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          >
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.code})
              </option>
            ))}
          </select>
          <select
            value={form.purpose}
            onChange={(e) =>
              onFormChange({
                ...form,
                purpose: e.target.value as VehicleGatePass['purpose'],
              })
            }
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          >
            <option value="Inbound Receiving">Inbound Receiving</option>
            <option value="Outbound Dispatch">Outbound Dispatch</option>
            <option value="Empty Return">Empty Return</option>
            <option value="Service / Vendor">Service / Vendor</option>
          </select>
          <input
            value={form.vehicleNumber}
            onChange={(e) =>
              onFormChange({ ...form, vehicleNumber: e.target.value })
            }
            placeholder="Vehicle Number (e.g. TS-09-UB-4821) *"
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-mono uppercase"
            required
          />
          <input
            value={form.vehicleType}
            onChange={(e) =>
              onFormChange({ ...form, vehicleType: e.target.value })
            }
            placeholder="Vehicle Type"
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          />
          <input
            value={form.driverName}
            onChange={(e) => onFormChange({ ...form, driverName: e.target.value })}
            placeholder="Driver Full Name *"
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
            required
          />
          <input
            value={form.driverPhone}
            onChange={(e) =>
              onFormChange({ ...form, driverPhone: e.target.value })
            }
            placeholder="Driver Phone"
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          />
          <input
            value={form.licenseNumber}
            onChange={(e) =>
              onFormChange({ ...form, licenseNumber: e.target.value })
            }
            placeholder="Driving License ID"
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-mono uppercase"
          />
          <input
            value={form.sealNumber}
            onChange={(e) => onFormChange({ ...form, sealNumber: e.target.value })}
            placeholder="Cargo Seal Number"
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-mono uppercase"
          />
          <input
            value={form.dockDoor}
            onChange={(e) => onFormChange({ ...form, dockDoor: e.target.value })}
            placeholder="Assigned Dock Door"
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          />
          <input
            value={form.cargoSummary}
            onChange={(e) =>
              onFormChange({ ...form, cargoSummary: e.target.value })
            }
            placeholder="Cargo Description"
            className="rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#DECBB0] px-4 py-2 font-semibold text-[#7A634A]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-[#C89238] px-4 py-2 font-bold text-white"
          >
            Issue Pass
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}

export function GatePassFlagModal({
  target,
  reason,
  onReasonChange,
  onClose,
  onConfirm,
}: {
  target: VehicleGatePass | null;
  reason: string;
  onReasonChange: (v: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <ModalOverlay
      open={Boolean(target)}
      onClose={onClose}
      maxWidthClass="max-w-sm"
      title={target ? `Security Hold · ${target.vehicleNumber}` : undefined}
    >
      {target && (
        <div className="space-y-3 text-xs">
          <p className="text-[#7A634A]">
            Enter reason for flagging gate pass <strong>{target.id}</strong>:
          </p>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="e.g. Broken seal, missing e-way bill, license mismatch..."
            className="w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] p-2.5"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#DECBB0] px-3 py-1.5 font-semibold text-[#7A634A]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 font-bold text-white"
            >
              Apply Security Hold
            </button>
          </div>
        </div>
      )}
    </ModalOverlay>
  );
}

export function GatePassPrintModal({
  pass,
  onClose,
}: {
  pass: VehicleGatePass | null;
  onClose: () => void;
}) {
  return (
    <ModalOverlay
      open={Boolean(pass)}
      onClose={onClose}
      maxWidthClass="max-w-md"
      subtitle="WareFlow Security Gate Pass"
      title={pass ? <span className="font-mono text-base font-extrabold">{pass.id}</span> : undefined}
    >
      {pass && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#FBF6EC] p-3">
            <div>
              <span className="text-[#7A634A]">Vehicle</span>
              <p className="font-bold text-[#2B1E12]">{pass.vehicleNumber}</p>
            </div>
            <div>
              <span className="text-[#7A634A]">Driver</span>
              <p className="font-bold text-[#2B1E12]">{pass.driverName}</p>
            </div>
            <div>
              <span className="text-[#7A634A]">Warehouse</span>
              <p className="font-semibold text-[#2B1E12]">{pass.warehouseName}</p>
            </div>
            <div>
              <span className="text-[#7A634A]">Dock / Purpose</span>
              <p className="font-semibold text-[#2B1E12]">
                {pass.dockDoor} · {pass.purpose}
              </p>
            </div>
            <div>
              <span className="text-[#7A634A]">Seal No.</span>
              <p className="font-mono font-semibold text-[#2B1E12]">
                {pass.sealNumber}
              </p>
            </div>
            <div>
              <span className="text-[#7A634A]">Security Officer</span>
              <p className="font-semibold text-[#2B1E12]">
                {pass.securityOfficer}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#DECBB0] px-3 py-1.5 font-semibold text-[#7A634A]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2B1E12] px-4 py-1.5 font-semibold text-[#FCE8B3]"
            >
              <Printer className="h-3.5 w-3.5" /> Print Pass
            </button>
          </div>
        </div>
      )}
    </ModalOverlay>
  );
}
