'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  ScanLine,
  Truck,
} from 'lucide-react';
import type {
  OperatorBinLocation,
  OperatorInboundDelivery,
  OperatorInboundLine,
} from '../../types/operator';

export function OperatorReceivingView({
  deliveries,
  bins,
  isMutating,
  onConfirmPutaway,
}: {
  deliveries: OperatorInboundDelivery[];
  bins: OperatorBinLocation[];
  isMutating: boolean;
  onConfirmPutaway: (payload: {
    deliveryId: string;
    lineId: string;
    receivedQty: number;
    damagedQty: number;
    targetRack: string;
    targetBin: string;
    notes?: string;
  }) => Promise<void>;
}) {
  const [scanInput, setScanInput] = useState('');
  const [lineEdits, setLineEdits] = useState<
    Record<
      string,
      {
        receivedQty: number;
        damagedQty: number;
        targetRack: string;
        targetBin: string;
        notes: string;
      }
    >
  >({});

  const getLineState = (line: OperatorInboundLine) =>
    lineEdits[line.id] ?? {
      receivedQty: line.receivedQty,
      damagedQty: line.damagedQty,
      targetRack: line.targetRack,
      targetBin: line.targetBin,
      notes: line.notes ?? '',
    };

  const setLineField = (
    line: OperatorInboundLine,
    patch: Partial<{
      receivedQty: number;
      damagedQty: number;
      targetRack: string;
      targetBin: string;
      notes: string;
    }>
  ) => {
    const current = getLineState(line);
    setLineEdits((prev) => ({ ...prev, [line.id]: { ...current, ...patch } }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B1E12]">
            Receiving &amp; Putaway
          </h1>
          <p className="text-xs text-[#7A634A]">
            Verify incoming PO deliveries, scan barcodes, log damaged/missing/excess units, and confirm rack/bin putaway.
          </p>
        </div>

        <div className="relative w-full max-w-xs">
          <ScanLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C99A45]" />
          <input
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value)}
            placeholder="Scan barcode, SKU or PO#..."
            className="w-full rounded-xl border border-[#EDE3D4] bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#C99A45]"
          />
        </div>
      </div>

      {deliveries.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-10 text-center text-xs text-[#7A634A]">
          <Truck className="mx-auto mb-2 h-8 w-8 text-[#C99A45]/60" />
          No incoming PO deliveries assigned to this warehouse.
        </div>
      ) : (
        deliveries.map((del) => (
          <div
            key={del.id}
            className="rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3EDE2] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#8A611E]">
                    {del.poNumber}
                  </span>
                  <span className="rounded-full bg-[#FAF3E6] px-2.5 py-0.5 text-[10px] font-bold text-[#493722] ring-1 ring-[#E5C98E]">
                    {del.status}
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold text-[#2B1E12]">
                  {del.supplierName}
                </p>
                <p className="text-[11px] text-[#7A634A]">
                  Expected Date: {del.expectedDate} · Delivery ID: {del.id}
                </p>
              </div>
              <p className="text-[11px] font-semibold text-[#8A7055]">
                PO Approval: Purchase Staff / Owner Only (Read-Only)
              </p>
            </div>

            <div className="space-y-3">
              {del.lines
                .filter((line) => {
                  const q = scanInput.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    line.barcode.toLowerCase().includes(q) ||
                    line.sku.toLowerCase().includes(q) ||
                    line.productName.toLowerCase().includes(q) ||
                    del.poNumber.toLowerCase().includes(q)
                  );
                })
                .map((line) => {
                  const st = getLineState(line);
                  const shortage = Math.max(0, line.expectedQty - st.receivedQty);
                  const excess = Math.max(0, st.receivedQty - line.expectedQty);
                  return (
                    <div
                      key={line.id}
                      className="rounded-xl border border-[#EFE3CF] bg-[#FBF6ED]/60 p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#2B1E12]">
                            {line.productName}{' '}
                            <span className="font-mono text-[11px] text-[#8A611E]">
                              ({line.sku})
                            </span>
                          </p>
                          <p className="text-[11px] text-[#6B5D4D]">
                            Barcode: <span className="font-mono font-semibold">{line.barcode}</span> · Expected Qty:{' '}
                            <strong>{line.expectedQty}</strong>
                          </p>
                        </div>

                        {line.putawayConfirmed ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Putaway Confirmed ({line.targetRack} / {line.targetBin})
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Awaiting Verification &amp; Putaway
                          </span>
                        )}
                      </div>

                      {!line.putawayConfirmed && (
                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                          <div>
                            <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                              Received Qty
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={st.receivedQty}
                              onChange={(e) =>
                                setLineField(line, {
                                  receivedQty: Number(e.target.value),
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-[#DECBB0] bg-white px-2.5 py-1.5"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                              Damaged Qty
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={st.damagedQty}
                              onChange={(e) =>
                                setLineField(line, {
                                  damagedQty: Number(e.target.value),
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-[#DECBB0] bg-white px-2.5 py-1.5"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                              Target Rack
                            </label>
                            <input
                              value={st.targetRack}
                              onChange={(e) =>
                                setLineField(line, { targetRack: e.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-[#DECBB0] bg-white px-2.5 py-1.5"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                              Target Bin
                            </label>
                            <select
                              value={st.targetBin}
                              onChange={(e) =>
                                setLineField(line, { targetBin: e.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-[#DECBB0] bg-white px-2.5 py-1.5"
                            >
                              {bins.map((b) => (
                                <option key={b.id} value={b.binCode}>
                                  {b.binCode} ({b.rackCode})
                                </option>
                              ))}
                              {!bins.some((b) => b.binCode === st.targetBin) && (
                                <option value={st.targetBin}>{st.targetBin}</option>
                              )}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                              Variance / Notes
                            </label>
                            <input
                              value={st.notes}
                              onChange={(e) =>
                                setLineField(line, { notes: e.target.value })
                              }
                              placeholder={
                                shortage > 0
                                  ? `Missing: ${shortage}`
                                  : excess > 0
                                    ? `Excess: ${excess}`
                                    : 'Optional note'
                              }
                              className="mt-1 w-full rounded-lg border border-[#DECBB0] bg-white px-2.5 py-1.5"
                            />
                          </div>
                          <div className="flex items-end">
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() =>
                                void onConfirmPutaway({
                                  deliveryId: del.id,
                                  lineId: line.id,
                                  receivedQty: st.receivedQty,
                                  damagedQty: st.damagedQty,
                                  targetRack: st.targetRack,
                                  targetBin: st.targetBin,
                                  notes: st.notes || undefined,
                                })
                              }
                              className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-3 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105 disabled:opacity-60"
                            >
                              Confirm Putaway
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
