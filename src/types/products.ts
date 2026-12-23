export type ProductStatus = 'Active' | 'Inactive';

export interface ProductCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  status: 'Active' | 'Inactive';
  createdDate: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  brand: string;
  imageUrl: string;
  modelNumber: string;
  manufacturer: string;
  unitOfMeasurement: string;
  weight: string;
  dimensions: string;
  barcode: string;
  reorderLevel: number;
  minStockLevel: number;
  maxStockLevel: number;
  trackInventory: boolean;
  status: ProductStatus;
  createdDate: string;
}

export interface ProductWarehouseInventory {
  id: string;
  productId: string;
  sku: string;
  warehouseId: string;
  warehouseName: string;
  city: string;
  binLocation: string;
  onHand: number;
  available: number;
  reserved: number;
  lastUpdated: string;
}

export interface ProductMovementRecord {
  id: string;
  sku: string;
  warehouseName: string;
  movementType:
    | 'Stock received'
    | 'Stock reserved'
    | 'Stock shipped'
    | 'Stock adjusted'
    | 'Stock released';
  quantityDelta: number;
  reference: string;
  timestamp: string;
  userResponsible: string;
}

export type ProductsTab = 'catalogue' | 'sku' | 'categories';

export type SortField = 'name' | 'sku' | 'totalStock' | 'createdDate';
export type SortDirection = 'asc' | 'desc';
