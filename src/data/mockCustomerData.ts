import type {
  CartItem,
  CustomerAddress,
  CustomerAvailabilityLabel,
  CustomerNotification,
  CustomerNotificationPrefs,
  CustomerReturnRequest,
} from '../types/customer';
import type { ProductWarehouseInventory } from '../types/products';
import type { WarehouseRecord } from '../types/warehouses';

export function getCustomerAvailableQuantity(
  productId: string,
  inventory: ProductWarehouseInventory[],
  warehouses: WarehouseRecord[]
): number {
  const activeWarehouseIds = new Set(
    warehouses.filter((w) => w.status === 'Active').map((w) => w.id)
  );
  return inventory
    .filter(
      (rec) => rec.productId === productId && activeWarehouseIds.has(rec.warehouseId)
    )
    .reduce((sum, rec) => sum + Math.max(0, rec.available), 0);
}

export function getCustomerAvailability(
  availableQty: number
): CustomerAvailabilityLabel {
  if (availableQty <= 0) return 'Out of Stock';
  if (availableQty < 15) return 'Limited Availability';
  return 'In Stock';
}

export const INITIAL_CUSTOMER_ADDRESSES: CustomerAddress[] = [
  {
    id: 'addr-01',
    recipientName: 'Apex Retail Receiving Desk',
    phone: '+91 98400 20001',
    addressLine1: 'Plot 42, Jubilee Hills Road No. 36',
    addressLine2: 'Suite 300, Commerce Tower',
    city: 'Hyderabad',
    state: 'Telangana',
    postalCode: '500033',
    country: 'India',
    isDefault: true,
  },
  {
    id: 'addr-02',
    recipientName: 'Apex Retail South Hub',
    phone: '+91 98400 20099',
    addressLine1: '18 Anna Salai, Guindy Industrial Estate',
    addressLine2: 'Building B',
    city: 'Chennai',
    state: 'Tamil Nadu',
    postalCode: '600032',
    country: 'India',
    isDefault: false,
  },
];

export const INITIAL_CUSTOMER_NOTIFICATIONS: CustomerNotification[] = [
  {
    id: 'cnotif-01',
    type: 'Order Placed',
    title: 'Order ORD-2026-4812 Received',
    message: 'Your order for 3 items has been received and is awaiting confirmation.',
    timestamp: '18 Dec 2026, 09:42',
    read: false,
    orderId: 'ORD-2026-4812',
  },
  {
    id: 'cnotif-02',
    type: 'Shipment Dispatched',
    title: 'Shipment SHP-2026-3021 Dispatched',
    message: 'Your shipment via BlueDart Express is currently in transit.',
    timestamp: '16 Dec 2026, 19:15',
    read: false,
    orderId: 'ORD-2026-4809',
    shipmentId: 'SHP-2026-3021',
  },
  {
    id: 'cnotif-03',
    type: 'Stock Reserved',
    title: 'Inventory Reserved for ORD-2026-4811',
    message: 'All requested units for ORD-2026-4811 have been reserved for fulfilment.',
    timestamp: '17 Dec 2026, 16:15',
    read: true,
    orderId: 'ORD-2026-4811',
  },
];

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSave<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

export const loadCustomerCart = (customerId: string): CartItem[] =>
  safeLoad(`stockflow_customer_cart_${customerId}`, []);

export const saveCustomerCart = (customerId: string, items: CartItem[]) =>
  safeSave(`stockflow_customer_cart_${customerId}`, items);

export const loadSavedForLater = (customerId: string): CartItem[] =>
  safeLoad(`stockflow_customer_saved_${customerId}`, []);

export const saveSavedForLater = (customerId: string, items: CartItem[]) =>
  safeSave(`stockflow_customer_saved_${customerId}`, items);

export const loadCustomerAddresses = (customerId: string): CustomerAddress[] =>
  safeLoad(`stockflow_customer_addresses_${customerId}`, INITIAL_CUSTOMER_ADDRESSES);

export const saveCustomerAddresses = (
  customerId: string,
  addresses: CustomerAddress[]
) => safeSave(`stockflow_customer_addresses_${customerId}`, addresses);

export const loadCustomerNotifications = (
  customerId: string
): CustomerNotification[] =>
  safeLoad(
    `stockflow_customer_notifs_${customerId}`,
    INITIAL_CUSTOMER_NOTIFICATIONS
  );

export const saveCustomerNotifications = (
  customerId: string,
  notifs: CustomerNotification[]
) => safeSave(`stockflow_customer_notifs_${customerId}`, notifs);

export const loadRecentlyViewed = (customerId: string): string[] =>
  safeLoad(`stockflow_customer_recent_${customerId}`, ['prod-1', 'prod-2', 'prod-5']);

export const saveRecentlyViewed = (customerId: string, productIds: string[]) =>
  safeSave(`stockflow_customer_recent_${customerId}`, productIds);

export const loadCustomerReturns = (
  customerId: string
): CustomerReturnRequest[] =>
  safeLoad(`stockflow_customer_returns_${customerId}`, []);

export const saveCustomerReturns = (
  customerId: string,
  returns: CustomerReturnRequest[]
) => safeSave(`stockflow_customer_returns_${customerId}`, returns);

export const loadCustomerPrefs = (
  customerId: string
): CustomerNotificationPrefs =>
  safeLoad(`stockflow_customer_prefs_${customerId}`, {
    orderUpdates: true,
    shipmentAlerts: true,
    cancellationNotices: true,
    stockBackInAlerts: false,
  });

export const saveCustomerPrefs = (
  customerId: string,
  prefs: CustomerNotificationPrefs
) => safeSave(`stockflow_customer_prefs_${customerId}`, prefs);
