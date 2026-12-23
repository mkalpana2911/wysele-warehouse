import { buildTimelineForStatus } from '../../data/mockOrdersData';
import type { DemoSessionUser } from '../../types/auth';
import type {
  CartItem,
  CustomerAddress,
  CustomerSubView,
} from '../../types/customer';
import type {
  ManagedOrder,
  OrderWarehouseAllocation,
} from '../../types/orders';
import type { ProductWarehouseInventory } from '../../types/products';
import type { StockReservation } from '../../types/reservations';
import type { WarehouseRecord } from '../../types/warehouses';
import { computeOrderAllocation } from '../../utils/orderAllocation';

export function parseCustomerRoute(pathname: string): CustomerSubView {
  const clean = pathname.replace(/^\/customer\/?/, '').replace(/\/+$/, '');
  if (!clean || clean === 'dashboard') return { page: 'dashboard' };
  const [head, tail] = clean.split('/');
  if (head === 'products' && tail) {
    return { page: 'product-detail', productId: tail };
  }
  if (head === 'products') return { page: 'products' };
  if (head === 'cart') return { page: 'cart' };
  if (head === 'checkout') return { page: 'checkout' };
  if (head === 'orders' && tail) return { page: 'order-detail', orderId: tail };
  if (head === 'orders') return { page: 'orders' };
  if (head === 'shipments' && tail) {
    return { page: 'shipment-detail', shipmentId: tail };
  }
  if (head === 'shipments') return { page: 'shipments' };
  if (head === 'billing') return { page: 'billing' };
  if (head === 'returns') return { page: 'returns' };
  if (head === 'feedback') return { page: 'feedback' };
  if (head === 'saved-items') return { page: 'saved-items' };
  if (head === 'notifications') return { page: 'notifications' };
  if (head === 'support') return { page: 'support' };
  if (head === 'profile') return { page: 'profile' };
  if (head === 'addresses') return { page: 'addresses' };
  if (head === 'settings') return { page: 'settings' };
  return { page: 'dashboard' };
}

export function buildCustomerOrderAndReservation(params: {
  currentUser: DemoSessionUser;
  existingOrderCount: number;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  address: CustomerAddress;
  cart: CartItem[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
}):
  | {
      ok: true;
      order: ManagedOrder;
      reservation: StockReservation;
      allocations: OrderWarehouseAllocation[];
      totalQuantity: number;
    }
  | { ok: false; reason: string } {
  const allocation = computeOrderAllocation(
    params.cart.map((c) => ({
      productId: c.productId,
      productName: c.productName,
      sku: c.sku,
      requestedQty: c.quantity,
    })),
    params.inventory,
    params.warehouses
  );

  if (!allocation.canFulfillAll) {
    return {
      ok: false,
      reason:
        allocation.rejectionReason ??
        'Insufficient available stock to fulfil all items.',
    };
  }

  const now = new Date();
  const orderId = `ORD-${now.getFullYear()}-${String(4900 + params.existingOrderCount)}`;
  const nowIso = now.toISOString().slice(0, 10);
  const nowDisplay = `${now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })}, ${now.toTimeString().slice(0, 5)}`;

  const lineItems = params.cart.map((c, idx) => ({
    id: `oi-${Date.now()}-${idx}`,
    productId: c.productId,
    productName: c.productName,
    sku: c.sku,
    requestedQty: c.quantity,
    reservedQty: c.quantity,
    shippedQty: 0,
    unitPrice: c.unitPrice,
  }));

  const allocations: OrderWarehouseAllocation[] = [];
  for (const line of allocation.lines) {
    for (const snap of line.warehouseBreakdown) {
      if (snap.allocatedQty <= 0) continue;
      allocations.push({
        id: `alloc-${Date.now()}-${snap.warehouseId}-${line.productId}`,
        warehouseId: snap.warehouseId,
        warehouseName: snap.warehouseName,
        productId: line.productId,
        productName: line.productName,
        sku: line.sku,
        allocatedQty: snap.allocatedQty,
        reservedQty: snap.allocatedQty,
        shippedQty: 0,
        status: 'Reserved',
      });
    }
  }

  const subtotal = params.cart.reduce(
    (s, c) => s + c.unitPrice * c.quantity,
    0
  );
  const taxAmount = Math.round(subtotal * 0.18);
  const shippingCharges = 450;
  const grandTotal = subtotal + taxAmount + shippingCharges;
  const totalQuantity = params.cart.reduce((s, c) => s + c.quantity, 0);

  const formattedAddress = `${params.address.recipientName}, ${params.address.addressLine1}${
    params.address.addressLine2 ? `, ${params.address.addressLine2}` : ''
  }, ${params.address.city}, ${params.address.state} ${
    params.address.postalCode
  }`;

  const order: ManagedOrder = {
    id: orderId,
    customer: {
      customerId: params.currentUser.id,
      name: params.contactName,
      email: params.contactEmail,
      phone: params.contactPhone,
      deliveryAddress: formattedAddress,
    },
    orderDate: nowDisplay,
    orderDateIso: nowIso,
    items: lineItems,
    allocations,
    subtotal,
    tax: taxAmount,
    shippingCharges,
    totalAmount: grandTotal,
    status: 'Reserved',
    paymentStatus: 'Paid',
    customerNotes: '',
    internalNotes: 'Placed via Customer Portal.',
    timeline: buildTimelineForStatus('Reserved', nowDisplay),
  };

  const expiryDate = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const expiryIso = expiryDate.toISOString().slice(0, 10);
  const reservation: StockReservation = {
    id: `RES-${now.getFullYear()}-${String(1000 + params.existingOrderCount)}`,
    orderId,
    customerId: params.currentUser.id,
    customerName: params.contactName,
    customerEmail: params.contactEmail,
    customerPhone: params.contactPhone,
    warehouseId: allocations[0]?.warehouseId ?? 'wh-01',
    warehouseName: allocations[0]?.warehouseName ?? 'Hyderabad Warehouse',
    totalReservedQty: totalQuantity,
    remainingReservedQty: totalQuantity,
    isExpiringSoon: false,
    expiredProcessed: false,
    createdDate: nowDisplay,
    createdDateIso: nowIso,
    expiryDate: `${expiryDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${expiryDate.toTimeString().slice(0, 5)}`,
    expiryDateIso: expiryIso,
    status: 'Active',
    items: allocations.map((a, idx) => ({
      id: `ri-${Date.now()}-${idx}`,
      productId: a.productId,
      productName: a.productName,
      sku: a.sku,
      warehouseId: a.warehouseId,
      warehouseName: a.warehouseName,
      reservedQty: a.reservedQty,
      fulfilledQty: 0,
      remainingReservedQty: a.reservedQty,
    })),
    timeline: [
      {
        id: `rt-${Date.now()}`,
        event: 'Reservation created',
        description: `Reserved ${totalQuantity} unit(s) for customer order ${orderId}.`,
        timestamp: nowDisplay,
        actor: params.contactName,
      },
    ],
  };

  return { ok: true, order, reservation, allocations, totalQuantity };
}
