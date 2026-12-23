import type {
  TenantAuditRecord,
  TenantInventoryItem,
  TenantTask,
} from './saas';

export type OperatorNavId =
  | 'dashboard'
  | 'tasks'
  | 'receiving'
  | 'picking'
  | 'inventory'
  | 'bins'
  | 'counting'
  | 'transfers'
  | 'attendance';

export interface OperatorTaskIssue {
  id: string;
  description: string;
  imageUrl?: string;
  severity: 'Low' | 'Medium' | 'High';
  reportedBy: string;
  reportedAt: string;
  status: 'Open' | 'Resolved';
}

export interface OperatorInboundLine {
  id: string;
  sku: string;
  productName: string;
  barcode: string;
  expectedQty: number;
  receivedQty: number;
  damagedQty: number;
  excessQty: number;
  shortageQty: number;
  targetRack: string;
  targetBin: string;
  putawayConfirmed: boolean;
  notes?: string;
}

export interface OperatorInboundDelivery {
  id: string;
  tenantId: string;
  warehouseId: string;
  poNumber: string;
  supplierName: string;
  expectedDate: string;
  status:
    | 'Scheduled'
    | 'Receiving'
    | 'Verified'
    | 'Putaway Completed'
    | 'Exception Reported';
  assignedToId?: string;
  lines: OperatorInboundLine[];
  updatedAt: string;
}

export interface OperatorOrderLine {
  id: string;
  sku: string;
  productName: string;
  barcode: string;
  rackCode: string;
  binCode: string;
  requiredQty: number;
  pickedQty: number;
  unavailableQty: number;
  damagedQty: number;
  packedConfirmed: boolean;
  issueNote?: string;
}

export interface OperatorOutboundOrder {
  id: string;
  tenantId: string;
  warehouseId: string;
  orderNumber: string;
  customerName: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  status:
    | 'Assigned'
    | 'Picking'
    | 'Picked'
    | 'Packing'
    | 'Ready for Dispatch'
    | 'Exception Reported';
  assignedToId?: string;
  lines: OperatorOrderLine[];
  packageCount?: number;
  updatedAt: string;
}

export interface OperatorBinItem {
  sku: string;
  productName: string;
  qty: number;
}

export interface OperatorBinLocation {
  id: string;
  tenantId: string;
  warehouseId: string;
  rackCode: string;
  binCode: string;
  zone: string;
  capacity: number;
  occupied: number;
  status: 'Available' | 'Near Full' | 'Full';
  items: OperatorBinItem[];
}

export interface OperatorStockCount {
  id: string;
  tenantId: string;
  warehouseId: string;
  countNumber: string;
  sku: string;
  productName: string;
  barcode: string;
  binCode: string;
  systemQty: number;
  countedQty?: number;
  discrepancy: number;
  status:
    | 'Assigned'
    | 'Counted'
    | 'Submitted for Approval'
    | 'Approved'
    | 'Rejected';
  assignedToId: string;
  assignedToName: string;
  dueDate: string;
  notes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface OperatorStockTransfer {
  id: string;
  tenantId: string;
  warehouseId: string;
  transferNumber: string;
  sku: string;
  productName: string;
  sourceLocation: string;
  destinationLocation: string;
  requestedQty: number;
  confirmedQty?: number;
  discrepancyQty: number;
  status: 'Pending' | 'In Transit' | 'Completed' | 'Discrepancy Reported';
  assignedToId: string;
  assignedToName: string;
  dueDate: string;
  notes?: string;
}

export interface OperatorShiftSchedule {
  id: string;
  tenantId: string;
  warehouseId: string;
  employeeId: string;
  employeeName: string;
  shiftName: string;
  date: string;
  startTime: string;
  endTime: string;
  zone: string;
  supervisorName: string;
}

export interface OperatorAttendanceRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  employeeId: string;
  employeeName: string;
  date: string;
  shiftName: string;
  clockInTime?: string;
  clockOutTime?: string;
  status: 'Scheduled' | 'Clocked In' | 'Completed';
}

export interface InventoryTransactionRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  sku: string;
  productName: string;
  type:
    | 'Putaway Receipt'
    | 'Order Dispatch'
    | 'Bin Transfer'
    | 'Approved Count Adjustment';
  delta: number;
  beforeOnHand: number;
  afterOnHand: number;
  referenceId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  timestamp: string;
  notes?: string;
}

export interface OperatorNotification {
  id: string;
  tenantId: string;
  warehouseId: string;
  employeeId?: string;
  title: string;
  message: string;
  category: 'Shift' | 'Task' | 'Approval' | 'Exception';
  createdAt: string;
  read: boolean;
}

export interface OperatorWorkspacePayload {
  tasks: TenantTask[];
  inboundDeliveries: OperatorInboundDelivery[];
  outboundOrders: OperatorOutboundOrder[];
  bins: OperatorBinLocation[];
  stockCounts: OperatorStockCount[];
  transfers: OperatorStockTransfer[];
  shifts: OperatorShiftSchedule[];
  attendance: OperatorAttendanceRecord[];
  inventory: TenantInventoryItem[];
  transactions: InventoryTransactionRecord[];
  audits: TenantAuditRecord[];
  notifications: OperatorNotification[];
}
