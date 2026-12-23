'use client';

import React from 'react';
import { Layers, Package, Thermometer, Truck, Warehouse } from 'lucide-react';
import type { TenantAccount, TenantWarehouse } from '../../types/saas';

export function OwnerDetailWarehousesTab({
  owner,
  ownerWarehouses,
}: {
  owner: TenantAccount;
  ownerWarehouses: TenantWarehouse[];
}) {
  if (ownerWarehouses.length === 0) {
    return (
      <div className="rounded-2xl border border-[#EFE3CF] bg-white p-8 text-center text-xs text-[#7A634A]">
        No warehouses registered under this owner yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {ownerWarehouses.map((w) => {
        const pct =
          w.capacityUnits > 0
            ? Math.min(100, Math.round((w.totalUnits / w.capacityUnits) * 100))
            : 0;
        const availUnits = Math.max(0, w.capacityUnits - w.totalUnits);
        const racks =
          w.racksCount ?? Math.max(12, Math.round(w.capacityUnits / 120));
        const aisles = w.aislesCount ?? Math.max(4, Math.round(racks / 8));
        const bins =
          w.binsCount ?? Math.max(120, Math.round(w.capacityUnits / 8));
        const docks = w.dockDoors ?? Math.max(2, Math.round(w.zonesCount * 1.5));
        const area = w.floorAreaSqFt ?? Math.round(w.capacityUnits * 5.2);
        const storageTags = w.storageTypes ?? [
          'Selective Pallet Racks',
          'Standard Shelving',
          'Staging Bays',
        ];

        return (
          <section
            key={w.id}
            className="space-y-4 rounded-2xl border border-[#EFE3CF] bg-white p-5 shadow-[0_4px_20px_-8px_rgba(43,30,18,0.08)]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F3EDE2] pb-3.5">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F4D58B] to-[#D69E2E] text-[#2B1E12]">
                  <Warehouse className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#2B1E12]">
                      {w.name}
                    </h3>
                    <span className="rounded-md bg-[#FBF3E0] px-2 py-0.5 font-mono text-[10px] font-bold text-[#8A611E] ring-1 ring-[#EAD8B5]">
                      {w.code}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#7A634A]">
                    {w.address} · {w.city}, {w.state}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#FBF5E8] px-3 py-1 text-[10px] font-semibold text-[#6E5840] ring-1 ring-[#E8D8BC]">
                  {w.warehouseType ?? 'Regional Logistics Hub'}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    w.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                  }`}
                >
                  {w.status}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#EFE0C6] bg-[#FBF6EC] p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#C85A32]">
                Purpose &amp; Operational Function
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#2B1E12]">
                {w.purpose ??
                  `Dedicated ${w.city} storage and distribution facility supporting multi-SKU fulfillment, inbound receiving, and outbound dispatch operations.`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4 lg:grid-cols-8">
              {[
                { label: 'Racks', value: racks, tone: 'text-[#C85A32]' },
                { label: 'Aisles', value: aisles, tone: 'text-[#2B1E12]' },
                { label: 'Bins', value: bins.toLocaleString(), tone: 'text-[#8046B8]' },
                { label: 'Zones', value: w.zonesCount, tone: 'text-[#C89238]' },
                { label: 'Dock Doors', value: docks, tone: 'text-emerald-700' },
                { label: 'Products', value: w.productCount.toLocaleString(), tone: 'text-[#2B1E12]' },
                { label: 'Staff', value: w.employeeCount, tone: 'text-[#2B1E12]' },
                { label: 'Low Stock', value: w.lowStockCount, tone: 'text-rose-600' },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-[#EFE3CF] bg-[#FFFDF9] p-2.5 text-center"
                >
                  <p className={`text-base font-extrabold tabular-nums ${s.tone}`}>
                    {s.value}
                  </p>
                  <p className="text-[10px] font-medium text-[#7A634A]">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-3">
              <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#2B1E12]">
                    <Package className="h-3.5 w-3.5 text-[#C89238]" /> Capacity
                    Utilization
                  </span>
                  <span className="font-bold text-[#C85A32]">{pct}%</span>
                </div>
                <p className="mt-1 text-[11px] text-[#6E5840] tabular-nums">
                  {w.totalUnits.toLocaleString()} stored ·{' '}
                  {w.reservedUnits.toLocaleString()} reserved ·{' '}
                  {availUnits.toLocaleString()} free
                </p>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EADEC9]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D69E2E] to-[#C85A32]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3">
                <span className="inline-flex items-center gap-1 font-semibold text-[#2B1E12]">
                  <Thermometer className="h-3.5 w-3.5 text-[#8046B8]" />{' '}
                  Environment
                </span>
                <p className="mt-1 font-medium text-[#523E29]">
                  {w.temperatureControl ?? 'Ambient (18°C–26°C)'}
                </p>
                <p className="mt-1 text-[10px] text-[#7A634A]">
                  Pending Dispatch Orders:{' '}
                  <strong>{w.pendingOrdersCount}</strong>
                </p>
              </div>

              <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3">
                <span className="inline-flex items-center gap-1 font-semibold text-[#2B1E12]">
                  <Truck className="h-3.5 w-3.5 text-emerald-600" /> Floor Area
                  &amp; Layout
                </span>
                <p className="mt-1 font-bold text-[#2B1E12] tabular-nums">
                  {area.toLocaleString()} sq ft
                </p>
                <p className="mt-1 text-[10px] text-[#7A634A]">
                  {docks} Active Loading Docks · Registered{' '}
                  {w.registeredAt ?? owner.registeredAt}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A634A]">
                <Layers className="h-3.5 w-3.5 text-[#C89238]" /> Storage
                Systems:
              </span>
              {storageTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#E5D4B8] bg-[#FBF3E2] px-2.5 py-0.5 text-[11px] font-medium text-[#4A321F]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
