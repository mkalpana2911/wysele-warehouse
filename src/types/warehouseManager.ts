export type WmNavId =
  | 'dashboard'
  | 'warehouse-overview'
  | 'inventory-monitoring'
  | 'inward-management'
  | 'outward-management'
  | 'stock-transfers'
  | 'storage-locations'
  | 'employees'
  | 'task-management'
  | 'stock-verification'
  | 'quality-damage'
  | 'reports-analytics'
  | 'notifications'
  | 'activity-logs';

export interface WmStorageBin {
  id: string;
  warehouseId: string;
  zone: string;
  rack: string;
  shelf: string;
  bin: string;
  capacity: number;
  occupied: number;
  sku?: string;
  productName?: string;
  status: 'Available' | 'Occupied' | 'Full' | 'Quarantine';
}

export interface WmInwardShipment {
  id: string;
  poNumber: string;
  supplier: string;
  warehouseId: string;
  sku: string;
  productName: string;
  expectedQty: number;
  receivedQty: number;
  damagedQty: number;
  missingQty: number;
  batchNumber: string;
  serialRange?: string;
  mfgDate: string;
  expiryDate: string;
  assignedBin: string;
  grnNumber?: string;
  status: 'Expected' | 'Inspecting' | 'GRN Created' | 'Completed' | 'Rejected';
  eta: string;
}

export interface WmOutwardOrder {
  id: string;
  orderNumber: string;
  customer: string;
  warehouseId: string;
  sku: string;
  productName: string;
  orderedQty: number;
  reservedQty: number;
  pickedQty: number;
  packedQty: number;
  status:
    | 'Pending'
    | 'Approved'
    | 'Picking'
    | 'Packing'
    | 'Ready for Dispatch'
    | 'Dispatched'
    | 'Cancelled';
  carrier: string;
  discrepancyNote?: string;
  dueDate: string;
}

export interface WmTransferRequest {
  id: string;
  sourceWarehouseId: string;
  sourceWarehouseName: string;
  destWarehouseId: string;
  destWarehouseName: string;
  sku: string;
  productName: string;
  qty: number;
  reason: string;
  status: 'Requested' | 'Approved' | 'In Transit' | 'Completed' | 'Rejected';
  requestedBy: string;
  date: string;
}

export type WmTaskCategory =
  | 'Receiving'
  | 'Picking'
  | 'Packing'
  | 'Dispatch'
  | 'Stock Counting'
  | 'Inventory Verification'
  | 'Storage Management'
  | 'Quality Inspection';

export type WmTaskStatus = 'Pending' | 'In Progress' | 'Completed' | 'Overdue' | 'Cancelled';

export interface WmTaskItem {
  id: string;
  title: string;
  category: WmTaskCategory;
  priority: 'High' | 'Medium' | 'Low';
  status: WmTaskStatus;
  assigneeId: string;
  assigneeName: string;
  locationCode: string;
  dueDateTime: string;
  description: string;
  comments: Array<{ author: string; text: string; time: string }>;
}

export interface WmVerificationSession {
  id: string;
  title: string;
  type: 'Physical Count' | 'Cycle Count';
  locationCode: string;
  assignedTo: string;
  sku: string;
  productName: string;
  systemQty: number;
  countedQty: number | null;
  reason: string;
  status: 'Scheduled' | 'Pending Approval' | 'Approved' | 'Rejected';
  date: string;
}

export interface WmDamageRecord {
  id: string;
  sku: string;
  productName: string;
  qty: number;
  category: 'Damaged' | 'Defective' | 'Expired' | 'Missing';
  remarks: string;
  quarantineBin: string;
  status:
    | 'Reported'
    | 'Under Inspection'
    | 'Approved'
    | 'Rejected'
    | 'Quarantined'
    | 'Returned'
    | 'Disposed';
  reportedBy: string;
  date: string;
}

export interface WmNotification {
  id: string;
  type:
    | 'Low-Stock'
    | 'Incoming Shipment'
    | 'Pending Dispatch'
    | 'Delayed Order'
    | 'Expiry'
    | 'Damaged Stock'
    | 'Discrepancy'
    | 'Task Reminder'
    | 'Overdue Task'
    | 'Transfer Update';
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
}

export interface WmActivityEntry {
  id: string;
  userName: string;
  action: string;
  module: string;
  description: string;
  timestamp: string;
  referenceId: string;
}

export interface WmConfirmAction {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
}
