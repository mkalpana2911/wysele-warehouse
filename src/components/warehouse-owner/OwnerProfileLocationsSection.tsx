'use client';

import React from 'react';
import { Layers, MapPin, Warehouse } from 'lucide-react';
import type { TenantWarehouse } from '../../types/saas';

export function OwnerProfileLocationsSection({
  warehouses,
}: {
  warehouses: TenantWarehouse[];
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-bold text-[#493722]">
          <MapPin className="h-4 w-4 text-[#C99A45]" />
          Warehouse Locations ({warehouses.length})
        </h3>
        <span className="rounded-full bg-[#FBF6ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#6B5D4D] ring-1 ring-[#EDE3D4]">
          All Registered Hubs
        </span>
      </div>

      {warehouses.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#EDE3D4] bg-[#FBF6ED] p-4 text-center text-xs text-[#6B5D4D]">
          No warehouse locations registered yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {warehouses.map((wh) => {
            const pct =
              wh.capacityUnits > 0
                ? Math.min(100, Math.round((wh.totalUnits / wh.capacityUnits) * 100))
                : 0;
            return (
              <div
                key={wh.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-4 text-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFE2CC] text-[#C99A45]">
                        <Warehouse className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#493722]">
                          {wh.name}
                        </p>
                        <p className="font-mono text-[10px] font-semibold text-[#887A68]">
                          {wh.code}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        wh.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : wh.status === 'Under Maintenance'
                            ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {wh.status}
                    </span>
                  </div>

                  <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[#6B5D4D]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C99A45]" />
                    <span>
                      {wh.address}, {wh.city}, {wh.state}
                    </span>
                  </p>
                </div>

                <div className="space-y-2 border-t border-[#E6D9C3] pt-2.5">
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold text-[#493722]">
                    <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-[#EDE3D4]">
                      {wh.zonesCount} Zones
                    </span>
                    <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-[#EDE3D4]">
                      {wh.employeeCount} Staff
                    </span>
                    <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-[#EDE3D4]">
                      {wh.productCount} SKUs
                    </span>
                    {wh.warehouseType && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#EFE2CC]/70 px-2 py-0.5 text-[#6B5125]">
                        <Layers className="h-2.5 w-2.5" />
                        {wh.warehouseType}
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-semibold">
                      <span className="text-[#6B5D4D]">
                        {wh.totalUnits.toLocaleString()} /{' '}
                        {wh.capacityUnits.toLocaleString()} units
                      </span>
                      <span className="text-[#C99A45]">{pct}% full</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#E6D9C3]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#D69E2E] to-[#C85A32]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
