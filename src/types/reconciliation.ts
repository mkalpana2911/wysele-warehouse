export type ReconciliationStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Adjusted';

export type ReconciliationRole =
  | 'Admin'
  | 'Fulfilment Manager'
  | 'Warehouse Operator'
  | 'Auditor';

export type DiscrepancyType = 'Matched' | 'Positive' | 'Negative';

export interface ReconciliationLineItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  systemQty: number;
  physicalQty: number;
  discrepancy: number;
  discrepancyType: DiscrepancyType;
  reason: string;
  notes: string;
}

export interface ReconciliationSession {
  id: string;
  warehouseId: string;
  warehouseName: string;
  createdBy: string;
  createdDate: string;
  createdDateIso: string;
  items: ReconciliationLineItem[];
  matchedCount: number;
  discrepancyCount: number;
  status: ReconciliationStatus;
  adjustmentApplied: boolean;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewComments?: string;
}

export interface ReconciliationHistoryEntry {
  id: string;
  reconciliationId: string;
  warehouseName: string;
  action:
    | 'Session Created'
    | 'Session Submitted'
    | 'Review Started'
    | 'Adjustment Approved'
    | 'Adjustment Rejected';
  summary: string;
  actor: string;
  comments?: string;
  timestamp: string;
}
