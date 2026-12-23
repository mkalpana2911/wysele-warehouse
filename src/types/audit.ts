export type AuditCategory =
  | 'Authentication'
  | 'Inventory'
  | 'Orders'
  | 'Reservations'
  | 'Shipments'
  | 'Reconciliation'
  | 'Warehouse Events'
  | 'User Management';

export type AuditResult = 'Success' | 'Failed' | 'Denied';

export type AuditRole =
  | 'Admin'
  | 'Fulfilment Manager'
  | 'Warehouse Operator'
  | 'Auditor';

export interface AuditChangeDetail {
  field: string;
  previousValue: string;
  newValue: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  dateIso: string;
  userId: string;
  username: string;
  userRole: AuditRole;
  action: string;
  category: AuditCategory;
  module: string;
  entityId: string;
  warehouseId?: string;
  description: string;
  ipAddress: string;
  userAgent: string;
  requestId: string;
  result: AuditResult;
  reason?: string;
  changes?: AuditChangeDetail[];
}
