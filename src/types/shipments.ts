export type ShipmentStatus =
  | 'Pending Dispatch'
  | 'Ready to Ship'
  | 'In Transit'
  | 'Delivered'
  | 'Failed';

export type ShipmentRole =
  | 'Admin'
  | 'Fulfilment Manager'
  | 'Warehouse Operator'
  | 'Auditor';

export type FailedRecoveryStatus =
  | 'Pending Action'
  | 'Retried'
  | 'Returned to Stock'
  | 'Manual Review';

export interface ShipmentItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  reservedQty: number;
  shippedQty: number;
  remainingQty: number;
}

export interface ShipmentTimelineEvent {
  id: string;
  event:
    | 'Shipment created'
    | 'Shipment packed'
    | 'Shipment dispatched'
    | 'Shipment in transit'
    | 'Shipment delivered'
    | 'Shipment failed'
    | 'Recovery action applied';
  description: string;
  timestamp: string;
  actor: string;
}

export interface ShipmentTrackingInfo {
  trackingNumber: string;
  carrierName: string;
  currentLocation: string;
  deliveryStatus: string;
}

export interface ShipmentRecord {
  id: string;
  orderId: string;
  customerName: string;
  customerAddress: string;
  warehouseId: string;
  warehouseName: string;
  items: ShipmentItem[];
  totalQuantity: number;
  createdDate: string;
  createdDateIso: string;
  dispatchDate: string;
  expectedDeliveryDate: string;
  status: ShipmentStatus;
  stockDeducted: boolean;
  tracking: ShipmentTrackingInfo;
  failureReason?: string;
  failureDate?: string;
  recoveryStatus?: FailedRecoveryStatus;
  timeline: ShipmentTimelineEvent[];
}
