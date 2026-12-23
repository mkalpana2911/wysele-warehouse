import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import {
  AnimatedCounter,
  StaggerContainer,
  StaggerItem,
} from './MotionPrimitives';
import {
  getCustomerAvailability,
  getCustomerAvailableQuantity,
} from '../../data/mockCustomerData';
import type { DemoSessionUser } from '../../types/auth';
import type {
  CartItem,
  CustomerNavId,
  CustomerNotification,
} from '../../types/customer';
import type { ManagedOrder, ManagedOrderStatus } from '../../types/orders';
import type { Product, ProductWarehouseInventory } from '../../types/products';
import type { ShipmentRecord } from '../../types/shipments';
import type { WarehouseRecord } from '../../types/warehouses';
import {
  CustomerRecentNotificationsCard,
  CustomerWelcomeBanner,
} from './dashboard/CustomerDashboardBanner';
import {
  CustomerRecentOrdersAndShipments,
  CustomerRecommendedProducts,
} from './dashboard/CustomerDashboardOrdersAndShipments';
import { CustomerDashboardInsights } from './dashboard/CustomerDashboardInsights';

const ENTERPRISE_EASE = [0.22, 1, 0.36, 1] as const;

interface CustomerDashboardProps {
  currentUser: DemoSessionUser;
  orders: ManagedOrder[];
  shipments: ShipmentRecord[];
  notifications: CustomerNotification[];
  products: Product[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  recentlyViewedIds: string[];
  savedForLater: CartItem[];
  wishlistIds: string[];
  onNavigate: (nav: CustomerNavId) => void;
  onFilterOrders: (status: 'All' | ManagedOrderStatus) => void;
  onViewProduct: (productId: string) => void;
  onViewOrder: (orderId: string) => void;
  onViewShipment: (shipmentId: string) => void;
  onAddToCart: (product: Product) => void;
}

function getFiveStepProgress(order: ManagedOrder): number {
  switch (order.status) {
    case 'Draft':
    case 'Pending':
      return 0;
    case 'Reserved':
      return 1;
    case 'Processing':
    case 'Partially Fulfilled':
      return 2;
    case 'Shipped':
      return 3;
    case 'Delivered':
      return 4;
    default:
      return 0;
  }
}

export function CustomerDashboard({
  currentUser,
  orders,
  shipments,
  notifications,
  products,
  inventory,
  warehouses,
  recentlyViewedIds,
  savedForLater,
  wishlistIds,
  onNavigate,
  onFilterOrders,
  onViewProduct,
  onViewOrder,
  onViewShipment,
  onAddToCart,
}: CustomerDashboardProps) {
  const totalOrders = orders.length;
  const activeOrders = orders.filter((o) =>
    ['Reserved', 'Processing', 'Partially Fulfilled', 'Shipped'].includes(
      o.status
    )
  ).length;
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const confirmedOrders = orders.filter((o) => o.status === 'Reserved').length;
  const processingOrders = orders.filter((o) =>
    ['Processing', 'Partially Fulfilled'].includes(o.status)
  ).length;
  const shippedOrders = orders.filter((o) => o.status === 'Shipped').length;
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
  const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;

  const activeShipments = shipments.filter((s) =>
    ['Pending Dispatch', 'Ready to Ship', 'In Transit'].includes(s.status)
  );

  const latestActiveOrder =
    orders.find((o) =>
      ['Pending', 'Reserved', 'Processing', 'Partially Fulfilled', 'Shipped'].includes(
        o.status
      )
    ) ?? orders[0] ?? null;

  const latestOrderShipments = latestActiveOrder
    ? shipments.filter((s) => s.orderId === latestActiveOrder.id)
    : [];

  const activeProducts = products.filter((p) => p.status === 'Active');
  const recommended = activeProducts
    .filter((p) => !recentlyViewedIds.includes(p.id))
    .slice(0, 4);
  const displayRecommended =
    recommended.length >= 4 ? recommended : activeProducts.slice(0, 4);

  const recentlyViewedProducts = recentlyViewedIds
    .map((id) => activeProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);

  const savedProductIds = Array.from(
    new Set([...savedForLater.map((item) => item.productId), ...wishlistIds])
  );
  const savedPreviewProducts = savedProductIds
    .map((id) => activeProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);

  const nonCancelledOrders = orders.filter(
    (o) => o.status !== 'Cancelled' && o.status !== 'Rejected'
  );
  const totalSpend = nonCancelledOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalUnitsPurchased = nonCancelledOrders.reduce(
    (sum, o) => sum + o.items.reduce((itemSum, i) => itemSum + i.requestedQty, 0),
    0
  );
  const averageOrderValue =
    nonCancelledOrders.length > 0
      ? Math.round(totalSpend / nonCancelledOrders.length)
      : 0;
  const fulfilmentRate =
    totalOrders > 0 ? Math.round((deliveredOrders / totalOrders) * 100) : 0;

  const frequencyMap = new Map<
    string,
    { productId: string; totalQty: number; orderCount: number; lastOrderDate: string }
  >();
  for (const ord of nonCancelledOrders) {
    for (const item of ord.items) {
      const existing = frequencyMap.get(item.productId);
      if (existing) {
        existing.totalQty += item.requestedQty;
        existing.orderCount += 1;
        if (ord.orderDate > existing.lastOrderDate) {
          existing.lastOrderDate = ord.orderDate;
        }
      } else {
        frequencyMap.set(item.productId, {
          productId: item.productId,
          totalQty: item.requestedQty,
          orderCount: 1,
          lastOrderDate: ord.orderDate,
        });
      }
    }
  }
  const frequentlyPurchased = Array.from(frequencyMap.values())
    .map((entry) => ({
      ...entry,
      product: activeProducts.find((p) => p.id === entry.productId),
    }))
    .filter(
      (
        entry
      ): entry is {
        productId: string;
        totalQty: number;
        orderCount: number;
        lastOrderDate: string;
        product: Product;
      } => Boolean(entry.product)
    )
    .sort((a, b) => b.orderCount - a.orderCount || b.totalQty - a.totalQty)
    .slice(0, 4);

  const availabilitySummary = activeProducts.reduce(
    (acc, product) => {
      const qty = getCustomerAvailableQuantity(product.id, inventory, warehouses);
      const label = getCustomerAvailability(qty);
      if (label === 'In Stock') acc.inStock += 1;
      else if (label === 'Limited Availability') acc.limited.push(product);
      else acc.outOfStock += 1;
      return acc;
    },
    { inStock: 0, limited: [] as Product[], outOfStock: 0 }
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const statCards: Array<{
    label: string;
    value: number;
    subtext: string;
    filter: 'All' | ManagedOrderStatus;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    iconColor: string;
  }> = [
    {
      label: 'Total Orders',
      value: totalOrders,
      subtext: 'All placed orders',
      filter: 'All',
      icon: ShoppingBag,
      iconBg: 'bg-[#EFE2CC]',
      iconColor: 'text-[#8A611E]',
    },
    {
      label: 'Active Orders',
      value: activeOrders,
      subtext: `${confirmedOrders} confirmed · ${processingOrders} processing · ${shippedOrders} shipped`,
      filter: 'Processing',
      icon: Package,
      iconBg: 'bg-[#FBF0D9]',
      iconColor: 'text-[#C99A45]',
    },
    {
      label: 'Pending Orders',
      value: pendingOrders,
      subtext: 'Awaiting confirmation',
      filter: 'Pending',
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-700',
    },
    {
      label: 'Delivered Orders',
      value: deliveredOrders,
      subtext: 'Completed deliveries',
      filter: 'Delivered',
      icon: CheckCircle2,
      iconBg: 'bg-[#E7F0E4]',
      iconColor: 'text-[#5D7A54]',
    },
    {
      label: 'Cancelled Orders',
      value: cancelledOrders,
      subtext: 'Cancelled by request',
      filter: 'Cancelled',
      icon: XCircle,
      iconBg: 'bg-rose-50',
      iconColor: 'text-rose-700',
    },
  ];

  const fiveSteps = [
    'Order Placed',
    'Confirmed',
    'Processing',
    'Shipped',
    'Delivered',
  ];

  return (
    <div className="space-y-6">
      <CustomerWelcomeBanner currentUser={currentUser} onNavigate={onNavigate} />

      <StaggerContainer className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <StaggerItem key={card.label}>
              <button
                type="button"
                onClick={() => onFilterOrders(card.filter)}
                className="group flex h-full w-full cursor-pointer flex-col justify-between rounded-xl border border-[#EDE3D4] bg-white p-4 text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C99A45]/60 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#6B5D4D]">
                    {card.label}
                  </span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105 ${card.iconBg}`}
                  >
                    <Icon className={`h-4 w-4 ${card.iconColor}`} />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-bold text-[#2B1E12] tabular-nums">
                  <AnimatedCounter value={card.value} />
                </p>
                <p className="mt-1 text-[11px] text-[#6B5D4D] group-hover:text-[#C99A45]">
                  {card.subtext}
                </p>
              </button>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      {latestActiveOrder && (
        <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs">
          <div className="flex flex-col gap-3 border-b border-[#EDE3D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#C99A45]">
                  Latest Order Progress
                </span>
                <span className="rounded-full bg-[#FBF0D9] px-2.5 py-0.5 text-[11px] font-semibold text-[#8A611E]">
                  {latestActiveOrder.status}
                </span>
              </div>
              <h3 className="mt-1 text-base font-bold text-[#2B1E12]">
                {latestActiveOrder.id}{' '}
                <span className="text-xs font-normal text-[#6B5D4D]">
                  &middot; Placed {latestActiveOrder.orderDate} &middot;{' '}
                  {latestActiveOrder.items.length} product(s)
                </span>
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {latestOrderShipments.length > 0 && (
                <div className="text-xs text-[#6B5D4D]">
                  <span className="font-semibold text-[#493722]">
                    {latestOrderShipments.length} Shipment(s):
                  </span>{' '}
                  {latestOrderShipments
                    .map(
                      (s) =>
                        `${s.id}${
                          s.expectedDeliveryDate
                            ? ` (ETA ${s.expectedDeliveryDate})`
                            : ''
                        }`
                    )
                    .join(', ')}
                </div>
              )}
              <button
                type="button"
                onClick={() => onViewOrder(latestActiveOrder.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2B1E12] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1C140D]"
              >
                <span>Track Order</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#EDE3D4]">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${((getFiveStepProgress(latestActiveOrder) + 1) / 5) * 100}%`,
              }}
              transition={{ duration: 0.5, ease: ENTERPRISE_EASE }}
              className="h-full rounded-full bg-[#C99A45]"
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {fiveSteps.map((label, idx) => {
              const reached = idx <= getFiveStepProgress(latestActiveOrder);
              return (
                <div
                  key={label}
                  className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs ${
                    reached
                      ? 'border-[#E5C98E] bg-[#FBF0D9]/65 text-[#2B1E12]'
                      : 'border-[#EDE3D4] bg-[#FAF5EC] text-[#6B5D4D]'
                  }`}
                >
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      reached ? 'text-[#C99A45]' : 'text-[#C9B396]'
                    }`}
                  />
                  <span className="font-semibold">{label}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <CustomerRecentOrdersAndShipments
        orders={orders}
        activeShipments={activeShipments}
        onNavigate={onNavigate}
        onViewOrder={onViewOrder}
        onViewShipment={onViewShipment}
      />

      <CustomerRecommendedProducts
        products={displayRecommended}
        inventory={inventory}
        warehouses={warehouses}
        onNavigate={onNavigate}
        onViewProduct={onViewProduct}
        onAddToCart={onAddToCart}
      />

      <CustomerRecentNotificationsCard
        notifications={notifications}
        unreadCount={unreadCount}
        onNavigate={onNavigate}
      />

      <CustomerDashboardInsights
        frequentlyPurchased={frequentlyPurchased}
        recentlyViewedProducts={recentlyViewedProducts}
        savedPreviewProducts={savedPreviewProducts}
        savedCount={savedProductIds.length}
        totalSpend={totalSpend}
        averageOrderValue={averageOrderValue}
        totalUnitsPurchased={totalUnitsPurchased}
        fulfilmentRate={fulfilmentRate}
        availabilitySummary={availabilitySummary}
        inventory={inventory}
        warehouses={warehouses}
        onNavigate={onNavigate}
        onViewProduct={onViewProduct}
        onAddToCart={onAddToCart}
      />
    </div>
  );
}
