export type WarehouseStatus = 'Active' | 'Operational' | 'Inactive' | 'Maintenance';

export type WarehouseType =
  | 'Fulfilment Center'
  | 'Distribution Hub'
  | 'Regional Depot'
  | 'Cold Storage';

export type CapacityUnit = 'Units' | 'Pallets' | 'Sq. Ft' | 'Cubic Meters';

export type UserRole =
  | 'Administrator'
  | 'Fulfilment Manager'
  | 'Warehouse Operator'
  | 'Auditor';

export type LocationNodeType = 'Zone' | 'Aisle' | 'Rack' | 'Bin';

export interface WarehouseLocationNode {
  id: string;
  warehouseId: string;
  parentId: string | null;
  type: LocationNodeType;
  code: string;
  name: string;
  status: 'Active' | 'Inactive';
  createdDate: string;
}

export interface WarehouseRecord {
  id: string;
  name: string;
  code: string;
  type: WarehouseType;
  description: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  manager: string;
  contactPerson: string;
  contactNumber: string;
  email: string;
  capacityUnits: number;
  capacityUnit: CapacityUnit;
  operatingHours: string;
  status: WarehouseStatus;
  totalUnits: number;
  availableUnits: number;
  reservedUnits: number;
  activeOrders: number;
  pendingShipments: number;
  createdDate: string;
  lastSync: string;
}

export type TransferStatus =
  | 'Draft'
  | 'Requested'
  | 'Approved'
  | 'In Transit'
  | 'Received'
  | 'Cancelled';

export interface StockTransfer {
  id: string;
  sourceWarehouseId: string;
  destinationWarehouseId: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  reason: string;
  notes: string;
  createdDate: string;
  status: TransferStatus;
  requestedBy: string;
}

export type WarehouseActivityType =
  | 'Stock received'
  | 'Stock reserved'
  | 'Stock shipped'
  | 'Stock adjustment'
  | 'Stock transfer'
  | 'Warehouse created'
  | 'Warehouse updated'
  | 'Status changed'
  | 'Operator assigned'
  | 'Location updated';

export interface WarehouseActivity {
  id: string;
  warehouseId: string;
  type: WarehouseActivityType;
  description: string;
  sku: string;
  quantityDelta: number;
  timestamp: string;
  actor: string;
}
