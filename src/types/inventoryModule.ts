export type InvNavId =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'sku-barcode'
  | 'stock-overview'
  | 'stock-inward'
  | 'stock-outward'
  | 'stock-transfers'
  | 'stock-adjustments'
  | 'locations'
  | 'batches-serials'
  | 'stock-counting'
  | 'low-stock'
  | 'damaged-expired'
  | 'reports'
  | 'movement-history'
  | 'notifications'
  | 'settings';

export interface InvCategory {
  id: string;
  name: string;
  code?: string;
  parentCategory?: string;
  description: string;
  taxRatePct?: number;
  storageRequirement?: 'Ambient' | 'Climate Controlled' | 'Cold Storage (2–8°C)' | 'Hazmat / Locked' | 'High-Value Cage';
  defaultReorderLevel?: number;
  hsnPrefix?: string;
  notes?: string;
  status: 'Active' | 'Archived';
}

export interface InvProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  qrValue: string;
  category: string;
  uom: 'Units' | 'Boxes' | 'Pallets' | 'Kg';
  description: string;
  purchasePrice: number;
  sellingPrice: number;
  minStock: number;
  maxStock: number;
  reorderLevel: number;
  batchTracked: boolean;
  serialTracked: boolean;
  expiryTracked: boolean;
  status: 'Active' | 'Archived';
  brand?: string;
  hsnCode?: string;
  taxRatePct?: number;
  weightKg?: number;
  dimensions?: string;
  preferredSupplier?: string;
}

export interface InvStockBalance {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  category: string;
  warehouseId: string;
  warehouseName: string;
  locationCode: string;
  onHand: number;
  reserved: number;
  inTransit: number;
  damaged: number;
  expired: number;
}

export interface InvInwardRecord {
  id: string;
  grnNumber: string;
  poNumber: string;
  supplierName: string;
  warehouseId: string;
  warehouseName: string;
  locationCode: string;
  sku: string;
  productName: string;
  qtyReceived: number;
  damagedQty: number;
  batchNumber: string;
  expiryDate?: string;
  date: string;
  qcStatus: 'Passed' | 'Partial Damage';
}

export interface InvOutwardRecord {
  id: string;
  docNumber: string;
  orderRef: string;
  warehouseId: string;
  warehouseName: string;
  sku: string;
  productName: string;
  qty: number;
  reason: string;
  employee: string;
  date: string;
  status: 'Dispatched' | 'Picked';
}

export interface InvTransferRecord {
  id: string;
  sourceWarehouseId: string;
  sourceWarehouseName: string;
  destWarehouseId: string;
  destWarehouseName: string;
  sku: string;
  productName: string;
  qty: number;
  status: 'Pending Approval' | 'In Transit' | 'Completed';
  date: string;
  requestedBy: string;
}

export interface InvAdjustmentRecord {
  id: string;
  warehouseId: string;
  warehouseName: string;
  sku: string;
  productName: string;
  type: 'Increase' | 'Decrease';
  qty: number;
  beforeQty: number;
  afterQty: number;
  reason:
    | 'Physical stock mismatch'
    | 'Damaged products'
    | 'Lost stock'
    | 'Data correction'
    | 'Opening stock correction'
    | 'Expiry';
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  requestedBy: string;
  date: string;
}

export interface InvLocationNode {
  id: string;
  warehouseId: string;
  warehouseName: string;
  zone: string;
  rack: string;
  shelf: string;
  bin: string;
  capacity: number;
  occupied: number;
  assignedSku?: string;
}

export interface InvBatchRecord {
  id: string;
  batchNumber: string;
  sku: string;
  productName: string;
  warehouseName: string;
  mfgDate: string;
  expiryDate: string;
  qty: number;
}

export interface InvSerialRecord {
  id: string;
  serialNumber: string;
  sku: string;
  productName: string;
  warehouseName: string;
  status: 'In Stock' | 'Reserved' | 'Dispatched';
  updatedAt: string;
}

export interface InvCountSession {
  id: string;
  name: string;
  scope: 'Full' | 'Cycle' | 'Warehouse' | 'Category';
  warehouseName: string;
  counterName: string;
  blindCount: boolean;
  status: 'In Progress' | 'Pending Review' | 'Approved';
  items: Array<{
    sku: string;
    productName: string;
    systemQty: number;
    countedQty: number | null;
  }>;
  createdAt: string;
}

export interface InvDamagedExpiredRecord {
  id: string;
  type: 'Damaged' | 'Expired';
  sku: string;
  productName: string;
  warehouseName: string;
  qty: number;
  reason: string;
  resolution: 'Quarantined' | 'Return to Supplier' | 'Disposed';
  date: string;
}

export interface InvMovementEntry {
  id: string;
  productName: string;
  sku: string;
  movementType: 'Inward' | 'Outward' | 'Transfer' | 'Adjustment' | 'Count Reconciliation';
  prevQty: number;
  deltaQty: number;
  resultQty: number;
  warehouseName: string;
  location: string;
  employee: string;
  docRef: string;
  approval: string;
  timestamp: string;
}

export interface InvNotification {
  id: string;
  title: string;
  message: string;
  severity: 'Critical' | 'Warning' | 'Info';
  read: boolean;
  timestamp: string;
}

export interface InvSettings {
  skuPrefix: string;
  barcodeFormat: 'CODE128' | 'EAN13' | 'QR';
  defaultUom: 'Units' | 'Boxes' | 'Pallets';
  enableBatchTracking: boolean;
  enableSerialTracking: boolean;
  enableExpiryFefo: boolean;
  valuationMethod: 'FIFO' | 'FEFO' | 'Weighted Average';
  allowNegativeStock: boolean;
  requireAdjustmentApproval: boolean;
}
