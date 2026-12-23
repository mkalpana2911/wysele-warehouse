export type ErpHubTabId =
  | 'suppliers'
  | 'purchases'
  | 'customers'
  | 'orders'
  | 'shipments'
  | 'workforce'
  | 'notifications'
  | 'reports'
  | 'billing'
  | 'support';

export interface ErpSupplier {
  id: string;
  tenantId?: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  website?: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  gstNumber: string;
  panNumber?: string;
  registrationNumber?: string;
  category: string;
  suppliedProducts: string[];
  paymentTerms?: 'Net 15' | 'Net 30' | 'Net 45' | 'Net 60' | 'Advance 50%' | 'Immediate / COD';
  creditLimit?: number;
  leadTimeDays?: number;
  bankName?: string;
  accountHolderName?: string;
  bankAccountNumber?: string;
  ifscCode?: string;
  onTimeRate: number;
  qualityRating: number;
  outstandingPayable: number;
  status: 'Active' | 'Pending Approval' | 'Inactive' | 'Archived';
  notes: string[];
  createdAt?: string;
}

export interface ErpPurchaseRequest {
  id: string;
  sku: string;
  productName: string;
  qty: number;
  reason: string;
  priority: 'High' | 'Medium' | 'Low';
  requestedBy: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected' | 'Converted to PO';
  date: string;
}

export interface ErpPurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  warehouseId: string;
  warehouseName: string;
  sku: string;
  productName: string;
  qty: number;
  unitPrice: number;
  taxPct: number;
  totalAmount: number;
  expectedDelivery: string;
  paymentTerms: string;
  status: 'Pending Approval' | 'Approved' | 'Sent to Supplier' | 'In Transit' | 'Partially Received' | 'GRN Completed' | 'Cancelled';
  grnNumber?: string;
}

export interface ErpPurchaseReturn {
  id: string;
  poNumber: string;
  supplierName: string;
  sku: string;
  productName: string;
  qty: number;
  reason: string;
  status: 'Requested' | 'Shipped to Supplier' | 'Settled';
  date: string;
}

export interface ErpCustomer {
  id: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  website?: string;
  billingAddress: string;
  shippingAddress: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  gstNumber: string;
  panNumber?: string;
  category: 'Enterprise' | 'Wholesale' | 'Retail';
  paymentTerms?: 'Net 15' | 'Net 30' | 'Net 45' | 'Net 60' | 'Advance 50%' | 'Immediate / COD';
  creditLimit?: number;
  notes?: string;
  outstandingBalance: number;
  status: 'Active' | 'Inactive';
}

export interface ErpSalesOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  warehouseId: string;
  warehouseName: string;
  sku: string;
  productName: string;
  qty: number;
  unitPrice: number;
  discountPct: number;
  taxPct: number;
  totalAmount: number;
  reservedQty: number;
  status: 'New' | 'Pending' | 'Confirmed' | 'Picking' | 'Packing' | 'Dispatched' | 'Delivered' | 'Cancelled' | 'Returned';
  orderDate: string;
  notes?: string;
}

export interface ErpShipment {
  id: string;
  shipmentNumber: string;
  trackingCode: string;
  orderNumber: string;
  customerName: string;
  warehouseId: string;
  warehouseName: string;
  provider: 'BlueDart' | 'Delhivery' | 'TCI Freight' | 'DTDC';
  method: 'Express Air' | 'Surface B2B';
  shippingCost: number;
  weightKg: number;
  dimensions: string;
  status:
    | 'Shipment Created'
    | 'Packing'
    | 'Ready for Dispatch'
    | 'Dispatched'
    | 'In Transit'
    | 'Out for Delivery'
    | 'Delivered'
    | 'Delivery Failed'
    | 'Returned';
  eta: string;
  podSignedBy?: string;
}

export interface ErpAttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  roleName: string;
  date: string;
  checkIn: string;
  checkOut: string;
  shiftName: string;
  status: 'Present' | 'Late' | 'Absent' | 'On Leave';
}

export interface ErpLeaveRequest {
  id: string;
  employeeName: string;
  leaveType: 'Casual' | 'Sick' | 'Earned';
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface ErpShiftConfig {
  id: string;
  name: string;
  timing: string;
  assignedCount: number;
  supervisor: string;
  weekOffDays?: string[];
}

export interface ErpBillingInvoice {
  id: string;
  invoiceNumber: string;
  partyType: 'Customer' | 'Supplier';
  partyName: string;
  refNumber: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  dueDate: string;
}

export interface ErpSupportTicket {
  id: string;
  category:
    | 'Inventory Issues'
    | 'Purchase Issues'
    | 'Order Issues'
    | 'Shipment Issues'
    | 'Employee Issues'
    | 'Billing Issues'
    | 'Technical Issues'
    | 'Account Issues';
  priority: 'High' | 'Medium' | 'Low';
  subject: string;
  description: string;
  assignedTo: string;
  status: 'Open' | 'Assigned' | 'In Progress' | 'Waiting for Response' | 'Resolved' | 'Closed';
  createdAt: string;
  notes: Array<{ author: string; internal: boolean; text: string; time: string }>;
}

export interface ErpNotificationItem {
  id: string;
  category: string;
  priority: 'High' | 'Normal';
  targetAudience: string;
  title: string;
  message: string;
  read: boolean;
  deliveryStatus: 'Delivered' | 'Scheduled';
  timestamp: string;
}
