import type { ProductWarehouseInventory } from '../types/products';
import type { WarehouseRecord } from '../types/warehouses';

export interface AllocationLineInput {
  productId: string;
  productName: string;
  sku: string;
  requestedQty: number;
}

export interface WarehouseStockSnapshot {
  warehouseId: string;
  warehouseName: string;
  availableQty: number;
  allocatedQty: number;
}

export interface LineAllocationResult {
  productId: string;
  productName: string;
  sku: string;
  requestedQty: number;
  totalAvailable: number;
  fulfilled: boolean;
  shortfall: number;
  explanation: string;
  warehouseBreakdown: WarehouseStockSnapshot[];
}

export interface OrderAllocationPreview {
  canFulfillAll: boolean;
  lines: LineAllocationResult[];
  allocatedWarehouseNames: string[];
  rejectionReason: string | null;
}

/**
 * Deterministic warehouse allocation utility:
 * 1. Minimize number of warehouses used per SKU (prefer single warehouse if possible).
 * 2. Use warehouse ID ascending as deterministic tie-breaker.
 * 3. Allocate only from available stock on operational warehouses.
 * 4. All-or-nothing: if any line cannot be fully fulfilled, reject entire order.
 */
export function computeOrderAllocation(
  lines: AllocationLineInput[],
  inventory: ProductWarehouseInventory[],
  warehouses: WarehouseRecord[]
): OrderAllocationPreview {
  const operationalWarehouses = [...warehouses]
    .filter((w) => w.status === 'Active')
    .sort((a, b) => a.id.localeCompare(b.id));

  const lineResults: LineAllocationResult[] = [];
  const usedWarehouseNames = new Set<string>();
  const failedSkus: string[] = [];

  for (const line of lines) {
    const snapshots: WarehouseStockSnapshot[] = operationalWarehouses.map(
      (wh) => {
        const rec = inventory.find(
          (inv) => inv.warehouseId === wh.id && inv.productId === line.productId
        );
        return {
          warehouseId: wh.id,
          warehouseName: wh.name,
          availableQty: rec?.available ?? 0,
          allocatedQty: 0,
        };
      }
    );

    const totalAvailable = snapshots.reduce(
      (sum, s) => sum + s.availableQty,
      0
    );

    if (line.requestedQty <= 0) {
      lineResults.push({
        productId: line.productId,
        productName: line.productName,
        sku: line.sku,
        requestedQty: line.requestedQty,
        totalAvailable,
        fulfilled: false,
        shortfall: 0,
        explanation: 'Requested quantity must be greater than zero.',
        warehouseBreakdown: snapshots,
      });
      failedSkus.push(line.sku);
      continue;
    }

    if (totalAvailable < line.requestedQty) {
      lineResults.push({
        productId: line.productId,
        productName: line.productName,
        sku: line.sku,
        requestedQty: line.requestedQty,
        totalAvailable,
        fulfilled: false,
        shortfall: line.requestedQty - totalAvailable,
        explanation: `Insufficient network stock: requested ${line.requestedQty}, only ${totalAvailable} available.`,
        warehouseBreakdown: snapshots,
      });
      failedSkus.push(line.sku);
      continue;
    }

    // Rule 1 & 2: Check if a single warehouse can fulfil the entire line, tie-breaking by warehouseId ascending
    const singleCandidates = snapshots
      .filter((s) => s.availableQty >= line.requestedQty)
      .sort((a, b) => a.warehouseId.localeCompare(b.warehouseId));

    if (singleCandidates.length > 0) {
      const chosen = singleCandidates[0];
      chosen.allocatedQty = line.requestedQty;
      usedWarehouseNames.add(chosen.warehouseName);

      lineResults.push({
        productId: line.productId,
        productName: line.productName,
        sku: line.sku,
        requestedQty: line.requestedQty,
        totalAvailable,
        fulfilled: true,
        shortfall: 0,
        explanation: `Single-warehouse fulfilment from ${chosen.warehouseName} (${chosen.allocatedQty} units).`,
        warehouseBreakdown: snapshots,
      });
      continue;
    }

    // Rule 3: Multi-warehouse split minimizing warehouse count (highest available first, then warehouseId)
    const splitOrder = [...snapshots]
      .filter((s) => s.availableQty > 0)
      .sort((a, b) => {
        if (b.availableQty !== a.availableQty) {
          return b.availableQty - a.availableQty;
        }
        return a.warehouseId.localeCompare(b.warehouseId);
      });

    let remaining = line.requestedQty;
    const parts: string[] = [];

    for (const candidate of splitOrder) {
      if (remaining <= 0) break;
      const take = Math.min(remaining, candidate.availableQty);
      if (take > 0) {
        candidate.allocatedQty = take;
        remaining -= take;
        usedWarehouseNames.add(candidate.warehouseName);
        parts.push(`${candidate.warehouseName} (${take})`);
      }
    }

    lineResults.push({
      productId: line.productId,
      productName: line.productName,
      sku: line.sku,
      requestedQty: line.requestedQty,
      totalAvailable,
      fulfilled: remaining === 0,
      shortfall: remaining,
      explanation: `Split across ${parts.length} warehouses: ${parts.join(', ')}.`,
      warehouseBreakdown: snapshots,
    });
  }

  const canFulfillAll =
    lines.length > 0 && lineResults.every((l) => l.fulfilled);

  return {
    canFulfillAll,
    lines: lineResults,
    allocatedWarehouseNames: Array.from(usedWarehouseNames),
    rejectionReason: canFulfillAll
      ? null
      : failedSkus.length > 0
        ? `Insufficient available stock for ${failedSkus.join(', ')}. All-or-nothing policy prevents partial reservation.`
        : 'Add at least one product line.',
  };
}
