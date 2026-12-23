export type ReservationStatus =
  | 'Active'
  | 'Partially Fulfilled'
  | 'Fulfilled'
  | 'Released'
  | 'Expired';

export type ReservationRole =
  | 'Admin'
  | 'Fulfilment Manager'
  | 'Warehouse Operator'
  | 'Auditor';

export interface ReservedLineItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  warehouseId: string;
  warehouseName: string;
  reservedQty: number;
  fulfilledQty: number;
  remainingReservedQty: number;
}

export interface ReservationTimelineEvent {
  id: string;
  event:
    | 'Reservation created'
    | 'Stock allocated'
    | 'Reservation partially fulfilled'
    | 'Reservation fulfilled'
    | 'Reservation released'
    | 'Reservation expired'
    | 'Expired stock released';
  description: string;
  timestamp: string;
  actor: string;
}

export interface StockReservation {
  id: string;
  orderId: string;
  customerName: string;
  customerId: string;
  customerEmail: string;
  customerPhone: string;
  warehouseId: string;
  warehouseName: string;
  items: ReservedLineItem[];
  totalReservedQty: number;
  remainingReservedQty: number;
  createdDate: string;
  createdDateIso: string;
  expiryDate: string;
  expiryDateIso: string;
  isExpiringSoon: boolean;
  expiredProcessed: boolean;
  status: ReservationStatus;
  timeline: ReservationTimelineEvent[];
}

export interface ReservationPolicy {
  defaultDurationHours: number;
  expiryRule: string;
  autoExpiryEnabled: boolean;
  releasePolicy: string;
}
