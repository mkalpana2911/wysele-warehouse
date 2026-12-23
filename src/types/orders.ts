export type ManagedOrderStatus =
  | 'Draft'
  | 'Pending'
  | 'Reserved'
  | 'Partially Fulfilled'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Rejected';

export type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded';

export interface OrderCustomerInfo {
  customerId: string;
  name: string;
  email: string;
  phone: string;
  deliveryAddress: string;
}

export interface OrderLineItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  requestedQty: number;
  reservedQty: number;
  shippedQty: number;
  unitPrice: number;
}

export interface OrderWarehouseAllocation {
  id: string;
  warehouseId: string;
  warehouseName: string;
  productId: string;
  productName: string;
  sku: string;
  allocatedQty: number;
  reservedQty: number;
  shippedQty: number;
  status: 'Pending' | 'Reserved' | 'Partially Shipped' | 'Shipped' | 'Released';
}

export interface OrderTimelineStep {
  key:
    | 'created'
    | 'validated'
    | 'reserved'
    | 'processing'
    | 'shipment_created'
    | 'dispatched'
    | 'delivered';
  label: string;
  completed: boolean;
  timestamp?: string;
}

export interface OrderActivityLog {
  id: string;
  orderId: string;
  action:
    | 'New order received'
    | 'Reservation completed'
    | 'Order rejected due to insufficient stock'
    | 'Order cancelled'
    | 'Shipment created'
    | 'Order delivered'
    | 'Order updated';
  description: string;
  timestamp: string;
  performedBy: string;
}

export interface ManagedOrder {
  id: string;
  customer: OrderCustomerInfo;
  orderDate: string;
  orderDateIso: string;
  items: OrderLineItem[];
  allocations: OrderWarehouseAllocation[];
  subtotal: number;
  tax: number;
  shippingCharges: number;
  totalAmount: number;
  status: ManagedOrderStatus;
  paymentStatus: PaymentStatus;
  customerNotes: string;
  internalNotes: string;
  timeline: OrderTimelineStep[];
}
