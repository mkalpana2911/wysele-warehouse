'use client';

import React, { useState } from 'react';
import {
  Barcode,
  Calendar,
  CheckCircle2,
  MapPin,
  Package,
  PackageCheck,
  ScanLine,
  Truck,
} from 'lucide-react';
import type {
  OperatorOrderLine,
  OperatorOutboundOrder,
} from '../../types/operator';

const PRIORITY_BADGE: Record<string, string> = {
  High: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  Medium: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  Low: 'bg-[#F3E9D8] text-[#6B5D4D] ring-1 ring-[#DECBB0]',
};

export function OperatorPickingPackingView({
  orders,
  isMutating,
  onPickLine,
  onCompletePacking,
}: {
  orders: OperatorOutboundOrder[];
  isMutating: boolean;
  onPickLine: (payload: {
    orderId: string;
    lineId: string;
    pickedQty: number;
    unavailableQty: number;
    damagedQty: number;
    issueNote?: string;
  }) => Promise<void>;
  onCompletePacking: (payload: {
    orderId: string;
    packageCount: number;
    markReady: boolean;
  }) => Promise<void>;
}) {
  const [scanFilter, setScanFilter] = useState('');
  const [lineInputs, setLineInputs] = useState<
    Record<
      string,
      {
        pickedQty: number;
        unavailableQty: number;
        damagedQty: number;
        issueNote: string;
      }
    >
  >({});
  const [pkgCounts, setPkgCounts] = useState<Record<string, number>>({});

  const getLineInput = (line: OperatorOrderLine) =>
    lineInputs[line.id] ?? {
      pickedQty: line.pickedQty || line.requiredQty,
      unavailableQty: line.unavailableQty,
      damagedQty: line.damagedQty,
      issueNote: line.issueNote ?? '',
    };

  const setLineField = (
    line: OperatorOrderLine,
    patch: Partial<{
      pickedQty: number;
      unavailableQty: number;
      damagedQty: number;
      issueNote: string;
    }>
  ) => {
    setLineInputs((prev) => ({
      ...prev,
      [line.id]: { ...getLineInput(line), ...patch },
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#2B1E12]">
            Picking &amp; Packing
          </h1>
          <p className="mt-0.5 text-xs text-[#7A634A]">
            Generate pick lists by rack &amp; bin, scan barcodes, record picked/damaged units, pack cartons, and stage for dispatch.
          </p>
        </div>
        <div className="relative w-full max-w-xs">
          <ScanLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C99A45]" />
          <input
            value={scanFilter}
            onChange={(e) => setScanFilter(e.target.value)}
            placeholder="Scan barcode, SKU or Order#..."
            className="w-full rounded-xl border border-[#DECBB0] bg-white py-2 pl-9 pr-3 text-xs text-[#2B1E12] shadow-2xs outline-none transition focus:border-[#C99A45] focus:ring-2 focus:ring-[#C99A45]/20"
          />
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-12 text-center text-xs text-[#7A634A] shadow-xs">
          <PackageCheck className="mx-auto mb-2.5 h-9 w-9 text-[#C99A45]/60" />
          No customer orders assigned for picking.
        </div>
      ) : (
        <div className="space-y-3.5">
          {orders.map((ord) => {
            const pkgCount = pkgCounts[ord.id] ?? ord.packageCount ?? 1;
            const isReady = ord.status === 'Ready for Dispatch';
            const verifiedCount = ord.lines.filter((l) => l.packedConfirmed).length;
            const visibleLines = ord.lines.filter((line) => {
              const q = scanFilter.trim().toLowerCase();
              if (!q) return true;
              return (
                line.barcode.toLowerCase().includes(q) ||
                line.sku.toLowerCase().includes(q) ||
                line.productName.toLowerCase().includes(q) ||
                ord.orderNumber.toLowerCase().includes(q)
              );
            });

            return (
              <section
                key={ord.id}
                className="w-full rounded-2xl border border-[#E6D8C3] bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C99A45]/80 hover:shadow-md"
              >
                {/* Horizontal Order Card Header */}
                <div className="flex flex-col gap-2.5 border-b border-[#F3EDE2] pb-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#FBF3E0] px-2.5 py-0.5 font-mono text-xs font-bold text-[#8A611E] ring-1 ring-[#EAD8B5]">
                        {ord.orderNumber}
                      </span>
                      <span className="rounded-full bg-[#FAF3E6] px-2.5 py-0.5 text-[11px] font-bold text-[#493722] ring-1 ring-[#E5C98E]">
                        {ord.status}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          PRIORITY_BADGE[ord.priority] ?? PRIORITY_BADGE.Medium
                        }`}
                      >
                        {ord.priority} Priority
                      </span>
                      <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-[10px] font-semibold text-[#6B5D4D]">
                        {verifiedCount}/{ord.lines.length} Verified
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <h2 className="text-base font-bold text-[#2B1E12]">
                        {ord.customerName}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#7A634A]">
                        <Calendar className="h-3.5 w-3.5 text-[#C99A45]" />
                        Due: <strong className="text-[#493722]">{ord.dueDate}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Right-Aligned Order-Level Actions */}
                  {!isReady ? (
                    <div className="flex flex-wrap items-center gap-2.5 text-xs lg:justify-end">
                      <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-[11px] font-semibold text-[#6B5D4D]">
                        <Package className="h-3.5 w-3.5 text-[#C99A45]" />
                        <span>Cartons:</span>
                        <input
                          type="number"
                          min={1}
                          value={pkgCount}
                          onChange={(e) =>
                            setPkgCounts((prev) => ({
                              ...prev,
                              [ord.id]: Number(e.target.value),
                            }))
                          }
                          className="w-14 rounded-lg border border-[#DECBB0] bg-white px-2 py-1 text-center text-xs font-bold text-[#2B1E12] outline-none focus:border-[#C99A45]"
                        />
                      </label>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          void onCompletePacking({
                            orderId: ord.id,
                            packageCount: pkgCount,
                            markReady: false,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DECBB0] bg-[#FAF3E6] px-3.5 py-2 font-semibold text-[#493722] transition hover:border-[#C99A45] hover:bg-[#EFE3CF] disabled:opacity-60"
                      >
                        <PackageCheck className="h-3.5 w-3.5 text-[#C99A45]" />
                        <span>Complete Packing</span>
                      </button>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          void onCompletePacking({
                            orderId: ord.id,
                            packageCount: pkgCount,
                            markReady: true,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        <span>Mark Ready for Dispatch</span>
                      </button>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 lg:self-center">
                      <CheckCircle2 className="h-4 w-4" />
                      Ready for Dispatch ({ord.packageCount ?? 1} Carton)
                    </span>
                  )}
                </div>

                {/* Compact Vertical Product Sections */}
                <div className="mt-3 space-y-2">
                  {visibleLines.map((line) => {
                    const val = getLineInput(line);
                    return (
                      <div
                        key={line.id}
                        className="rounded-xl border border-[#EFE3CF] bg-[#FBF6ED]/75 p-3 text-xs transition-all duration-150 hover:border-[#C99A45]/60 hover:bg-[#FAF3E6]/70"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-bold text-[#2B1E12]">
                                {line.productName}
                              </p>
                              <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#8A611E] ring-1 ring-[#E8D8BC]">
                                {line.sku}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#6B5D4D]">
                              <span className="inline-flex items-center gap-1">
                                <Barcode className="h-3.5 w-3.5 text-[#C99A45]" />
                                <strong className="font-mono text-[#493722]">{line.barcode}</strong>
                              </span>
                              <span className="inline-flex items-center gap-1 font-semibold text-[#493722]">
                                <MapPin className="h-3.5 w-3.5 text-[#C99A45]" />
                                {line.rackCode} / {line.binCode}
                              </span>
                              <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-[#EDE3D4]">
                                Required: <strong className="text-[#2B1E12]">{line.requiredQty}</strong>
                              </span>
                              <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-[#EDE3D4]">
                                Picked: <strong className="text-[#8A611E]">{line.pickedQty}</strong>
                              </span>
                            </div>
                          </div>

                          {line.packedConfirmed && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                              <CheckCircle2 className="h-3 w-3" /> Verified
                            </span>
                          )}
                        </div>

                        {!isReady && (
                          <div className="mt-2.5 grid grid-cols-1 gap-2 border-t border-[#EFE3CF] pt-2.5 sm:grid-cols-2 lg:flex lg:items-end lg:gap-2.5">
                            <div className="lg:w-28">
                              <label className="block text-[10px] font-bold uppercase tracking-wide text-[#7A634A]">
                                Picked Qty
                              </label>
                              <input
                                type="number"
                                min={0}
                                value={val.pickedQty}
                                onChange={(e) =>
                                  setLineField(line, {
                                    pickedQty: Number(e.target.value),
                                  })
                                }
                                className="mt-1 h-9 w-full rounded-lg border border-[#DECBB0] bg-white px-2.5 text-xs font-semibold text-[#2B1E12] outline-none focus:border-[#C99A45]"
                              />
                            </div>
                            <div className="lg:w-28">
                              <label className="block text-[10px] font-bold uppercase tracking-wide text-[#7A634A]">
                                Unavailable Qty
                              </label>
                              <input
                                type="number"
                                min={0}
                                value={val.unavailableQty}
                                onChange={(e) =>
                                  setLineField(line, {
                                    unavailableQty: Number(e.target.value),
                                  })
                                }
                                className="mt-1 h-9 w-full rounded-lg border border-[#DECBB0] bg-white px-2.5 text-xs font-semibold text-[#2B1E12] outline-none focus:border-[#C99A45]"
                              />
                            </div>
                            <div className="lg:w-28">
                              <label className="block text-[10px] font-bold uppercase tracking-wide text-[#7A634A]">
                                Damaged Qty
                              </label>
                              <input
                                type="number"
                                min={0}
                                value={val.damagedQty}
                                onChange={(e) =>
                                  setLineField(line, {
                                    damagedQty: Number(e.target.value),
                                  })
                                }
                                className="mt-1 h-9 w-full rounded-lg border border-[#DECBB0] bg-white px-2.5 text-xs font-semibold text-[#2B1E12] outline-none focus:border-[#C99A45]"
                              />
                            </div>
                            <div className="sm:col-span-2 lg:flex-1">
                              <label className="block text-[10px] font-bold uppercase tracking-wide text-[#7A634A]">
                                Issue Note
                              </label>
                              <input
                                value={val.issueNote}
                                onChange={(e) =>
                                  setLineField(line, { issueNote: e.target.value })
                                }
                                placeholder="If damaged or unavailable..."
                                className="mt-1 h-9 w-full rounded-lg border border-[#DECBB0] bg-white px-3 text-xs text-[#2B1E12] outline-none focus:border-[#C99A45]"
                              />
                            </div>
                            <div className="sm:col-span-2 lg:w-auto lg:shrink-0">
                              <button
                                type="button"
                                disabled={isMutating}
                                onClick={() =>
                                  void onPickLine({
                                    orderId: ord.id,
                                    lineId: line.id,
                                    pickedQty: val.pickedQty,
                                    unavailableQty: val.unavailableQty,
                                    damagedQty: val.damagedQty,
                                    issueNote: val.issueNote || undefined,
                                  })
                                }
                                className="h-9 w-full cursor-pointer rounded-xl bg-[#C99A45] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#B48534] disabled:opacity-60 lg:w-auto"
                              >
                                Record Pick
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
