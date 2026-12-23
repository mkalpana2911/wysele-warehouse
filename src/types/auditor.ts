export type AuditorNavId =
  | 'dashboard'
  | 'notifications'
  | 'sessions'
  | 'schedule-audits'
  | 'audit-calendar'
  | 'inventory-audits'
  | 'movement-audits'
  | 'purchase-order-audits'
  | 'purchase-audits'
  | 'order-audits'
  | 'inspections'
  | 'discrepancies'
  | 'employee-activity'
  | 'transaction-history'
  | 'observations'
  | 'evidence'
  | 'corrective-actions'
  | 'reports'
  | 'compliance'
  | 'activity-logs'
  | 'profile'
  | 'settings'
  | 'support';

export type AuditType =
  | 'Full Inventory Audit'
  | 'Cycle Count Audit'
  | 'Warehouse Inspection'
  | 'Stock Movement Audit'
  | 'Purchase Audit'
  | 'Damaged Goods Audit'
  | 'Expiry Audit'
  | 'Employee Activity Audit';

export type AuditSessionStatus =
  | 'Scheduled'
  | 'In Progress'
  | 'Pending Review'
  | 'Completed'
  | 'Cancelled';

export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface AuditSession {
  id: string;
  title: string;
  warehouseId: string;
  warehouseName: string;
  auditType: AuditType;
  priority: SeverityLevel;
  status: AuditSessionStatus;
  startDate: string;
  endDate: string;
  progress: number;
  scopeSummary: string;
  instructions: string;
  checklist: Array<{ id: string; label: string; done: boolean }>;
  evidenceRefs: string[];
  notes: string[];
  history: Array<{ timestamp: string; actor: string; event: string }>;
}

export type InventoryAuditStatus =
  | 'Matched'
  | 'Shortage'
  | 'Excess'
  | 'Damaged'
  | 'Pending Verification';

export interface InventoryAuditItem {
  id: string;
  warehouseId: string;
  warehouseName: string;
  productName: string;
  sku: string;
  category: string;
  location: string;
  systemQty: number;
  physicalQty: number | null;
  status: InventoryAuditStatus;
  reason?: string;
  evidenceName?: string;
  remarks?: string;
  verifiedAt?: string;
}

export interface StockMovementAuditRecord {
  id: string;
  productName: string;
  sku: string;
  movementType:
    | 'Stock In'
    | 'Stock Out'
    | 'Transfer'
    | 'Manual Adjustment'
    | 'Reservation'
    | 'Release';
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  prevBalance: number;
  newBalance: number;
  performedBy: string;
  approvedBy: string;
  referenceDoc: string;
  date: string;
  status: 'Verified' | 'Flagged' | 'Pending Review';
  auditRemark?: string;
}

export interface PurchaseAuditRecord {
  id: string;
  poNumber: string;
  supplierName: string;
  warehouseName: string;
  orderedQty: number;
  receivedQty: number;
  grnNumber: string;
  invoiceRef: string;
  damagedQty: number;
  date: string;
  status: 'Matched' | 'Quantity Mismatch' | 'Missing Document' | 'Flagged';
}

export interface OrderAuditRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  warehouseName: string;
  orderedQty: number;
  reservedQty: number;
  dispatchedQty: number;
  returnedQty: number;
  shipmentRef: string;
  orderStatus: string;
  auditStatus: 'Verified' | 'Mismatch' | 'Flagged';
}

export interface WarehouseInspectionRecord {
  id: string;
  warehouseId: string;
  warehouseName: string;
  inspectorName: string;
  date: string;
  utilizationPct: number;
  checklist: Array<{ id: string; item: string; passed: boolean }>;
  observations: string;
  evidenceFiles: string[];
  status: 'Scheduled' | 'In Progress' | 'Completed';
}

export type DiscrepancyCategory =
  | 'Stock shortage'
  | 'Excess stock'
  | 'Damaged products'
  | 'Expired products'
  | 'Missing documentation'
  | 'Unauthorized adjustment'
  | 'Incorrect warehouse location'
  | 'Purchase quantity mismatch'
  | 'Shipment mismatch'
  | 'Unusual transaction';

export type DiscrepancyStatus =
  | 'Open'
  | 'Under Investigation'
  | 'Action Required'
  | 'Awaiting Verification'
  | 'Resolved'
  | 'Closed';

export interface DiscrepancyRecord {
  id: string;
  title: string;
  category: DiscrepancyCategory;
  severity: SeverityLevel;
  status: DiscrepancyStatus;
  warehouseName: string;
  sessionId?: string;
  relatedRef: string;
  department: string;
  description: string;
  evidenceRef?: string;
  createdAt: string;
}

export type ObservationStatus =
  | 'Open'
  | 'Under Review'
  | 'Resolved'
  | 'Closed';

export interface AuditObservation {
  id: string;
  title: string;
  category: string;
  severity: SeverityLevel;
  warehouseId: string;
  warehouseName: string;
  sessionId: string;
  linkedType:
    | 'Inventory Discrepancy'
    | 'Stock Movement'
    | 'Damaged Product'
    | 'Compliance Violation'
    | 'Purchase Order'
    | 'General';
  relatedRef: string;
  description: string;
  recommendation: string;
  assignedToId?: string;
  assignedToName?: string;
  evidenceRef?: string;
  status: ObservationStatus;
  reportedBy: string;
  createdAt: string;
  updatedAt?: string;
  history: Array<{
    timestamp: string;
    actor: string;
    event: string;
    note?: string;
  }>;
}

export type CorrectiveActionStatus =
  | 'Pending'
  | 'In Progress'
  | 'Completed'
  | 'Overdue';

export interface CorrectiveActionRecord {
  id: string;
  findingId: string;
  findingTitle?: string;
  title: string;
  description: string;
  warehouseId: string;
  warehouseName: string;
  department: string;
  assignedToId?: string;
  assignedOwner: string;
  priority: SeverityLevel;
  dueDate: string;
  status: CorrectiveActionStatus;
  reviewStatus?: 'Pending Review' | 'Approved' | 'Rejected';
  submittedExplanation: string;
  evidenceRef: string;
  completionProofName?: string;
  completionProofEvidenceId?: string;
  submittedAt?: string;
  submittedBy?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  auditorComments: string[];
  createdBy: string;
  createdAt: string;
  history: Array<{
    timestamp: string;
    actor: string;
    event: string;
    note?: string;
  }>;
}

export interface AuditorNotification {
  id: string;
  title: string;
  message: string;
  category: 'Assignment' | 'Deadline' | 'Discrepancy' | 'Corrective Action' | 'Report';
  timestamp: string;
  read: boolean;
}

export interface AuditReportRecord {
  id: string;
  title: string;
  category: 'Inventory' | 'Operational' | 'Audit Performance';
  warehouseName: string;
  auditType: string;
  generatedDate: string;
  auditorName: string;
  scope: string;
  findingsCount: number;
  discrepanciesCount: number;
  recommendation: string;
}

export interface AuditorSupportTicket {
  id: string;
  subject: string;
  category: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  description: string;
  responses: Array<{ sender: string; message: string; time: string }>;
}


export interface AuditEvidenceItem {
  id: string;
  warehouseId: string;
  fileName: string;
  storedFileName?: string;
  mimeType: string;
  fileType: 'PDF' | 'JPG' | 'PNG' | 'XLSX' | 'DOC';
  fileSizeKb: number;
  category:
    | 'Inventory Count'
    | 'Damaged Stock'
    | 'PO / GRN Document'
    | 'Compliance Photo'
    | 'Corrective Proof'
    | 'Other';
  linkedAuditId: string;
  linkedFindingId?: string;
  linkedActionId?: string;
  transactionRef: string;
  description: string;
  uploadedBy: string;
  uploadedByRole?: string;
  uploadedAt: string;
}

export interface AuditActivityLogEntry {
  id: string;
  user: string;
  action: string;
  relatedAudit: string;
  relatedTransaction: string;
  description: string;
  timestamp: string;
}
