import React from 'react';
import type { SaasCustomerComplaint } from '../../hooks/useCustomerPortalSync';
import type { DemoSessionUser } from '../../types/auth';
import type {
  CartItem,
  CustomerAddress,
  CustomerFeedbackItem,
  CustomerNavId,
  CustomerNotification,
  CustomerNotificationPrefs,
  CustomerReturnRequest,
  CustomerSubView,
} from '../../types/customer';
import type { ManagedOrder, ManagedOrderStatus } from '../../types/orders';
import type { Product, ProductWarehouseInventory } from '../../types/products';
import type { ShipmentRecord } from '../../types/shipments';
import type { WarehouseRecord } from '../../types/warehouses';
import {
  CustomerAddressesPage,
  CustomerNotificationsPage,
  CustomerProfilePage,
  CustomerSettingsPage,
} from './CustomerAccountPages';
import { CustomerCart } from './CustomerCart';
import { CustomerCatalogue } from './CustomerCatalogue';
import { CustomerCheckout } from './CustomerCheckout';
import { CustomerDashboard } from './CustomerDashboard';
import {
  CustomerBillingView,
  CustomerFeedbackView,
  CustomerReturnsView,
} from './CustomerFinanceAndFeedbackViews';
import { CustomerOrderDetails } from './CustomerOrderDetails';
import { CustomerOrders } from './CustomerOrders';
import { CustomerProductDetails } from './CustomerProductDetails';
import {
  CustomerSavedItemsPage,
  CustomerSupportPage,
} from './CustomerSavedAndSupport';
import { CustomerShipments } from './CustomerShipments';

interface CustomerPortalRoutesProps {
  routeView: CustomerSubView;
  currentUser: DemoSessionUser;
  customerOrders: ManagedOrder[];
  customerShipments: ShipmentRecord[];
  notifications: CustomerNotification[];
  products: Product[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  recentlyViewedIds: string[];
  savedForLater: CartItem[];
  wishlistIds: string[];
  cart: CartItem[];
  addresses: CustomerAddress[];
  returns: CustomerReturnRequest[];
  complaints: SaasCustomerComplaint[];
  feedback: CustomerFeedbackItem[];
  prefs: CustomerNotificationPrefs;
  searchQuery: string;
  ordersFilter: 'All' | ManagedOrderStatus;
  phone: string;
  onSetOrdersFilter: (s: 'All' | ManagedOrderStatus) => void;
  onNavigateCustomer: (nav: CustomerNavId) => void;
  onNavigatePath: (path: string) => void;
  onViewProduct: (productId: string) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onSetWishlistIds: React.Dispatch<React.SetStateAction<string[]>>;
  onSetCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onSetSavedForLater: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onSetAddresses: React.Dispatch<React.SetStateAction<CustomerAddress[]>>;
  onSetNotifications: React.Dispatch<
    React.SetStateAction<CustomerNotification[]>
  >;
  onSetReturns: React.Dispatch<React.SetStateAction<CustomerReturnRequest[]>>;
  onSetPrefs: React.Dispatch<React.SetStateAction<CustomerNotificationPrefs>>;
  onSetPhone: (p: string) => void;
  onUpdateUserProfile: (data: {
    name: string;
    email: string;
    phone: string;
  }) => void;
  onPlaceOrder: (params: {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    address: CustomerAddress;
    cart: CartItem[];
  }) => { ok: true; order: ManagedOrder } | { ok: false; reason: string };
  onCancelOrder: (orderId: string, reason: string, remarks: string) => void;
  onReorder: (order: ManagedOrder) => void;
  onSubmitFeedback: (item: CustomerFeedbackItem) => Promise<void>;
  onSubmitComplaint: (payload: {
    subject: string;
    category: string;
    orderRef?: string;
    message: string;
  }) => Promise<void>;
  onSubmitReturnPersist: (req: CustomerReturnRequest) => Promise<void>;
  onPushNotification: (
    notif: Omit<CustomerNotification, 'id' | 'timestamp' | 'read'>
  ) => void;
  onNotify: (msg: string) => void;
  onLogout: () => void;
}

export function CustomerPortalRoutes(props: CustomerPortalRoutesProps) {
  const {
    routeView,
    currentUser,
    customerOrders,
    customerShipments,
    notifications,
    products,
    inventory,
    warehouses,
    recentlyViewedIds,
    savedForLater,
    wishlistIds,
    cart,
    addresses,
    returns,
    complaints,
    feedback,
    prefs,
    searchQuery,
    ordersFilter,
    phone,
    onSetOrdersFilter,
    onNavigateCustomer,
    onNavigatePath,
    onViewProduct,
    onAddToCart,
    onSetWishlistIds,
    onSetCart,
    onSetSavedForLater,
    onSetAddresses,
    onSetNotifications,
    onSetReturns,
    onSetPrefs,
    onSetPhone,
    onUpdateUserProfile,
    onPlaceOrder,
    onCancelOrder,
    onReorder,
    onSubmitFeedback,
    onSubmitComplaint,
    onSubmitReturnPersist,
    onPushNotification,
    onNotify,
    onLogout,
  } = props;

  return (
    <>
      {routeView.page === 'dashboard' && (
        <CustomerDashboard
          currentUser={currentUser}
          orders={customerOrders}
          shipments={customerShipments}
          notifications={notifications}
          products={products}
          inventory={inventory}
          warehouses={warehouses}
          recentlyViewedIds={recentlyViewedIds}
          savedForLater={savedForLater}
          wishlistIds={wishlistIds}
          onNavigate={(nav) => { if (nav === 'orders') onSetOrdersFilter('All'); onNavigateCustomer(nav); }}
          onFilterOrders={(status) => { onSetOrdersFilter(status); onNavigateCustomer('orders'); }}
          onViewProduct={onViewProduct}
          onViewOrder={(oid) => onNavigatePath(`/customer/orders/${oid}`)}
          onViewShipment={(sid) => onNavigatePath(`/customer/shipments/${sid}`)}
          onAddToCart={(p) => onAddToCart(p, 1)}
        />
      )}

      {routeView.page === 'products' && (
        <CustomerCatalogue
          products={products}
          inventory={inventory}
          warehouses={warehouses}
          globalSearch={searchQuery}
          wishlistIds={wishlistIds}
          onToggleWishlist={(pid) =>
            onSetWishlistIds((prev) =>
              prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid]
            )
          }
          onViewDetails={onViewProduct}
          onAddToCart={(p) => onAddToCart(p, 1)}
        />
      )}

      {routeView.page === 'product-detail' &&
        (() => {
          const prod = products.find(
            (p) => p.id === routeView.productId && p.status === 'Active'
          );
          if (!prod) {
            return (
              <div className="rounded-xl border border-[#EDE3D4] bg-white p-8 text-center text-xs">
                Product not found or inactive.{' '}
                <button
                  type="button"
                  onClick={() => onNavigateCustomer('products')}
                  className="cursor-pointer font-semibold text-[#8A611E] underline"
                >
                  Back to Catalogue
                </button>
              </div>
            );
          }
          return (
            <CustomerProductDetails
              product={prod}
              allProducts={products}
              inventory={inventory}
              warehouses={warehouses}
              onBack={() => onNavigateCustomer('products')}
              onAddToCart={(p, q) => onAddToCart(p, q)}
              onBuyNow={(p, q) => {
                onAddToCart(p, q);
                onNavigatePath('/customer/checkout');
              }}
              onSelectRelated={onViewProduct}
            />
          );
        })()}

      {routeView.page === 'cart' && (
        <CustomerCart
          cart={cart}
          savedForLater={savedForLater}
          inventory={inventory}
          warehouses={warehouses}
          onUpdateQuantity={(pid, qty) =>
            onSetCart((prev) =>
              prev.map((c) => (c.productId === pid ? { ...c, quantity: qty } : c))
            )
          }
          onRemoveItem={(pid) => {
            onSetCart((prev) => prev.filter((c) => c.productId !== pid));
            onNotify('Item removed from cart.');
          }}
          onSaveForLater={(pid) => {
            const target = cart.find((c) => c.productId === pid);
            if (!target) return;
            onSetCart((prev) => prev.filter((c) => c.productId !== pid));
            onSetSavedForLater((prev) =>
              prev.some((s) => s.productId === pid) ? prev : [target, ...prev]
            );
            onNotify(`${target.productName} saved for later.`);
          }}
          onMoveToCart={(pid) => {
            const target = savedForLater.find((s) => s.productId === pid);
            if (!target) return;
            const prod = products.find((p) => p.id === pid);
            if (prod) onAddToCart(prod, target.quantity);
            onSetSavedForLater((prev) =>
              prev.filter((s) => s.productId !== pid)
            );
          }}
          onRemoveSaved={(pid) =>
            onSetSavedForLater((prev) =>
              prev.filter((s) => s.productId !== pid)
            )
          }
          onClearCart={() => {
            onSetCart([]);
            onNotify('Shopping cart cleared.');
          }}
          onContinueShopping={() => onNavigateCustomer('products')}
          onProceedToCheckout={() => onNavigatePath('/customer/checkout')}
        />
      )}

      {routeView.page === 'checkout' && (
        <CustomerCheckout
          currentUser={currentUser}
          cart={cart}
          addresses={addresses}
          inventory={inventory}
          warehouses={warehouses}
          onAddAddress={(addr) => {
            const created: CustomerAddress = {
              id: `addr-${Date.now()}`,
              ...addr,
            };
            onSetAddresses((prev) => [...prev, created]);
            return created;
          }}
          onPlaceOrder={onPlaceOrder}
          onBackToCart={() => onNavigateCustomer('cart')}
          onViewOrder={(oid) => onNavigatePath(`/customer/orders/${oid}`)}
          onContinueShopping={() => onNavigateCustomer('products')}
        />
      )}

      {routeView.page === 'orders' && (
        <CustomerOrders
          orders={customerOrders}
          globalSearch={searchQuery}
          initialStatusFilter={ordersFilter}
          onViewOrder={(oid) => onNavigatePath(`/customer/orders/${oid}`)}
          onReorder={onReorder}
          onRequestCancel={(ord) => onNavigatePath(`/customer/orders/${ord.id}`)}
          onBrowseCatalogue={() => onNavigateCustomer('products')}
        />
      )}

      {routeView.page === 'order-detail' &&
        (() => {
          const ord = customerOrders.find((o) => o.id === routeView.orderId);
          if (!ord) {
            return (
              <div className="rounded-xl border border-[#EDE3D4] bg-white p-8 text-center text-xs">
                Order not found.{' '}
                <button
                  type="button"
                  onClick={() => onNavigateCustomer('orders')}
                  className="cursor-pointer font-semibold text-[#8A611E] underline"
                >
                  Back to My Orders
                </button>
              </div>
            );
          }
          return (
            <CustomerOrderDetails
              order={ord}
              shipments={customerShipments.filter((s) => s.orderId === ord.id)}
              returns={returns}
              onBack={() => onNavigateCustomer('orders')}
              onTrackShipment={(sid) =>
                onNavigatePath(`/customer/shipments/${sid}`)
              }
              onCancelOrder={onCancelOrder}
              onSubmitReturn={(ret) => {
                const created: CustomerReturnRequest = {
                  id: `RET-${Date.now()}`,
                  ...ret,
                  status: 'Submitted',
                  createdDate: new Date().toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  }),
                };
                onSetReturns((prev) => [created, ...prev]);
                onPushNotification({
                  type: 'Return Request Updated',
                  title: `Return Request ${created.id} Submitted`,
                  message: `Submitted return request for ${ret.quantity} × ${ret.productName}.`,
                  orderId: ret.orderId,
                });
                onNotify('Return request submitted for review.');
              }}
            />
          );
        })()}

      {(routeView.page === 'shipments' ||
        routeView.page === 'shipment-detail') && (
        <CustomerShipments
          shipments={customerShipments}
          orders={customerOrders}
          selectedShipmentId={
            routeView.page === 'shipment-detail' ? routeView.shipmentId : null
          }
          onSelectShipment={(sid) =>
            onNavigatePath(
              sid ? `/customer/shipments/${sid}` : '/customer/shipments'
            )
          }
          onViewOrder={(oid) => onNavigatePath(`/customer/orders/${oid}`)}
        />
      )}

      {routeView.page === 'notifications' && (
        <CustomerNotificationsPage
          notifications={notifications}
          onToggleRead={(id) =>
            onSetNotifications((prev) =>
              prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
            )
          }
          onMarkAllRead={() =>
            onSetNotifications((prev) =>
              prev.map((n) => ({ ...n, read: true }))
            )
          }
          onViewOrder={(oid) => onNavigatePath(`/customer/orders/${oid}`)}
        />
      )}

      {routeView.page === 'profile' && (
        <CustomerProfilePage
          currentUser={currentUser}
          phone={phone}
          onUpdateProfile={(data) => {
            onSetPhone(data.phone);
            onUpdateUserProfile(data);
            onNotify('Profile updated.');
          }}
          onNotify={onNotify}
        />
      )}

      {routeView.page === 'addresses' && (
        <CustomerAddressesPage
          addresses={addresses}
          onAddAddress={(addr) => { onSetAddresses((prev) => [...prev, { id: `addr-${Date.now()}`, ...addr }]); onNotify('Delivery address added.'); }}
          onUpdateAddress={(updated) => { onSetAddresses((prev) => prev.map((a) => (a.id === updated.id ? updated : a))); onNotify('Delivery address updated.'); }}
          onDeleteAddress={(id) => { onSetAddresses((prev) => prev.filter((a) => a.id !== id)); onNotify('Delivery address deleted.'); }}
          onSetDefault={(id) => { onSetAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id }))); onNotify('Default delivery address updated.'); }}
        />
      )}

      {routeView.page === 'saved-items' && (
        <CustomerSavedItemsPage
          products={products}
          savedForLater={savedForLater}
          wishlistIds={wishlistIds}
          inventory={inventory}
          warehouses={warehouses}
          onMoveToCart={(product, qty = 1) => {
            onAddToCart(product, qty);
            onSetSavedForLater((prev) =>
              prev.filter((s) => s.productId !== product.id)
            );
            onSetWishlistIds((prev) => prev.filter((id) => id !== product.id));
          }}
          onRemoveSaved={(productId) => {
            onSetSavedForLater((prev) =>
              prev.filter((s) => s.productId !== productId)
            );
            onSetWishlistIds((prev) => prev.filter((id) => id !== productId));
            onNotify('Removed from Saved Items.');
          }}
          onViewProduct={onViewProduct}
          onBrowseCatalogue={() => onNavigateCustomer('products')}
        />
      )}

      {routeView.page === 'billing' && (
        <CustomerBillingView orders={customerOrders} />
      )}
      {routeView.page === 'returns' && (
        <CustomerReturnsView
          orders={customerOrders}
          returns={returns}
          onSubmitReturn={(req) => {
            void onSubmitReturnPersist(req);
          }}
        />
      )}
      {routeView.page === 'feedback' && (
        <CustomerFeedbackView
          orders={customerOrders}
          feedback={feedback}
          onSubmitFeedback={onSubmitFeedback}
        />
      )}
      {routeView.page === 'support' && (
        <CustomerSupportPage
          currentUser={currentUser}
          complaints={complaints}
          onSubmitComplaint={onSubmitComplaint}
          onNotify={onNotify}
        />
      )}
      {routeView.page === 'settings' && (
        <CustomerSettingsPage
          currentUser={currentUser}
          prefs={prefs}
          onSavePrefs={(next) => {
            onSetPrefs(next);
            onNotify('Notification preferences saved.');
          }}
          onLogout={onLogout}
        />
      )}
    </>
  );
}
