export type CustomerNavId =
  | 'dashboard'
  | 'profile'
  | 'products'
  | 'cart'
  | 'orders'
  | 'shipments'
  | 'billing'
  | 'returns'
  | 'support'
  | 'notifications'
  | 'feedback'
  | 'settings'
  | 'saved-items'
  | 'addresses';

export type CustomerSubView =
  | { page: CustomerNavId }
  | { page: 'product-detail'; productId: string }
  | { page: 'checkout' }
  | { page: 'order-detail'; orderId: string }
  | { page: 'shipment-detail'; shipmentId: string };

export interface CartItem {
  productId: string;
  sku: string;
  productName: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
}

export interface CustomerAddress {
  id: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type CustomerNotificationType =
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Stock Reserved'
  | 'Order Processing'
  | 'Shipment Created'
  | 'Shipment Dispatched'
  | 'Shipment Status Updated'
  | 'Order Delivered'
  | 'Cancellation Updated'
  | 'Return Request Updated';

export interface CustomerNotification {
  id: string;
  type: CustomerNotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  orderId?: string;
  shipmentId?: string;
}

export interface CustomerReturnRequest {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  reason: string;
  comments: string;
  status: 'Submitted' | 'Under Review';
  createdDate: string;
}

export interface CustomerNotificationPrefs {
  orderUpdates: boolean;
  shipmentAlerts: boolean;
  cancellationNotices: boolean;
  stockBackInAlerts: boolean;
}

export type CustomerAvailabilityLabel =
  | 'In Stock'
  | 'Limited Availability'
  | 'Out of Stock';


export interface CustomerInvoiceRecord {
  id: string;
  invoiceNumber: string;
  orderId: string;
  amount: number;
  paidAmount: number;
  status: 'Pending' | 'Paid' | 'Partially Paid' | 'Failed' | 'Overdue' | 'Refunded';
  issuedDate: string;
  dueDate: string;
}

export interface CustomerFeedbackItem {
  id: string;
  orderId: string;
  productName: string;
  productRating: number;
  deliveryRating: number;
  comment: string;
  suggestion?: string;
  createdAt: string;
}
