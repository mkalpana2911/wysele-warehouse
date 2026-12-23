import type {
  AuditCategory,
  AuditChangeDetail,
  AuditResult,
} from '../types/audit';
import type { OrderWarehouseAllocation } from '../types/orders';
import type { ProductWarehouseInventory } from '../types/products';
import type { WarehouseRecord } from '../types/warehouses';

interface UseLegacyStockHandlersParams {
  setSharedInventory: React.Dispatch<
    React.SetStateAction<ProductWarehouseInventory[]>
  >;
  setSharedWarehouses: React.Dispatch<React.SetStateAction<WarehouseRecord[]>>;
  appendAuditLog: (params: {
    action: string;
    category: AuditCategory;
    module: string;
    entityId: string;
    description: string;
    warehouseId?: string;
    result?: AuditResult;
    reason?: string;
    changes?: AuditChangeDetail[];
  }) => void;
}

export function useLegacyStockHandlers({
  setSharedInventory,
  setSharedWarehouses,
  appendAuditLog,
}: UseLegacyStockHandlersParams) {
  const handleReserveStock = (allocations: OrderWarehouseAllocation[]) => {
    setSharedInventory((prev) =>
      prev.map((inv) => {
        const match = allocations.find(
          (a) =>
            a.warehouseId === inv.warehouseId && a.productId === inv.productId
        );
        if (!match) return inv;
        return {
          ...inv,
          available: Math.max(0, inv.available - match.allocatedQty),
          reserved: inv.reserved + match.allocatedQty,
          lastUpdated: 'Just now',
        };
      })
    );
    setSharedWarehouses((prev) =>
      prev.map((wh) => {
        const delta = allocations
          .filter((a) => a.warehouseId === wh.id)
          .reduce((sum, a) => sum + a.allocatedQty, 0);
        if (delta === 0) return wh;
        return {
          ...wh,
          availableUnits: Math.max(0, wh.availableUnits - delta),
          reservedUnits: wh.reservedUnits + delta,
        };
      })
    );
    const totalReserved = allocations.reduce((s, a) => s + a.allocatedQty, 0);
    appendAuditLog({
      action: 'Stock Reserved',
      category: 'Inventory',
      module: 'Order / Reservations',
      entityId: allocations[0]?.sku ?? 'ALLOCATION',
      warehouseId: allocations[0]?.warehouseId,
      description: `Reserved ${totalReserved} unit(s) across ${allocations.length} allocation(s).`,
    });
  };

  const handleReleaseStock = (allocations: OrderWarehouseAllocation[]) => {
    setSharedInventory((prev) =>
      prev.map((inv) => {
        const match = allocations.find(
          (a) =>
            a.warehouseId === inv.warehouseId && a.productId === inv.productId
        );
        if (!match) return inv;
        return {
          ...inv,
          available: inv.available + match.reservedQty,
          reserved: Math.max(0, inv.reserved - match.reservedQty),
          lastUpdated: 'Just now',
        };
      })
    );
    setSharedWarehouses((prev) =>
      prev.map((wh) => {
        const delta = allocations
          .filter((a) => a.warehouseId === wh.id)
          .reduce((sum, a) => sum + a.reservedQty, 0);
        if (delta === 0) return wh;
        return {
          ...wh,
          availableUnits: wh.availableUnits + delta,
          reservedUnits: Math.max(0, wh.reservedUnits - delta),
        };
      })
    );
    const totalReleased = allocations.reduce((s, a) => s + a.reservedQty, 0);
    appendAuditLog({
      action: 'Stock Released',
      category: 'Reservations',
      module: 'Reservations Management',
      entityId: allocations[0]?.sku ?? 'RELEASE',
      warehouseId: allocations[0]?.warehouseId,
      description: `Released ${totalReleased} reserved unit(s) back to Available Stock.`,
    });
  };

  const handleShipStock = (allocations: OrderWarehouseAllocation[]) => {
    setSharedInventory((prev) =>
      prev.map((inv) => {
        const match = allocations.find(
          (a) =>
            a.warehouseId === inv.warehouseId && a.productId === inv.productId
        );
        if (!match) return inv;
        return {
          ...inv,
          onHand: Math.max(0, inv.onHand - match.allocatedQty),
          reserved: Math.max(0, inv.reserved - match.reservedQty),
          lastUpdated: 'Just now',
        };
      })
    );
    setSharedWarehouses((prev) =>
      prev.map((wh) => {
        const delta = allocations
          .filter((a) => a.warehouseId === wh.id)
          .reduce((sum, a) => sum + a.allocatedQty, 0);
        if (delta === 0) return wh;
        return {
          ...wh,
          totalUnits: Math.max(0, wh.totalUnits - delta),
          reservedUnits: Math.max(0, wh.reservedUnits - delta),
        };
      })
    );
    const totalShipped = allocations.reduce((s, a) => s + a.allocatedQty, 0);
    appendAuditLog({
      action: 'Stock Dispatched',
      category: 'Shipments',
      module: 'Shipments Management',
      entityId: allocations[0]?.sku ?? 'DISPATCH',
      warehouseId: allocations[0]?.warehouseId,
      description: `Dispatched ${totalShipped} unit(s); deducted from On-Hand and Reserved stock.`,
    });
  };

  const handleReturnStockToWarehouse = (
    warehouseId: string,
    items: Array<{ productId: string; qty: number }>
  ) => {
    setSharedInventory((prev) =>
      prev.map((inv) => {
        if (inv.warehouseId !== warehouseId) return inv;
        const match = items.find((i) => i.productId === inv.productId);
        if (!match) return inv;
        return {
          ...inv,
          onHand: inv.onHand + match.qty,
          available: inv.available + match.qty,
          lastUpdated: 'Just now',
        };
      })
    );
    const totalQty = items.reduce((s, i) => s + i.qty, 0);
    setSharedWarehouses((prev) =>
      prev.map((wh) =>
        wh.id === warehouseId
          ? {
              ...wh,
              totalUnits: wh.totalUnits + totalQty,
              availableUnits: wh.availableUnits + totalQty,
            }
          : wh
      )
    );
  };

  const syncWarehouseTotals = (
    warehouseId: string,
    updated: ProductWarehouseInventory[]
  ) => {
    const whItems = updated.filter((i) => i.warehouseId === warehouseId);
    const totalOnHand = whItems.reduce((s, i) => s + i.onHand, 0);
    const totalReserved = whItems.reduce((s, i) => s + i.reserved, 0);
    setSharedWarehouses((prevWh) =>
      prevWh.map((wh) =>
        wh.id === warehouseId
          ? {
              ...wh,
              totalUnits: totalOnHand,
              reservedUnits: totalReserved,
              availableUnits: Math.max(0, totalOnHand - totalReserved),
            }
          : wh
      )
    );
  };

  const handleApplyReconciliationAdjustment = (
    warehouseId: string,
    items: Array<{ productId: string; physicalQty: number }>
  ) => {
    setSharedInventory((prev) => {
      const updated = prev.map((inv) => {
        if (inv.warehouseId !== warehouseId) return inv;
        const match = items.find((i) => i.productId === inv.productId);
        if (!match) return inv;
        const nextOnHand = Math.max(0, match.physicalQty);
        return {
          ...inv,
          onHand: nextOnHand,
          available: Math.max(0, nextOnHand - inv.reserved),
          lastUpdated: 'Just now',
        };
      });
      syncWarehouseTotals(warehouseId, updated);
      return updated;
    });
    appendAuditLog({
      action: 'Adjustment Approved',
      category: 'Reconciliation',
      module: 'Stock Reconciliation',
      entityId: warehouseId,
      warehouseId,
      description: `Applied physical cycle-count adjustment for ${items.length} SKU(s).`,
      reason: 'Approved physical reconciliation variance',
    });
  };

  const handleApplyEventDelta = (
    warehouseId: string,
    productId: string,
    delta: number
  ) => {
    setSharedInventory((prev) => {
      const updated = prev.map((inv) => {
        if (inv.warehouseId !== warehouseId || inv.productId !== productId) {
          return inv;
        }
        const nextOnHand = Math.max(0, inv.onHand + delta);
        return {
          ...inv,
          onHand: nextOnHand,
          available: Math.max(0, nextOnHand - inv.reserved),
          lastUpdated: 'Just now',
        };
      });
      syncWarehouseTotals(warehouseId, updated);
      return updated;
    });
  };

  return {
    handleReserveStock,
    handleReleaseStock,
    handleShipStock,
    handleReturnStockToWarehouse,
    handleApplyReconciliationAdjustment,
    handleApplyEventDelta,
  };
}
