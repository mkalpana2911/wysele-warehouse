'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '../api/stockflowApi';
import type { DemoSessionUser } from '../types/auth';
import type {
  CartItem,
  CustomerAddress,
  CustomerFeedbackItem,
  CustomerNotification,
  CustomerNotificationPrefs,
  CustomerReturnRequest,
} from '../types/customer';
import type { ManagedOrder } from '../types/orders';
import type { Product, ProductWarehouseInventory } from '../types/products';
import type { ShipmentRecord } from '../types/shipments';
import type { WarehouseRecord } from '../types/warehouses';

interface SaasCatalogueItem {
  id: string;
  tenantId: string;
  warehouseId: string;
  warehouseName: string;
  warehouseCode: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  description: string;
  unitPrice: number;
  available: number;
  onHand: number;
  inStock: boolean;
}

interface SaasCustomerOrder {
  id: string;
  customerId: string;
  customerEmail: string;
  tenantId: string;
  warehouseId: string;
  items: Array<{ sku: string; productName: string; qty: number; unitPrice: number }>;
  totalAmount: number;
  status: string;
  createdAt: string;
}

interface SaasShipmentItem {
  id: string;
  orderId: string;
  warehouseId: string;
  warehouseName: string;
  carrier: string;
  trackingNumber: string;
  status: string;
  dispatchDate: string;
  expectedDelivery: string;
  itemsCount: number;
}

export interface SaasCustomerComplaint {
  id: string;
  subject: string;
  category: string;
  orderRef?: string;
  message: string;
  status: string;
  createdAt: string;
  reply?: string;
}

interface CustomerApiResponse {
  ok: boolean;
  catalogue: SaasCatalogueItem[];
  orders: SaasCustomerOrder[];
  shipments?: SaasShipmentItem[];
  cart: Array<{ productId: string; sku: string; tenantId: string; warehouseId: string; quantity: number }>;
  wishlistIds: string[];
  addresses: CustomerAddress[];
  returns: CustomerReturnRequest[];
  complaints?: SaasCustomerComplaint[];
  feedback?: CustomerFeedbackItem[];
  prefs?: CustomerNotificationPrefs | null;
  profile?: {
    fullName?: string;
    email?: string;
    phone?: string;
    companyName?: string;
    city?: string;
  };
  notifications: CustomerNotification[];
}

export function useCustomerPortalSync(currentUser: DemoSessionUser) {
  const [loaded, setLoaded] = useState(false);
  const [saasCatalogue, setSaasCatalogue] = useState<SaasCatalogueItem[]>([]);
  const [saasProducts, setSaasProducts] = useState<Product[]>([]);
  const [saasInventory, setSaasInventory] = useState<ProductWarehouseInventory[]>([]);
  const [saasWarehouses, setSaasWarehouses] = useState<WarehouseRecord[]>([]);
  const [saasOrders, setSaasOrders] = useState<ManagedOrder[]>([]);
  const [saasShipments, setSaasShipments] = useState<ShipmentRecord[]>([]);
  const [initialAddresses, setInitialAddresses] = useState<CustomerAddress[] | null>(null);
  const [initialWishlist, setInitialWishlist] = useState<string[] | null>(null);
  const [initialReturns, setInitialReturns] = useState<CustomerReturnRequest[] | null>(null);
  const [initialComplaints, setInitialComplaints] = useState<SaasCustomerComplaint[] | null>(null);
  const [initialFeedback, setInitialFeedback] = useState<CustomerFeedbackItem[] | null>(null);
  const [initialPrefs, setInitialPrefs] = useState<CustomerNotificationPrefs | null>(null);
  const [initialProfile, setInitialProfile] = useState<CustomerApiResponse['profile'] | null>(null);
  const [initialNotifs, setInitialNotifs] = useState<CustomerNotification[] | null>(null);

  const refreshCustomer = () => {
    apiRequest<CustomerApiResponse>('/api/saas/customer')
      .then((res) => {
        if (!res.ok) return;
        setSaasCatalogue(res.catalogue);

        const whMap = new Map<string, WarehouseRecord>();
        const prodList: Product[] = [];
        const invList: ProductWarehouseInventory[] = [];

        for (const item of res.catalogue) {
          if (!whMap.has(item.warehouseId)) {
            whMap.set(item.warehouseId, {
              id: item.warehouseId,
              name: item.warehouseName,
              code: item.warehouseCode,
              type: 'Distribution Hub',
              description: 'WareFlow Distribution Hub',
              addressLine1: 'Logistics Park',
              addressLine2: '',
              city: 'Hyderabad',
              state: 'Telangana',
              country: 'India',
              postalCode: '500081',
              manager: 'Warehouse Manager',
              contactPerson: 'Warehouse Manager',
              contactNumber: '+91 98490 00000',
              email: 'warehouse@wareflow.io',
              capacityUnits: 10000,
              capacityUnit: 'Units',
              operatingHours: '08:00 - 20:00',
              status: 'Active',
              totalUnits: 0,
              availableUnits: 0,
              reservedUnits: 0,
              activeOrders: 0,
              pendingShipments: 0,
              createdDate: '2026-01-01',
              lastSync: 'Today',
            });
          }

          prodList.push({
            id: item.id,
            sku: item.sku,
            name: item.name,
            categoryId: item.category,
            brand: 'WareFlow Verified',
            description: item.description,
            modelNumber: item.sku,
            manufacturer: 'Enterprise OEM',
            unitOfMeasurement: 'Unit',
            weight: '1.5 kg',
            dimensions: '35 × 25 × 5 cm',
            barcode: item.barcode,
            reorderLevel: 10,
            minStockLevel: 5,
            maxStockLevel: 500,
            trackInventory: true,
            status: 'Active',
            imageUrl: '/images/wareflow-hero-warehouse.jpg',
            createdDate: '2026-01-01',
          });

          invList.push({
            id: `PINV-${item.id}`,
            productId: item.id,
            sku: item.sku,
            warehouseId: item.warehouseId,
            warehouseName: item.warehouseName,
            city: 'Hyderabad',
            onHand: item.onHand,
            reserved: Math.max(0, item.onHand - item.available),
            available: item.available,
            binLocation: 'A-01-B1',
            lastUpdated: 'Today',
          });
        }

        setSaasProducts(prodList);
        setSaasInventory(invList);
        setSaasWarehouses(Array.from(whMap.values()));

        const mappedOrders: ManagedOrder[] = res.orders.map((o) => {
          const subtotal = o.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
          const tax = Math.round(subtotal * 0.18);
          const shippingCharges = subtotal >= 50000 ? 0 : 499;
          return {
            id: o.id,
            orderDate: o.createdAt,
            orderDateIso: o.createdAt.slice(0, 10),
            status: (o.status === 'Confirmed'
              ? 'Reserved'
              : o.status === 'Cancelled'
                ? 'Cancelled'
                : o.status === 'Delivered'
                  ? 'Delivered'
                  : o.status === 'Shipped'
                    ? 'Shipped'
                    : 'Processing') as ManagedOrder['status'],
            paymentStatus: 'Pending',
            subtotal,
            tax,
            shippingCharges,
            totalAmount: o.totalAmount || subtotal + tax + shippingCharges,
            customerNotes: '',
            internalNotes: '',
            customer: {
              customerId: currentUser.id,
              name: currentUser.name,
              email: currentUser.email,
              phone: '+91 98000 00000',
              deliveryAddress: 'Registered Customer Address',
            },
            items: o.items.map((it, idx) => {
              const catMatch = res.catalogue.find(
                (c) => c.sku === it.sku && c.warehouseId === o.warehouseId
              );
              const pid = catMatch?.id ?? it.sku;
              return {
                id: `ITEM-${o.id}-${idx + 1}`,
                productId: pid,
                productName: it.productName,
                sku: it.sku,
                requestedQty: it.qty,
                reservedQty: o.status === 'Cancelled' ? 0 : it.qty,
                shippedQty: o.status === 'Shipped' || o.status === 'Delivered' ? it.qty : 0,
                unitPrice: it.unitPrice,
              };
            }),
            allocations: o.items.map((it, idx) => {
              const catMatch = res.catalogue.find(
                (c) => c.sku === it.sku && c.warehouseId === o.warehouseId
              );
              const pid = catMatch?.id ?? it.sku;
              return {
                id: `ALLOC-${o.id}-${idx + 1}`,
                warehouseId: o.warehouseId,
                warehouseName: whMap.get(o.warehouseId)?.name ?? o.warehouseId,
                productId: pid,
                productName: it.productName,
                sku: it.sku,
                allocatedQty: it.qty,
                reservedQty: o.status === 'Cancelled' ? 0 : it.qty,
                shippedQty: o.status === 'Shipped' || o.status === 'Delivered' ? it.qty : 0,
                status: o.status === 'Cancelled' ? 'Released' : 'Reserved',
              };
            }),
            timeline: [
              { key: 'created', label: 'Order Placed', completed: true, timestamp: o.createdAt },
              { key: 'validated', label: 'Order Confirmed', completed: o.status !== 'Cancelled', timestamp: o.createdAt },
              { key: 'reserved', label: 'Stock Reserved', completed: o.status !== 'Cancelled', timestamp: o.createdAt },
              { key: 'processing', label: 'Picking & Packing', completed: ['Packed', 'Shipped', 'Delivered'].includes(o.status) },
              { key: 'shipment_created', label: 'Ready for Dispatch', completed: ['Packed', 'Shipped', 'Delivered'].includes(o.status) },
              { key: 'dispatched', label: 'Shipped', completed: ['Shipped', 'Delivered'].includes(o.status) },
              { key: 'delivered', label: 'Delivered', completed: o.status === 'Delivered' },
            ],
          };
        });

        const mappedShipments: ShipmentRecord[] = (res.shipments ?? []).map((s) => {
          const matchingOrder = mappedOrders.find((o) => o.id === s.orderId);
          const shpStatus: ShipmentRecord['status'] =
            s.status === 'Delivered'
              ? 'Delivered'
              : s.status === 'In Transit' || s.status === 'Shipped'
                ? 'In Transit'
                : s.status === 'Ready for Dispatch'
                  ? 'Ready to Ship'
                  : 'Pending Dispatch';
          const items = (matchingOrder?.items ?? []).map((it, idx) => ({
            id: `SITEM-${s.id}-${idx + 1}`,
            productId: it.productId,
            productName: it.productName,
            sku: it.sku,
            reservedQty: it.reservedQty,
            shippedQty: shpStatus === 'In Transit' || shpStatus === 'Delivered' ? it.reservedQty : 0,
            remainingQty: shpStatus === 'In Transit' || shpStatus === 'Delivered' ? 0 : it.reservedQty,
          }));
          return {
            id: s.id,
            orderId: s.orderId,
            customerName: currentUser.name,
            customerAddress: res.profile?.city ?? 'Registered Customer Address',
            warehouseId: s.warehouseId,
            warehouseName: s.warehouseName,
            items,
            totalQuantity: s.itemsCount,
            createdDate: s.dispatchDate,
            createdDateIso: s.dispatchDate.slice(0, 10),
            dispatchDate: s.dispatchDate,
            expectedDeliveryDate: s.expectedDelivery,
            status: shpStatus,
            stockDeducted: shpStatus === 'In Transit' || shpStatus === 'Delivered',
            tracking: {
              trackingNumber: s.trackingNumber,
              carrierName: s.carrier,
              currentLocation: shpStatus === 'Delivered' ? 'Customer Destination' : s.warehouseName,
              deliveryStatus: s.status,
            },
            timeline: [
              {
                id: `TL-${s.id}-1`,
                event: 'Shipment created',
                description: `Allocated at ${s.warehouseName}`,
                timestamp: s.dispatchDate,
                actor: 'Warehouse System',
              },
              ...(shpStatus === 'Delivered'
                ? [
                    {
                      id: `TL-${s.id}-2`,
                      event: 'Shipment delivered' as const,
                      description: 'Delivered to customer destination',
                      timestamp: s.expectedDelivery,
                      actor: s.carrier,
                    },
                  ]
                : []),
            ],
          };
        });

        setSaasOrders(mappedOrders);
        setSaasShipments(mappedShipments);
        if (res.addresses?.length) setInitialAddresses(res.addresses);
        if (res.wishlistIds?.length) setInitialWishlist(res.wishlistIds);
        if (res.returns?.length) setInitialReturns(res.returns);
        if (res.complaints?.length) setInitialComplaints(res.complaints);
        if (res.feedback?.length) setInitialFeedback(res.feedback);
        if (res.prefs) setInitialPrefs(res.prefs);
        if (res.profile) setInitialProfile(res.profile);
        if (res.notifications?.length) setInitialNotifs(res.notifications);
        setLoaded(true);
      })
      .catch(() => {
        setLoaded(true);
      });
  };

  useEffect(() => {
    refreshCustomer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.id]);

  const postCustomerAction = async (payload: Record<string, unknown>) => {
    const res = await apiRequest<{ ok: boolean; order?: SaasCustomerOrder; error?: string }>(
      '/api/saas/customer',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    refreshCustomer();
    return res;
  };

  const getItemMeta = (productId: string) =>
    saasCatalogue.find((c) => c.id === productId || c.sku === productId);

  const syncCart = (cart: CartItem[]) => {
    const mapped = cart.map((c) => {
      const meta = getItemMeta(c.productId);
      return {
        productId: c.productId,
        sku: c.sku,
        tenantId: meta?.tenantId ?? '',
        warehouseId: meta?.warehouseId ?? '',
        quantity: c.quantity,
      };
    });
    void apiRequest('/api/saas/customer', {
      method: 'POST',
      body: JSON.stringify({ action: 'saveCart', cart: mapped }),
    }).catch(() => {});
  };

  return {
    loaded,
    saasCatalogue,
    saasProducts,
    saasInventory,
    saasWarehouses,
    saasOrders,
    saasShipments,
    initialAddresses,
    initialWishlist,
    initialReturns,
    initialComplaints,
    initialFeedback,
    initialPrefs,
    initialProfile,
    initialNotifs,
    postCustomerAction,
    getItemMeta,
    syncCart,
    refreshCustomer,
  };
}
