'use client';

import { Plus, Warehouse } from 'lucide-react';
import type { TenantWarehouse } from '../../types/saas';

interface OwnerWarehousesViewProps {
  warehouses: TenantWarehouse[];
  canCreate: boolean;
  onOpenAddWarehouse: () => void;
}

export function OwnerWarehousesView({
  warehouses,
  canCreate,
  onOpenAddWarehouse,
}: OwnerWarehousesViewProps) {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-[#EFE2CC] bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE2CC] px-5 py-4">
          <div className="flex items-center gap-2">
            <Warehouse className="h-4 w-4 text-[#C99A45]" />
            <h2 className="text-sm font-bold text-[#493722]">
              Warehouses &amp; Utilization ({warehouses.length})
            </h2>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={onOpenAddWarehouse}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B38635]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Warehouse</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#6B5439]">
              <tr>
                <th className="px-4 py-3">Code &amp; Name</th>
                <th className="px-4 py-3">Address</th>
                <th className="px-4 py-3">On-Hand</th>
                <th className="px-4 py-3">Reserved</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Utilization</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE2CC]/60">
              {warehouses.map((w) => {
                const util =
                  w.capacityUnits > 0
                    ? Math.min(100, Math.round((w.totalUnits / w.capacityUnits) * 100))
                    : 0;
                return (
                  <tr key={w.id} className="transition-colors hover:bg-[#FBF6ED]/50">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#493722]">{w.name}</p>
                      <p className="font-mono text-[10px] text-[#6B5439]">
                        {w.code}
                        {w.warehouseType ? ` · ${w.warehouseType}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#6B5439]">
                      <p>{w.address}</p>
                      <p className="text-[10px] text-[#8A7559]">
                        {w.city}, {w.state}
                        {w.floorAreaSqFt ? ` · ${w.floorAreaSqFt.toLocaleString()} sq.ft` : ''}
                        {w.temperatureControl ? ` · ${w.temperatureControl}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums">
                      {w.totalUnits.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-amber-700">
                      {w.reservedUnits.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums text-[#5D7A54]">
                      {(w.totalUnits - w.reservedUnits).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{util}%</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#E7F0E4] px-2.5 py-0.5 text-[11px] font-semibold text-[#5D7A54]">
                        {w.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
