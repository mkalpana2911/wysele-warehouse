import { buildTimelineForStatus } from '../../data/mockOrdersData';
import type {
  ManagedOrder,
  OrderWarehouseAllocation,
} from '../../types/orders';
import type { StockReservation } from '../../types/reservations';
import type { ShipmentRecord, ShipmentRole } from '../../types/shipments';

export function buildShippedAllocations(
  shipment: ShipmentRecord
): OrderWarehouseAllocation[] {
  return shipment.items.map((item) => ({
    id: `ship-${item.id}`,
    warehouseId: shipment.warehouseId,
    warehouseName: shipment.warehouseName,
    productId: item.productId,
    productName: item.productName,
    sku: item.sku,
    allocatedQty: item.shippedQty,
    reservedQty: item.shippedQty,
    shippedQty: item.shippedQty,
    status: 'Shipped',
  }));
}

export function applyDispatchToOrders(
  orders: ManagedOrder[],
  dispatchTarget: ShipmentRecord
): ManagedOrder[] {
  return orders.map((ord) => {
    if (ord.id !== dispatchTarget.orderId) return ord;

    const updatedItems = ord.items.map((oi) => {
      const shippedLine = dispatchTarget.items.find(
        (si) => si.productId === oi.productId
      );
      if (!shippedLine) return oi;
      return {
        ...oi,
        shippedQty: Math.min(oi.requestedQty, oi.shippedQty + shippedLine.shippedQty),
        reservedQty: Math.max(0, oi.reservedQty - shippedLine.shippedQty),
      };
    });

    const updatedAllocations = ord.allocations.map((alloc) => {
      if (alloc.warehouseId !== dispatchTarget.warehouseId) return alloc;
      const shippedLine = dispatchTarget.items.find(
        (si) => si.productId === alloc.productId
      );
      if (!shippedLine) return alloc;
      const nextShipped = Math.min(
        alloc.allocatedQty,
        alloc.shippedQty + shippedLine.shippedQty
      );
      const nextReserved = Math.max(0, alloc.reservedQty - shippedLine.shippedQty);
      return {
        ...alloc,
        shippedQty: nextShipped,
        reservedQty: nextReserved,
        status:
          nextReserved === 0
            ? ('Shipped' as const)
            : ('Partially Shipped' as const),
      };
    });

    const allFulfilled = updatedItems.every((i) => i.shippedQty >= i.requestedQty);
    const nextStatus = allFulfilled ? 'Shipped' : 'Partially Fulfilled';

    return {
      ...ord,
      items: updatedItems,
      allocations: updatedAllocations,
      status: nextStatus,
      timeline: buildTimelineForStatus(nextStatus, ord.orderDate),
    };
  });
}

export function applyDispatchToReservations(
  reservations: StockReservation[],
  dispatchTarget: ShipmentRecord,
  role: ShipmentRole
): StockReservation[] {
  return reservations.map((res) => {
    if (
      res.orderId !== dispatchTarget.orderId ||
      res.warehouseId !== dispatchTarget.warehouseId
    ) {
      return res;
    }

    const updatedResItems = res.items.map((ri) => {
      const shippedLine = dispatchTarget.items.find(
        (si) => si.productId === ri.productId
      );
      if (!shippedLine) return ri;
      return {
        ...ri,
        fulfilledQty: Math.min(
          ri.reservedQty,
          ri.fulfilledQty + shippedLine.shippedQty
        ),
        remainingReservedQty: Math.max(
          0,
          ri.remainingReservedQty - shippedLine.shippedQty
        ),
      };
    });

    const totalRemaining = updatedResItems.reduce(
      (sum, ri) => sum + ri.remainingReservedQty,
      0
    );
    const nextStatus = totalRemaining === 0 ? 'Fulfilled' : 'Partially Fulfilled';

    return {
      ...res,
      items: updatedResItems,
      remainingReservedQty: totalRemaining,
      status: nextStatus,
      timeline: [
        ...res.timeline,
        {
          id: `rt-${Date.now()}`,
          event:
            totalRemaining === 0
              ? 'Reservation fulfilled'
              : 'Reservation partially fulfilled',
          description: `Dispatched ${dispatchTarget.totalQuantity} units via ${dispatchTarget.id}.`,
          timestamp: 'Just now',
          actor: role,
        },
      ],
    };
  });
}
