'use client';

import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ClipboardCheck,
  ScanLine,
} from 'lucide-react';
import type {
  OperatorStockCount,
  OperatorStockTransfer,
} from '../../types/operator';

export function OperatorCountingView({
  counts,
  isMutating,
  onSubmitCount,
}: {
  counts: OperatorStockCount[];
  isMutating: boolean;
  onSubmitCount: (payload: {
    countId: string;
    countedQty: number;
    notes?: string;
  }) => Promise<void>;
}) {
  const [scan, setScan] = useState('');
  const [qtyInputs, setQtyInputs] = useState<Record<string, number>>({});
  const [notesInputs, setNotesInputs] = useState<Record<string, string>>({});

  const filtered = counts.filter((c) => {
    const q = scan.trim().toLowerCase();
    if (!q) return true;
    return (
      c.sku.toLowerCase().includes(q) ||
      c.barcode.toLowerCase().includes(q) ||
      c.productName.toLowerCase().includes(q) ||
      c.countNumber.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B1E12]">
            Physical Stock Counting
          </h1>
          <p className="text-xs text-[#7A634A]">
            Count physical units, check variance against system stock, and submit discrepancies for Warehouse Manager approval.
          </p>
        </div>
        <div className="relative w-64">
          <ScanLine className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C99A45]" />
          <input
            value={scan}
            onChange={(e) => setScan(e.target.value)}
            placeholder="Scan barcode, SKU or Count#..."
            className="w-full rounded-xl border border-[#EDE3D4] bg-white py-2 pl-8 pr-3 text-xs outline-none focus:border-[#C99A45]"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#EDE3D4] bg-white p-10 text-center text-xs text-[#7A634A]">
            <ClipboardCheck className="mx-auto mb-2 h-8 w-8 text-[#C99A45]/60" />
            No stock count assignments found.
          </div>
        ) : (
          filtered.map((c) => {
            const val = qtyInputs[c.id] ?? c.countedQty ?? c.systemQty;
            const liveVariance = val - c.systemQty;
            const locked =
              c.status === 'Submitted for Approval' ||
              c.status === 'Approved' ||
              c.status === 'Rejected';
            return (
              <div
                key={c.id}
                className="rounded-2xl border border-[#EDE3D4] bg-white p-4 text-xs shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#8A611E]">
                        {c.countNumber}
                      </span>
                      <span className="rounded-full bg-[#FAF3E6] px-2.5 py-0.5 text-[10px] font-bold text-[#493722] ring-1 ring-[#E5C98E]">
                        {c.status}
                      </span>
                      <span className="text-[11px] text-[#7A634A]">Bin: {c.binCode}</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#2B1E12]">
                      {c.productName} ({c.sku})
                    </p>
                    <p className="text-[11px] text-[#6B5D4D]">
                      Barcode: <span className="font-mono">{c.barcode}</span> · System Stock:{' '}
                      <strong>{c.systemQty}</strong> · Due: {c.dueDate}
                    </p>
                  </div>

                  {locked ? (
                    <div className="text-right">
                      <p className="font-bold text-[#2B1E12]">
                        Counted: {c.countedQty ?? c.systemQty}
                      </p>
                      <p
                        className={`text-[11px] font-bold ${
                          c.discrepancy === 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        Variance: {c.discrepancy >= 0 ? `+${c.discrepancy}` : c.discrepancy}
                      </p>
                      {c.reviewedBy && (
                        <p className="text-[10px] text-[#7A634A]">
                          Reviewed by {c.reviewedBy}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-end gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                          Physical Qty
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={val}
                          onChange={(e) =>
                            setQtyInputs((prev) => ({
                              ...prev,
                              [c.id]: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-24 rounded-lg border border-[#DECBB0] bg-[#FBF6EC] px-2.5 py-1.5 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                          Variance
                        </label>
                        <span
                          className={`mt-1 inline-block rounded-lg px-2.5 py-1.5 font-bold ${
                            liveVariance === 0
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {liveVariance >= 0 ? `+${liveVariance}` : liveVariance}
                        </span>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                          Note
                        </label>
                        <input
                          value={notesInputs[c.id] ?? ''}
                          onChange={(e) =>
                            setNotesInputs((prev) => ({
                              ...prev,
                              [c.id]: e.target.value,
                            }))
                          }
                          placeholder="Reason for variance"
                          className="mt-1 w-44 rounded-lg border border-[#DECBB0] bg-[#FBF6EC] px-2.5 py-1.5"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          void onSubmitCount({
                            countId: c.id,
                            countedQty: val,
                            notes: notesInputs[c.id] || undefined,
                          })
                        }
                        className="cursor-pointer rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 font-bold text-white shadow-xs hover:brightness-105 disabled:opacity-60"
                      >
                        Submit for Approval
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function OperatorTransfersView({
  transfers,
  isMutating,
  onConfirmTransfer,
}: {
  transfers: OperatorStockTransfer[];
  isMutating: boolean;
  onConfirmTransfer: (payload: {
    transferId: string;
    confirmedQty: number;
    notes?: string;
  }) => Promise<void>;
}) {
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-[#2B1E12]">Stock Transfers</h1>
        <p className="text-xs text-[#7A634A]">
          Execute assigned internal &amp; bay stock transfers, confirm moved quantities, and report discrepancies.
        </p>
      </div>

      {transfers.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-10 text-center text-xs text-[#7A634A]">
          <ArrowLeftRight className="mx-auto mb-2 h-8 w-8 text-[#C99A45]/60" />
          No stock transfer requests assigned.
        </div>
      ) : (
        <div className="space-y-3">
          {transfers.map((tr) => {
            const val = qtyMap[tr.id] ?? tr.confirmedQty ?? tr.requestedQty;
            const done =
              tr.status === 'Completed' || tr.status === 'Discrepancy Reported';
            return (
              <div
                key={tr.id}
                className="rounded-2xl border border-[#EDE3D4] bg-white p-4 text-xs shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#8A611E]">
                        {tr.transferNumber}
                      </span>
                      <span className="rounded-full bg-[#FAF3E6] px-2.5 py-0.5 text-[10px] font-bold text-[#493722]">
                        {tr.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#2B1E12]">
                      {tr.productName} ({tr.sku})
                    </p>
                    <p className="text-[11px] text-[#6B5D4D]">
                      Route: <strong>{tr.sourceLocation}</strong> →{' '}
                      <strong>{tr.destinationLocation}</strong> · Requested Qty:{' '}
                      <strong>{tr.requestedQty}</strong>
                    </p>
                  </div>

                  {done ? (
                    <div className="text-right">
                      <p className="font-bold text-[#2B1E12]">
                        Confirmed: {tr.confirmedQty}/{tr.requestedQty}
                      </p>
                      {tr.discrepancyQty !== 0 && (
                        <p className="font-semibold text-rose-700">
                          Discrepancy: {tr.discrepancyQty}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-end gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                          Confirmed Qty
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={val}
                          onChange={(e) =>
                            setQtyMap((prev) => ({
                              ...prev,
                              [tr.id]: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-24 rounded-lg border border-[#DECBB0] bg-[#FBF6EC] px-2.5 py-1.5 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#6B5D4D]">
                          Transfer Note
                        </label>
                        <input
                          value={noteMap[tr.id] ?? ''}
                          onChange={(e) =>
                            setNoteMap((prev) => ({
                              ...prev,
                              [tr.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional discrepancy note"
                          className="mt-1 w-44 rounded-lg border border-[#DECBB0] bg-[#FBF6EC] px-2.5 py-1.5"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          void onConfirmTransfer({
                            transferId: tr.id,
                            confirmedQty: val,
                            notes: noteMap[tr.id] || undefined,
                          })
                        }
                        className="cursor-pointer rounded-xl bg-[#C99A45] px-4 py-2 font-bold text-white hover:bg-[#B48534] disabled:opacity-60"
                      >
                        Confirm Transfer
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
