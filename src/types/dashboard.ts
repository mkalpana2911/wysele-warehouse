export type NavId =
  | 'overview'
  | 'inventory'
  | 'products'
  | 'warehouses'
  | 'orders'
  | 'reservations'
  | 'shipments'
  | 'reconciliation'
  | 'events'
  | 'audit-logs'
  | 'users'
  | 'settings'
  | 'profile'
  | 'movements'
  | 'reports';

export interface NavItem {
  id: NavId;
  label: string;
  section: 'core' | 'operations' | 'system';
  badge?: string;
}

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  supportingText: string;
  iconKey: 'products' | 'total-stock' | 'available' | 'reserved' | 'orders' | 'shipments';
  trendLabel: string;
  trendPositive?: boolean;
}

export interface StockDistributionItem {
  name: string;
  units: number;
  color: string;
  percentage: number;
}

export interface WarehouseStockChartItem {
  warehouse: string;
  available: number;
  reserved: number;
}

export interface InventorySummaryData {
  totalOnHand: number;
  reservedStock: number;
  availableStock: number;
  lowStockItems: number;
  distribution: StockDistributionItem[];
  warehouseBreakdown: WarehouseStockChartItem[];
}

export interface WarehouseInfo {
  id: string;
  code: string;
  name: string;
  city: string;
  totalUnits: number;
  availableUnits: number;
  reservedUnits: number;
  capacityUnits: number;
  status: 'Operational' | 'Degraded' | 'Maintenance';
  lastSync: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Reserved'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface OrderRecord {
  id: string;
  customer: string;
  customerEmail: string;
  itemsCount: number;
  primarySku: string;
  warehouse: string;
  orderDate: string;
  amount: number;
  status: OrderStatus;
}

export type MovementType =
  | 'Stock received'
  | 'Stock reserved'
  | 'Stock shipped'
  | 'Stock adjusted'
  | 'Stock released';

export interface InventoryMovement {
  id: string;
  productName: string;
  sku: string;
  warehouse: string;
  quantityDelta: number;
  movementType: MovementType;
  timestamp: string;
  userResponsible: string;
  reference: string;
}

export type AlertSeverity = 'warning' | 'critical' | 'info' | 'healthy';

export interface SystemAlert {
  id: string;
  category:
    | 'Low-stock alerts'
    | 'Pending reconciliation approvals'
    | 'Delayed warehouse synchronization'
    | 'Failed shipment notifications'
    | 'Background worker status';
  title: string;
  description: string;
  severity: AlertSeverity;
  timestamp: string;
  metric?: string;
  acknowledged?: boolean;
}

export interface TopbarNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  severity: 'warning' | 'critical' | 'info';
}
