'use client';

import React from 'react';
import {
  ArrowRight,
  Package,
  ShoppingBag,
  ShoppingCart,
} from 'lucide-react';
import {
  getCustomerAvailability,
  getCustomerAvailableQuantity,
} from '../../../data/mockCustomerData';
import { PRODUCT_UNIT_PRICES } from '../../../data/mockOrdersData';
import type { CustomerNavId } from '../../../types/customer';
import type { ManagedOrder } from '../../../types/orders';
import type { Product, ProductWarehouseInventory } from '../../../types/products';
import type { ShipmentRecord } from '../../../types/shipments';
import type { WarehouseRecord } from '../../../types/warehouses';

export function CustomerRecentOrdersAndShipments({
  orders,
  activeShipments,
  onNavigate,
  onViewOrder,
  onViewShipment,
}: {
  orders: ManagedOrder[];
  activeShipments: ShipmentRecord[];
  onNavigate: (nav: CustomerNavId) => void;
  onViewOrder: (orderId: string) => void;
  onViewShipment: (shipmentId: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="rounded-xl border border-[#EDE3D4] bg-white shadow-2xs xl:col-span-7">
        <div className="flex items-center justify-between border-b border-[#EDE3D4] px-5 py-4">
          <h3 className="text-sm font-bold text-[#2B1E12]">Recent Orders</h3>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#C99A45] hover:underline"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {orders.length === 0 ? (
          <div className="p-8 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#C9B396]" />
            <p className="mt-2 text-sm font-semibold text-[#493722]">
              No orders placed yet
            </p>
            <p className="mt-1 text-xs text-[#6B5D4D]">
              Explore our product catalogue to place your first order.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="mt-4 cursor-pointer rounded-lg bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B48534]"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] font-semibold uppercase tracking-wider text-[#6B5D4D]">
                <tr>
                  <th className="px-4 py-2.5">Order ID</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">Items</th>
                  <th className="px-4 py-2.5">Amount</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D4]">
                {orders.slice(0, 5).map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#FAF5EC]/70">
                    <td className="px-4 py-3 font-mono font-semibold text-[#C99A45]">
                      {ord.id}
                    </td>
                    <td className="px-4 py-3 text-[#6B5D4D]">
                      {ord.orderDate}
                    </td>
                    <td className="px-4 py-3 text-[#493722] tabular-nums">
                      {ord.items.length}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#2B1E12] tabular-nums">
                      ₹{ord.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          ord.status === 'Delivered'
                            ? 'bg-[#E7F0E4] text-[#5D7A54]'
                            : ord.status === 'Cancelled' ||
                                ord.status === 'Rejected'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-[#FBF0D9] text-[#8A611E]'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onViewOrder(ord.id)}
                        className="cursor-pointer text-xs font-semibold text-[#C99A45] hover:underline"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-[#EDE3D4] bg-white shadow-2xs xl:col-span-5">
        <div className="flex items-center justify-between border-b border-[#EDE3D4] px-5 py-4">
          <h3 className="text-sm font-bold text-[#2B1E12]">
            Active Shipments ({activeShipments.length})
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('shipments')}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#C99A45] hover:underline"
          >
            <span>All Shipments</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {activeShipments.length === 0 ? (
          <p className="p-6 text-center text-xs text-[#6B5D4D]">
            No active shipments in transit right now.
          </p>
        ) : (
          <ul className="divide-y divide-[#EDE3D4]">
            {activeShipments.slice(0, 4).map((shp) => (
              <li
                key={shp.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-mono font-semibold text-[#2B1E12]">
                    {shp.id}{' '}
                    <span className="font-normal text-[#6B5D4D]">
                      ({shp.orderId})
                    </span>
                  </p>
                  <p className="mt-0.5 text-[#6B5D4D]">
                    {shp.tracking.carrierName} &middot;{' '}
                    <span className="font-semibold text-[#8A611E]">
                      {shp.status}
                    </span>
                    {shp.expectedDeliveryDate
                      ? ` · ETA ${shp.expectedDeliveryDate}`
                      : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onViewShipment(shp.id)}
                  className="shrink-0 cursor-pointer rounded-lg border border-[#E5C98E] bg-[#FBF0D9] px-3 py-1.5 text-[11px] font-semibold text-[#8A611E] hover:bg-[#EFE2CC]"
                >
                  Track Shipment
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function CustomerRecommendedProducts({
  products,
  inventory,
  warehouses,
  onNavigate,
  onViewProduct,
  onAddToCart,
}: {
  products: Product[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  onNavigate: (nav: CustomerNavId) => void;
  onViewProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#2B1E12]">
          Recommended Products
        </h3>
        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#C99A45] hover:underline"
        >
          <span>Browse Full Catalogue</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => {
          const availQty = getCustomerAvailableQuantity(
            p.id,
            inventory,
            warehouses
          );
          const availLabel = getCustomerAvailability(availQty);
          const price = PRODUCT_UNIT_PRICES[p.id];

          return (
            <div
              key={p.id}
              className="group flex flex-col justify-between rounded-xl border border-[#EDE3D4] bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C99A45]/60 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-semibold text-[#C99A45]">
                    {p.sku}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      availLabel === 'In Stock'
                        ? 'bg-[#E7F0E4] text-[#5D7A54]'
                        : availLabel === 'Limited Availability'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {availLabel}
                  </span>
                </div>

                <div className="mt-3 flex h-28 items-center justify-center overflow-hidden rounded-lg border border-[#EDE3D4] bg-[#FAF5EC] p-2">
                  {p.imageUrl ? (
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="h-22 w-22 object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <Package className="h-10 w-10 text-[#C9B396]" />
                  )}
                </div>

                <h4 className="mt-3 line-clamp-1 text-sm font-bold text-[#2B1E12]">
                  {p.name}
                </h4>
                {price !== undefined && (
                  <p className="mt-1 text-sm font-bold text-[#493722] tabular-nums">
                    ₹{price.toLocaleString()}
                  </p>
                )}
              </div>

              <div className="mt-4 flex gap-2 border-t border-[#EDE3D4] pt-3">
                <button
                  type="button"
                  onClick={() => onViewProduct(p.id)}
                  className="flex-1 cursor-pointer rounded-lg border border-[#EDE3D4] py-1.5 text-xs font-medium text-[#493722] hover:bg-[#FAF5EC]"
                >
                  View Details
                </button>
                <button
                  type="button"
                  disabled={availQty <= 0}
                  onClick={() => onAddToCart(p)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B48534] disabled:opacity-40"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
