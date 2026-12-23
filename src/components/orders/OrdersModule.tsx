import { useMemo, useState } from 'react';
import {
  Activity,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import { OrdersSummaryCards } from './OrdersSummaryCards';
import {
  buildTimelineForStatus,
  INITIAL_MANAGED_ORDERS,
  INITIAL_ORDER_ACTIVITIES,
} from '../../data/mockOrdersData';
import { INITIAL_PRODUCTS } from '../../data/mockProductsData';
import type {
  ManagedOrder,
  ManagedOrderStatus,
  OrderActivityLog,
  OrderWarehouseAllocation,
} from '../../types/orders';
import type { ProductWarehouseInventory } from '../../types/products';
import type { WarehouseRecord } from '../../types/warehouses';
import { computeOrderAllocation } from '../../utils/orderAllocation';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { CreateOrderView } from './CreateOrderView';
import { OrderActivityFeed } from './OrderActivityFeed';
import { OrderDetailsView } from './OrderDetailsView';
import { OrderListingTable } from './OrderListingTable';

interface OrdersModuleProps {
  globalSearch: string;
  orders: ManagedOrder[];
  onOrdersChange: React.Dispatch<React.SetStateAction<ManagedOrder[]>>;
  warehouses: WarehouseRecord[];
  inventoryRecords: ProductWarehouseInventory[];
  isReadOnly?: boolean;
  onReserveStock: (allocations: OrderWarehouseAllocation[]) => void;
  onReleaseStock: (allocations: OrderWarehouseAllocation[]) => void;
  onShipStock: (allocations: OrderWarehouseAllocation[]) => void;
  onNotify: (message: string) => void;
}

type OrdersTab = 'listing' | 'activity';

const BASE_TOTAL = 1248 - INITIAL_MANAGED_ORDERS.length;
const BASE_NEW =
  86 -
  INITIAL_MANAGED_ORDERS.filter(
    (o) => o.status === 'Reserved' || o.status === 'Pending'
  ).length;
const BASE_PENDING =
  42 - INITIAL_MANAGED_ORDERS.filter((o) => o.status === 'Pending').length;
const BASE_PROCESSING =
  65 - INITIAL_MANAGED_ORDERS.filter((o) => o.status === 'Processing').length;
const BASE_SHIPPED =
  890 - INITIAL_MANAGED_ORDERS.filter((o) => o.status === 'Shipped').length;
const BASE_CANCELLED =
  35 - INITIAL_MANAGED_ORDERS.filter((o) => o.status === 'Cancelled').length;

export function OrdersModule({
  globalSearch,
  orders,
  onOrdersChange: setOrders,
  warehouses,
  inventoryRecords,
  isReadOnly = false,
  onReserveStock,
  onReleaseStock,
  onShipStock,
  onNotify,
}: OrdersModuleProps) {
  const [activities, setActivities] = useState<OrderActivityLog[]>(
    INITIAL_ORDER_ACTIVITIES
  );
  const [activeTab, setActiveTab] = useState<OrdersTab>('listing');
  const [viewMode, setViewMode] = useState<'list' | 'create' | 'details'>(
    'list'
  );
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [editingOrder, setEditingOrder] = useState<ManagedOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<ManagedOrder | null>(null);

  const summary = useMemo(() => {
    return {
      total: BASE_TOTAL + orders.length,
      newOrders:
        BASE_NEW +
        orders.filter((o) => o.status === 'Reserved' || o.status === 'Pending')
          .length,
      pending:
        BASE_PENDING + orders.filter((o) => o.status === 'Pending').length,
      processing:
        BASE_PROCESSING +
        orders.filter((o) => o.status === 'Processing').length,
      shipped:
        BASE_SHIPPED + orders.filter((o) => o.status === 'Shipped').length,
      cancelled:
        BASE_CANCELLED +
        orders.filter((o) => o.status === 'Cancelled').length,
    };
  }, [orders]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  const addActivity = (
    orderId: string,
    action: OrderActivityLog['action'],
    description: string,
    performedBy = 'Admin User'
  ) => {
    setActivities((prev) => [
      {
        id: `OACT-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        orderId,
        action,
        description,
        timestamp: 'Just now',
        performedBy,
      },
      ...prev,
    ]);
  };

  const handleSubmitOrder: Parameters<
    typeof CreateOrderView
  >[0]['onSubmitOrder'] = (payload) => {
    const orderId =
      payload.editingOrderId ?? `ORD-2026-${4813 + orders.length}`;
    const nowLabel = '17 Dec 2026, Just now';
    const nowIso = new Date().toISOString().slice(0, 10);

    if (payload.mode === 'draft') {
      const draftOrder: ManagedOrder = {
        id: orderId,
        customer: payload.customer,
        orderDate: nowLabel,
        orderDateIso: nowIso,
        items: payload.lines.map((l, idx) => ({
          id: `li-${Date.now()}-${idx}`,
          productId: l.productId,
          productName: l.productName,
          sku: l.sku,
          requestedQty: l.requestedQty,
          reservedQty: 0,
          shippedQty: 0,
          unitPrice: l.unitPrice,
        })),
        allocations: [],
        subtotal: payload.subtotal,
        tax: payload.tax,
        shippingCharges: payload.shippingCharges,
        totalAmount: payload.totalAmount,
        status: 'Draft',
        paymentStatus: 'Pending',
        customerNotes: payload.customerNotes,
        internalNotes: payload.internalNotes,
        timeline: buildTimelineForStatus('Draft', nowLabel),
      };

      setOrders((prev) =>
        payload.editingOrderId
          ? prev.map((o) => (o.id === orderId ? draftOrder : o))
          : [draftOrder, ...prev]
      );
      addActivity(orderId, 'Order updated', `Draft order ${orderId} saved.`);
      onNotify(`Order ${orderId} saved as Draft.`);
      setViewMode('list');
      setEditingOrder(null);
      return;
    }

    // Place order: all-or-nothing allocation check
    if (!payload.allocation.canFulfillAll) {
      const rejectedOrder: ManagedOrder = {
        id: orderId,
        customer: payload.customer,
        orderDate: nowLabel,
        orderDateIso: nowIso,
        items: payload.lines.map((l, idx) => ({
          id: `li-${Date.now()}-${idx}`,
          productId: l.productId,
          productName: l.productName,
          sku: l.sku,
          requestedQty: l.requestedQty,
          reservedQty: 0,
          shippedQty: 0,
          unitPrice: l.unitPrice,
        })),
        allocations: [],
        subtotal: payload.subtotal,
        tax: payload.tax,
        shippingCharges: payload.shippingCharges,
        totalAmount: payload.totalAmount,
        status: 'Rejected',
        paymentStatus: 'Failed',
        customerNotes: payload.customerNotes,
        internalNotes:
          payload.allocation.rejectionReason ?? payload.internalNotes,
        timeline: buildTimelineForStatus('Rejected', nowLabel),
      };

      setOrders((prev) =>
        payload.editingOrderId
          ? prev.map((o) => (o.id === orderId ? rejectedOrder : o))
          : [rejectedOrder, ...prev]
      );
      addActivity(
        orderId,
        'Order rejected due to insufficient stock',
        payload.allocation.rejectionReason ?? 'Insufficient warehouse stock.',
        'Allocation Engine'
      );
      onNotify(
        `Order ${orderId} rejected: insufficient stock (no partial reservations created).`
      );
      setViewMode('list');
      setEditingOrder(null);
      return;
    }

    // Successful all-or-nothing reservation
    const allocations: OrderWarehouseAllocation[] = [];
    for (const line of payload.allocation.lines) {
      for (const wh of line.warehouseBreakdown) {
        if (wh.allocatedQty > 0) {
          allocations.push({
            id: `al-${Date.now()}-${wh.warehouseId}-${line.productId}`,
            warehouseId: wh.warehouseId,
            warehouseName: wh.warehouseName,
            productId: line.productId,
            productName: line.productName,
            sku: line.sku,
            allocatedQty: wh.allocatedQty,
            reservedQty: wh.allocatedQty,
            shippedQty: 0,
            status: 'Reserved',
          });
        }
      }
    }

    onReserveStock(allocations);

    const reservedOrder: ManagedOrder = {
      id: orderId,
      customer: payload.customer,
      orderDate: nowLabel,
      orderDateIso: nowIso,
      items: payload.lines.map((l, idx) => ({
        id: `li-${Date.now()}-${idx}`,
        productId: l.productId,
        productName: l.productName,
        sku: l.sku,
        requestedQty: l.requestedQty,
        reservedQty: l.requestedQty,
        shippedQty: 0,
        unitPrice: l.unitPrice,
      })),
      allocations,
      subtotal: payload.subtotal,
      tax: payload.tax,
      shippingCharges: payload.shippingCharges,
      totalAmount: payload.totalAmount,
      status: 'Reserved',
      paymentStatus: 'Paid',
      customerNotes: payload.customerNotes,
      internalNotes: payload.internalNotes,
      timeline: buildTimelineForStatus('Reserved', nowLabel),
    };

    setOrders((prev) =>
      payload.editingOrderId
        ? prev.map((o) => (o.id === orderId ? reservedOrder : o))
        : [reservedOrder, ...prev]
    );

    addActivity(
      orderId,
      'New order received',
      `Order placed by ${payload.customer.name}.`
    );
    addActivity(
      orderId,
      'Reservation completed',
      `Reserved stock across ${payload.allocation.allocatedWarehouseNames.join(
        ', '
      )}.`,
      'Allocation Engine'
    );
    onNotify(`Order ${orderId} placed and inventory reserved.`);
    setViewMode('list');
    setEditingOrder(null);
  };

  const handleTransitionStatus = (
    order: ManagedOrder,
    nextStatus: ManagedOrderStatus
  ) => {
    // Enforce valid transitions
    const validTransitions: Record<ManagedOrderStatus, ManagedOrderStatus[]> = {
      Draft: ['Reserved', 'Cancelled'],
      Pending: ['Reserved', 'Cancelled'],
      Reserved: ['Processing', 'Cancelled'],
      'Partially Fulfilled': ['Processing', 'Shipped', 'Cancelled'],
      Processing: ['Shipped', 'Cancelled'],
      Shipped: ['Delivered'],
      Delivered: [],
      Cancelled: [],
      Rejected: [],
    };

    if (!validTransitions[order.status].includes(nextStatus)) {
      onNotify(
        `Invalid transition: ${order.status} cannot move to ${nextStatus}.`
      );
      return;
    }

    if (nextStatus === 'Reserved') {
      const allocation = computeOrderAllocation(
        order.items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          sku: i.sku,
          requestedQty: i.requestedQty,
        })),
        inventoryRecords,
        warehouses
      );

      if (!allocation.canFulfillAll) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  status: 'Rejected',
                  timeline: buildTimelineForStatus('Rejected', o.orderDate),
                }
              : o
          )
        );
        addActivity(
          order.id,
          'Order rejected due to insufficient stock',
          allocation.rejectionReason ?? 'Insufficient available stock.',
          'Allocation Engine'
        );
        onNotify(
          `Order ${order.id} rejected: insufficient available stock.`
        );
        return;
      }

      const newAllocations: OrderWarehouseAllocation[] = [];
      for (const line of allocation.lines) {
        for (const wh of line.warehouseBreakdown) {
          if (wh.allocatedQty > 0) {
            newAllocations.push({
              id: `al-${Date.now()}-${wh.warehouseId}-${line.productId}`,
              warehouseId: wh.warehouseId,
              warehouseName: wh.warehouseName,
              productId: line.productId,
              productName: line.productName,
              sku: line.sku,
              allocatedQty: wh.allocatedQty,
              reservedQty: wh.allocatedQty,
              shippedQty: 0,
              status: 'Reserved',
            });
          }
        }
      }

      onReserveStock(newAllocations);

      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: 'Reserved',
                allocations: newAllocations,
                items: o.items.map((i) => ({
                  ...i,
                  reservedQty: i.requestedQty,
                })),
                timeline: buildTimelineForStatus('Reserved', o.orderDate),
              }
            : o
        )
      );
      addActivity(
        order.id,
        'Reservation completed',
        `Reserved inventory for ${order.id}.`,
        'Allocation Engine'
      );
      onNotify(`Stock reserved for ${order.id}.`);
      return;
    }

    if (nextStatus === 'Processing') {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: 'Processing',
                timeline: buildTimelineForStatus('Processing', o.orderDate),
              }
            : o
        )
      );
      addActivity(
        order.id,
        'Order updated',
        `Order ${order.id} moved to Processing.`
      );
      onNotify(`Order ${order.id} is now Processing.`);
      return;
    }

    if (nextStatus === 'Shipped') {
      onShipStock(order.allocations);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: 'Shipped',
                items: o.items.map((i) => ({
                  ...i,
                  shippedQty: i.requestedQty,
                  reservedQty: 0,
                })),
                allocations: o.allocations.map((a) => ({
                  ...a,
                  shippedQty: a.allocatedQty,
                  reservedQty: 0,
                  status: 'Shipped',
                })),
                timeline: buildTimelineForStatus('Shipped', o.orderDate),
              }
            : o
        )
      );
      addActivity(
        order.id,
        'Shipment created',
        `Order ${order.id} dispatched and on-hand inventory updated.`
      );
      onNotify(`Order ${order.id} shipped.`);
      return;
    }

    if (nextStatus === 'Delivered') {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: 'Delivered',
                timeline: buildTimelineForStatus('Delivered', o.orderDate),
              }
            : o
        )
      );
      addActivity(
        order.id,
        'Order delivered',
        `Delivery confirmed for ${order.customer.name}.`,
        'Carrier Webhook'
      );
      onNotify(`Order ${order.id} marked as Delivered.`);
    }
  };

  const handleConfirmCancelOrder = () => {
    if (!cancelTarget) return;
    const target = cancelTarget;

    // Release reserved stock if any
    const reservedAllocations = target.allocations.filter(
      (a) => a.reservedQty > 0
    );
    if (reservedAllocations.length > 0) {
      onReleaseStock(reservedAllocations);
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === target.id
          ? {
              ...o,
              status: 'Cancelled',
              paymentStatus:
                o.paymentStatus === 'Paid' ? 'Refunded' : o.paymentStatus,
              items: o.items.map((i) => ({ ...i, reservedQty: 0 })),
              allocations: o.allocations.map((a) => ({
                ...a,
                reservedQty: 0,
                status: 'Released',
              })),
              timeline: buildTimelineForStatus('Cancelled', o.orderDate),
            }
          : o
      )
    );

    addActivity(
      target.id,
      'Order cancelled',
      reservedAllocations.length > 0
        ? `Order cancelled and ${reservedAllocations.reduce(
            (s, a) => s + a.reservedQty,
            0
          )} reserved units released.`
        : `Order ${target.id} cancelled.`
    );
    onNotify(`Order ${target.id} cancelled.`);
    setCancelTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Order Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage customer orders, monitor order processing and track
            fulfilment across warehouses.
          </p>
        </div>

        {viewMode === 'list' && !isReadOnly && (
          <button
            type="button"
            onClick={() => {
              setEditingOrder(null);
              setViewMode('create');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 self-start sm:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create Order</span>
          </button>
        )}
      </div>

      <OrdersSummaryCards summary={summary} />

      {/* Sub-Views */}
      {viewMode === 'create' && (
        <CreateOrderView
          products={INITIAL_PRODUCTS}
          warehouses={warehouses}
          inventoryRecords={inventoryRecords}
          editingOrder={editingOrder}
          onCancel={() => {
            setViewMode('list');
            setEditingOrder(null);
          }}
          onSubmitOrder={handleSubmitOrder}
        />
      )}

      {viewMode === 'details' && selectedOrder && (
        <OrderDetailsView
          order={selectedOrder}
          activities={activities}
          onBack={() => {
            setViewMode('list');
            setSelectedOrderId(null);
          }}
          onEdit={(ord) => {
            setEditingOrder(ord);
            setViewMode('create');
          }}
          onTransitionStatus={handleTransitionStatus}
          onCancelOrder={(ord) => setCancelTarget(ord)}
        />
      )}

      {viewMode === 'list' && (
        <>
          <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('listing')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'listing'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>Orders</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('activity')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'activity'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Activity &amp; Notifications</span>
            </button>
          </div>

          {activeTab === 'listing' ? (
            <OrderListingTable
              orders={orders}
              warehouses={warehouses}
              globalSearch={globalSearch}
              isReadOnly={isReadOnly}
              onViewOrder={(ord) => {
                setSelectedOrderId(ord.id);
                setViewMode('details');
              }}
              onEditOrder={(ord) => {
                setEditingOrder(ord);
                setViewMode('create');
              }}
              onCancelOrder={(ord) => setCancelTarget(ord)}
            />
          ) : (
            <OrderActivityFeed activities={activities} />
          )}
        </>
      )}

      {/* Cancel Order Confirmation */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title={cancelTarget ? `Cancel ${cancelTarget.id}?` : 'Cancel Order'}
        description="Cancelling this order will release any reserved warehouse stock back to available inventory."
        confirmLabel="Confirm Cancellation"
        variant="danger"
        onConfirm={handleConfirmCancelOrder}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
