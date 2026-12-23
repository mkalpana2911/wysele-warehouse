import type {
  ErpAttendanceRecord,
  ErpBillingInvoice,
  ErpCustomer,
  ErpLeaveRequest,
  ErpNotificationItem,
  ErpPurchaseOrder,
  ErpPurchaseRequest,
  ErpPurchaseReturn,
  ErpSalesOrder,
  ErpShiftConfig,
  ErpShipment,
  ErpSupplier,
  ErpSupportTicket,
} from '../types/erpModules';

export const INITIAL_ERP_SUPPLIERS: ErpSupplier[] = [];
export const INITIAL_ERP_PURCHASE_REQUESTS: ErpPurchaseRequest[] = [];
export const INITIAL_ERP_PURCHASE_ORDERS: ErpPurchaseOrder[] = [];
export const INITIAL_ERP_PURCHASE_RETURNS: ErpPurchaseReturn[] = [];
export const INITIAL_ERP_CUSTOMERS: ErpCustomer[] = [];
export const INITIAL_ERP_SALES_ORDERS: ErpSalesOrder[] = [];
export const INITIAL_ERP_SHIPMENTS: ErpShipment[] = [];
export const INITIAL_ERP_ATTENDANCE: ErpAttendanceRecord[] = [];
export const INITIAL_ERP_LEAVES: ErpLeaveRequest[] = [];
export const INITIAL_ERP_SHIFTS: ErpShiftConfig[] = [];
export const INITIAL_ERP_INVOICES: ErpBillingInvoice[] = [];
export const INITIAL_ERP_TICKETS: ErpSupportTicket[] = [];
export const INITIAL_ERP_NOTIFICATIONS: ErpNotificationItem[] = [];
