import { useEffect, useMemo, useState } from 'react';
import {
  getCustomerAvailableQuantity,
  loadCustomerAddresses,
  loadCustomerCart,
  loadCustomerNotifications,
  loadCustomerPrefs,
  loadCustomerReturns,
  loadRecentlyViewed,
  loadSavedForLater,
  saveCustomerAddresses,
  saveCustomerCart,
  saveCustomerNotifications,
  saveCustomerPrefs,
  saveCustomerReturns,
  saveRecentlyViewed,
  saveSavedForLater,
} from '../../data/mockCustomerData';
import { PRODUCT_UNIT_PRICES } from '../../data/mockOrdersData';
import { INITIAL_PRODUCTS } from '../../data/mockProductsData';
import type { AuditCategory, AuditResult } from '../../types/audit';
import type { DemoSessionUser } from '../../types/auth';
import type {
  CartItem,
  CustomerAddress,
  CustomerFeedbackItem,
  CustomerNavId,
  CustomerNotification,
  CustomerNotificationPrefs,
  CustomerReturnRequest,
} from '../../types/customer';
import type {
  ManagedOrder,
  ManagedOrderStatus,
  OrderWarehouseAllocation,
} from '../../types/orders';
import type { Product, ProductWarehouseInventory } from '../../types/products';
import type { StockReservation } from '../../types/reservations';
import type { ShipmentRecord } from '../../types/shipments';
import type { WarehouseRecord } from '../../types/warehouses';
import {
  useCustomerPortalSync,
  type SaasCustomerComplaint,
} from '../../hooks/useCustomerPortalSync';
import { CustomerLayout } from './CustomerLayout';
import { CustomerPortalRoutes } from './CustomerPortalRoutes';
import {
  buildCustomerOrderAndReservation,
  parseCustomerRoute,
} from './customerOrderBuilder';
import { CustomerPageTransition } from './MotionPrimitives';

interface CustomerPortalProps {
  currentUser: DemoSessionUser;
  pathname: string;
  onNavigatePath: (path: string) => void;
  onLogout: () => void;
  onUpdateUserProfile: (data: {
    name: string;
    email: string;
    phone: string;
  }) => void;
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  orders: ManagedOrder[];
  onOrdersChange: React.Dispatch<React.SetStateAction<ManagedOrder[]>>;
  onReservationsChange: React.Dispatch<
    React.SetStateAction<StockReservation[]>
  >;
  shipments: ShipmentRecord[];
  onReserveStock: (allocations: OrderWarehouseAllocation[]) => void;
  onReleaseStock: (allocations: OrderWarehouseAllocation[]) => void;
  onLogAudit: (params: {
    action: string;
    category: AuditCategory;
    module: string;
    entityId: string;
    description: string;
    result?: AuditResult;
    reason?: string;
  }) => void;
  onNotify: (msg: string) => void;
}

export function CustomerPortal({
  currentUser,
  pathname,
  onNavigatePath,
  onLogout,
  onUpdateUserProfile,
  inventory,
  warehouses,
  orders,
  onOrdersChange,
  onReservationsChange,
  shipments,
  onReserveStock,
  onReleaseStock,
  onLogAudit,
  onNotify,
}: CustomerPortalProps) {
  const sync = useCustomerPortalSync(currentUser);
  const activeProducts = sync.saasProducts.length > 0 ? sync.saasProducts : INITIAL_PRODUCTS;
  const activeInventory = sync.saasInventory.length > 0 ? sync.saasInventory : inventory;
  const activeWarehouses = sync.saasWarehouses.length > 0 ? sync.saasWarehouses : warehouses;
  const activeOrders = sync.saasOrders.length > 0 ? sync.saasOrders : orders;
  const [complaints, setComplaints] = useState<SaasCustomerComplaint[]>([]);
  const [feedback, setFeedback] = useState<CustomerFeedbackItem[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [phone, setPhone] = useState('+91 98400 20001');
  const [ordersFilter, setOrdersFilter] = useState<'All' | ManagedOrderStatus>(
    'All'
  );

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadCustomerCart(currentUser.id)
  );
  const [savedForLater, setSavedForLater] = useState<CartItem[]>(() =>
    loadSavedForLater(currentUser.id)
  );
  const [addresses, setAddresses] = useState<CustomerAddress[]>(() =>
    loadCustomerAddresses(currentUser.id)
  );
  const [notifications, setNotifications] = useState<CustomerNotification[]>(
    () => loadCustomerNotifications(currentUser.id)
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    loadRecentlyViewed(currentUser.id)
  );
  const [returns, setReturns] = useState<CustomerReturnRequest[]>(() =>
    loadCustomerReturns(currentUser.id)
  );
  const [prefs, setPrefs] = useState<CustomerNotificationPrefs>(() =>
    loadCustomerPrefs(currentUser.id)
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(
        `stockflow_customer_wishlist_${currentUser.id}`
      );
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (sync.initialAddresses) setAddresses(sync.initialAddresses);
    if (sync.initialWishlist) setWishlistIds(sync.initialWishlist);
    if (sync.initialReturns) setReturns(sync.initialReturns);
    if (sync.initialComplaints) setComplaints(sync.initialComplaints);
    if (sync.initialFeedback) setFeedback(sync.initialFeedback);
    if (sync.initialPrefs) setPrefs(sync.initialPrefs);
    if (sync.initialProfile?.phone) setPhone(sync.initialProfile.phone);
    if (sync.initialNotifs) setNotifications(sync.initialNotifs);
  }, [
    sync.initialAddresses,
    sync.initialWishlist,
    sync.initialReturns,
    sync.initialComplaints,
    sync.initialFeedback,
    sync.initialPrefs,
    sync.initialProfile,
    sync.initialNotifs,
  ]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        `stockflow_customer_wishlist_${currentUser.id}`,
        JSON.stringify(wishlistIds)
      );
    } catch {
      // Ignore storage errors
    }
    if (sync.loaded) {
      void sync.postCustomerAction({ action: 'saveWishlist', wishlistIds }).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.id, wishlistIds]);

  useEffect(() => {
    saveCustomerCart(currentUser.id, cart);
    if (sync.loaded) sync.syncCart(cart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.id, cart]);
  useEffect(() => saveSavedForLater(currentUser.id, savedForLater), [currentUser.id, savedForLater]);
  useEffect(() => {
    saveCustomerAddresses(currentUser.id, addresses);
    if (sync.loaded) void sync.postCustomerAction({ action: 'saveAddresses', addresses }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.id, addresses]);
  useEffect(() => saveCustomerNotifications(currentUser.id, notifications), [currentUser.id, notifications]);
  useEffect(() => saveRecentlyViewed(currentUser.id, recentlyViewedIds), [currentUser.id, recentlyViewedIds]);
  useEffect(() => saveCustomerReturns(currentUser.id, returns), [currentUser.id, returns]);
  useEffect(() => {
    saveCustomerPrefs(currentUser.id, prefs);
    if (sync.loaded) void sync.postCustomerAction({ action: 'savePrefs', prefs }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.id, prefs]);

  const routeView = parseCustomerRoute(pathname);
  const activeNav: CustomerNavId =
    routeView.page === 'product-detail'
      ? 'products'
      : routeView.page === 'checkout'
        ? 'cart'
        : routeView.page === 'order-detail'
          ? 'orders'
          : routeView.page === 'shipment-detail'
            ? 'shipments'
            : routeView.page;

  const customerOrders = useMemo(
    () => activeOrders.filter((o) => o.customer.customerId === currentUser.id || o.customer.email.toLowerCase() === currentUser.email.toLowerCase()),
    [activeOrders, currentUser.id, currentUser.email]
  );
  const customerOrderIds = useMemo(() => new Set(customerOrders.map((o) => o.id)), [customerOrders]);

  const customerShipments = useMemo(() => {
    const local = shipments.filter((s) => customerOrderIds.has(s.orderId));
    if (sync.saasShipments.length === 0) return local;
    const seen = new Set(sync.saasShipments.map((s) => s.orderId));
    return [...sync.saasShipments, ...local.filter((s) => !seen.has(s.orderId))];
  }, [shipments, customerOrderIds, sync.saasShipments]);

  const pushNotification = (notif: Omit<CustomerNotification, 'id' | 'timestamp' | 'read'>) => {
    const now = new Date();
    const timestamp = `${now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${now.toTimeString().slice(0, 5)}`;
    setNotifications((prev) => [{ id: `cnotif-${Date.now()}`, timestamp, read: false, ...notif }, ...prev]);
  };
  const navigateCustomer = (nav: CustomerNavId) => onNavigatePath(`/customer/${nav}`);
  const handleViewProduct = (productId: string) => {
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
    onNavigatePath(`/customer/products/${productId}`);
  };

  const handleAddToCart = (product: Product, qty = 1) => {
    if (product.status !== 'Active') {
      onNotify('Inactive products cannot be added to cart.');
      return;
    }
    const available = getCustomerAvailableQuantity(
      product.id,
      activeInventory,
      activeWarehouses
    );
    if (available <= 0) {
      onNotify(`${product.name} is currently out of stock.`);
      return;
    }
    const existing = cart.find((c) => c.productId === product.id);
    const desiredQty = (existing?.quantity ?? 0) + qty;
    if (desiredQty > available) {
      onNotify(
        `Cannot add ${qty} more of ${product.name}: cart already holds the maximum available quantity.`
      );
      return;
    }
    setCart((prev) =>
      existing
        ? prev.map((c) =>
            c.productId === product.id ? { ...c, quantity: desiredQty } : c
          )
        : [
            ...prev,
            {
              productId: product.id,
              sku: product.sku,
              productName: product.name,
              imageUrl: product.imageUrl,
              unitPrice:
                sync.getItemMeta(product.id)?.unitPrice ??
                PRODUCT_UNIT_PRICES[product.id] ??
                0,
              quantity: desiredQty,
            },
          ]
    );
    onNotify(`Added ${qty} × ${product.name} to cart.`);
  };

  const handlePlaceOrder = (params: {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    address: CustomerAddress;
    cart: CartItem[];
  }): { ok: true; order: ManagedOrder } | { ok: false; reason: string } => {
    const result = buildCustomerOrderAndReservation({
      currentUser,
      existingOrderCount: activeOrders.length,
      ...params,
      inventory: activeInventory,
      warehouses: activeWarehouses,
    });
    if (!result.ok) return result;

    const firstMeta = sync.getItemMeta(params.cart[0]?.productId ?? '');
    if (firstMeta) {
      void sync
        .postCustomerAction({
          action: 'placeOrder',
          tenantId: firstMeta.tenantId,
          warehouseId: firstMeta.warehouseId,
          idempotencyKey: result.order.id,
          items: params.cart.map((c) => ({ sku: c.sku, qty: c.quantity })),
        })
        .catch(() => {});
    }

    onReserveStock(result.allocations);
    onOrdersChange((prev) => [result.order, ...prev]);
    onReservationsChange((prev) => [result.reservation, ...prev]);
    onLogAudit({
      action: 'Order Created',
      category: 'Orders',
      module: 'Customer Portal',
      entityId: result.order.id,
      description: `Customer ${params.contactName} placed order ${result.order.id} (${result.totalQuantity} units).`,
    });
    pushNotification({
      type: 'Order Placed',
      title: `Order ${result.order.id} Placed`,
      message: `Your order for ${result.totalQuantity} unit(s) has been confirmed and stock is reserved.`,
      orderId: result.order.id,
    });
    setCart([]);
    onNotify(`Order ${result.order.id} placed and inventory reserved.`);
    return { ok: true, order: result.order };
  };

  const handleCancelOrder = (
    orderId: string,
    reason: string,
    remarks: string
  ) => {
    const target = activeOrders.find((o) => o.id === orderId);
    if (!target) return;
    if (orderId.startsWith('CORD-')) {
      void sync.postCustomerAction({ action: 'cancelOrder', orderId }).catch(() => {});
    }
    const unshippedAllocations = target.allocations
      .filter((a) => a.reservedQty - a.shippedQty > 0)
      .map((a) => ({ ...a, reservedQty: a.reservedQty - a.shippedQty }));
    if (unshippedAllocations.length > 0) onReleaseStock(unshippedAllocations);

    onOrdersChange((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const hasShipped = o.items.some((i) => i.shippedQty > 0);
        return {
          ...o,
          status: hasShipped ? 'Shipped' : 'Cancelled',
          customerNotes: `Cancelled: ${reason}${remarks ? ` (${remarks})` : ''}`,
        };
      })
    );
    onReservationsChange((prev) =>
      prev.map((r) =>
        r.orderId === orderId && r.status === 'Active'
          ? { ...r, status: 'Released' }
          : r
      )
    );
    pushNotification({
      type: 'Cancellation Updated',
      title: `Order ${orderId} Cancellation Processed`,
      message: `Eligible unshipped units were cancelled (${reason}).`,
      orderId,
    });
    onLogAudit({
      action: 'Order Cancelled',
      category: 'Orders',
      module: 'Customer Portal',
      entityId: orderId,
      description: `Customer cancelled unshipped remainder of ${orderId}: ${reason}`,
    });
    onNotify(`Order ${orderId} cancellation processed.`);
  };

  const handleReorder = (order: ManagedOrder) => {
    let added = 0;
    for (const item of order.items) {
      const prod = activeProducts.find((p) => p.id === item.productId || p.sku === item.sku);
      if (prod && prod.status === 'Active') {
        handleAddToCart(prod, item.requestedQty);
        added += 1;
      }
    }
    if (added > 0) navigateCustomer('cart');
    else onNotify('None of the items from that order are currently active.');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);

  return (
    <CustomerLayout
      currentUser={currentUser}
      activeNav={activeNav}
      cartCount={cartCount}
      unreadNotifications={unreadCount}
      notifications={notifications}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onSelectNav={navigateCustomer}
      onLogout={onLogout}
    >
      <CustomerPageTransition routeKey={pathname}>
        <CustomerPortalRoutes
          routeView={routeView}
          currentUser={currentUser}
          customerOrders={customerOrders}
          customerShipments={customerShipments}
          notifications={notifications}
          products={activeProducts}
          inventory={activeInventory}
          warehouses={activeWarehouses}
          recentlyViewedIds={recentlyViewedIds}
          savedForLater={savedForLater}
          wishlistIds={wishlistIds}
          cart={cart}
          addresses={addresses}
          returns={returns}
          complaints={complaints}
          feedback={feedback}
          prefs={prefs}
          searchQuery={searchQuery}
          ordersFilter={ordersFilter}
          phone={phone}
          onSetOrdersFilter={setOrdersFilter}
          onNavigateCustomer={navigateCustomer}
          onNavigatePath={onNavigatePath}
          onViewProduct={handleViewProduct}
          onAddToCart={handleAddToCart}
          onSetWishlistIds={setWishlistIds}
          onSetCart={setCart}
          onSetSavedForLater={setSavedForLater}
          onSetAddresses={setAddresses}
          onSetNotifications={setNotifications}
          onSetReturns={setReturns}
          onSetPrefs={setPrefs}
          onSetPhone={setPhone}
          onUpdateUserProfile={(data) => {
            void sync
              .postCustomerAction({
                action: 'saveProfile',
                profile: { fullName: data.name, phone: data.phone },
              })
              .catch(() => {});
            onUpdateUserProfile(data);
          }}
          onPlaceOrder={handlePlaceOrder}
          onCancelOrder={handleCancelOrder}
          onReorder={handleReorder}
          onSubmitFeedback={async (item) => {
            const res = (await sync.postCustomerAction({
              action: 'submitFeedback',
              feedbackItem: item,
            })) as { feedback?: CustomerFeedbackItem[] };
            if (Array.isArray(res.feedback)) setFeedback(res.feedback);
            else setFeedback((prev) => [item, ...prev]);
            onNotify('Thank you! Your feedback has been recorded.');
          }}
          onSubmitComplaint={async (payload) => {
            const res = (await sync.postCustomerAction({
              action: 'submitComplaint',
              complaint: payload,
            })) as { complaints?: SaasCustomerComplaint[] };
            if (Array.isArray(res.complaints)) setComplaints(res.complaints);
            onNotify('Support ticket submitted.');
          }}
          onSubmitReturnPersist={async (req) => {
            setReturns((prev) => [req, ...prev]);
            await sync
              .postCustomerAction({ action: 'submitReturn', returnRequest: req })
              .catch(() => {});
            onNotify(`Return request ${req.id} submitted for review.`);
          }}
          onPushNotification={pushNotification}
          onNotify={onNotify}
          onLogout={onLogout}
        />
      </CustomerPageTransition>
    </CustomerLayout>
  );
}
