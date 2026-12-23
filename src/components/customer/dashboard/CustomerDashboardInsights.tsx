'use client';

import React from 'react';
import {
  ArrowRight,
  Eye,
  Heart,
  History,
  Layers,
  Package,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import {
  getCustomerAvailability,
  getCustomerAvailableQuantity,
} from '../../../data/mockCustomerData';
import { PRODUCT_UNIT_PRICES } from '../../../data/mockOrdersData';
import type { CustomerNavId } from '../../../types/customer';
import type { Product, ProductWarehouseInventory } from '../../../types/products';
import type { WarehouseRecord } from '../../../types/warehouses';

interface FrequentItem {
  productId: string;
  totalQty: number;
  orderCount: number;
  lastOrderDate: string;
  product: Product;
}

function ProductPreviewListCard({
  title,
  headerIcon: HeaderIcon,
  emptyIcon: EmptyIcon,
  emptyText,
  linkLabel,
  linkNav,
  actionLabel,
  actionPrimary,
  products,
  inventory,
  warehouses,
  onNavigate,
  onViewProduct,
  onAddToCart,
}: {
  title: string;
  headerIcon: React.ComponentType<{ className?: string }>;
  emptyIcon: React.ComponentType<{ className?: string }>;
  emptyText: string;
  linkLabel: string;
  linkNav: CustomerNavId;
  actionLabel: string;
  actionPrimary?: boolean;
  products: Product[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  onNavigate: (nav: CustomerNavId) => void;
  onViewProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}) {
  return (
    <section className="rounded-xl border border-[#EDE3D4] bg-white shadow-2xs lg:col-span-6">
      <div className="flex items-center justify-between border-b border-[#EDE3D4] px-5 py-4">
        <div className="flex items-center gap-2">
          <HeaderIcon className="h-4 w-4 text-[#C99A45]" />
          <h3 className="text-sm font-bold text-[#2B1E12]">{title}</h3>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(linkNav)}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#C99A45] hover:underline"
        >
          <span>{linkLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 p-6 text-center">
          <EmptyIcon className="h-6 w-6 text-[#C9B396]" />
          <p className="text-xs text-[#6B5D4D]">{emptyText}</p>
        </div>
      ) : (
        <ul className="divide-y divide-[#EDE3D4]">
          {products.map((p) => {
            const availQty = getCustomerAvailableQuantity(
              p.id,
              inventory,
              warehouses
            );
            const availLabel = getCustomerAvailability(availQty);
            return (
              <li
                key={p.id}
                className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#EDE3D4] bg-[#FAF5EC] p-1">
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Package className="h-4 w-4 text-[#C9B396]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onViewProduct(p.id)}
                      className="cursor-pointer truncate font-semibold text-[#2B1E12] hover:text-[#C99A45]"
                    >
                      {p.name}
                    </button>
                    <p className="font-mono text-[10px] text-[#6B5D4D]">
                      {p.sku} &middot; {availLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={availQty <= 0}
                  onClick={() => onAddToCart(p)}
                  className={
                    actionPrimary
                      ? 'shrink-0 cursor-pointer rounded-lg bg-[#C99A45] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#B48534] disabled:opacity-40'
                      : 'shrink-0 cursor-pointer rounded-lg border border-[#E5C98E] bg-[#FBF0D9] px-2.5 py-1 text-[11px] font-semibold text-[#8A611E] hover:bg-[#EFE2CC] disabled:opacity-40'
                  }
                >
                  {actionLabel}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function CustomerDashboardInsights({
  frequentlyPurchased,
  recentlyViewedProducts,
  savedPreviewProducts,
  savedCount,
  totalSpend,
  averageOrderValue,
  totalUnitsPurchased,
  fulfilmentRate,
  availabilitySummary,
  inventory,
  warehouses,
  onNavigate,
  onViewProduct,
  onAddToCart,
}: {
  frequentlyPurchased: FrequentItem[];
  recentlyViewedProducts: Product[];
  savedPreviewProducts: Product[];
  savedCount: number;
  totalSpend: number;
  averageOrderValue: number;
  totalUnitsPurchased: number;
  fulfilmentRate: number;
  availabilitySummary: { inStock: number; limited: Product[]; outOfStock: number };
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  onNavigate: (nav: CustomerNavId) => void;
  onViewProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}) {
  return (
    <>
      <section className="rounded-xl border border-[#EDE3D4] bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDE3D4] px-5 py-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-[#C99A45]" />
            <div>
              <h3 className="text-sm font-bold text-[#2B1E12]">
                Smart Reorder Suggestions &amp; Frequently Purchased
              </h3>
              <p className="text-[11px] text-[#6B5D4D]">
                Based on your past order frequency and current stock
                availability
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#C99A45] hover:underline"
          >
            <span>Explore Catalogue</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {frequentlyPurchased.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#6B5D4D]">
            Place your first order to unlock personalized reorder suggestions.
          </div>
        ) : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            {frequentlyPurchased.map(
              ({ product, totalQty, orderCount, lastOrderDate }) => {
                const availQty = getCustomerAvailableQuantity(
                  product.id,
                  inventory,
                  warehouses
                );
                const availLabel = getCustomerAvailability(availQty);
                const price = PRODUCT_UNIT_PRICES[product.id];

                return (
                  <div
                    key={product.id}
                    className="flex flex-col justify-between rounded-xl border border-[#EDE3D4] bg-[#FAF5EC] p-3.5 transition-all hover:border-[#C99A45]/60 hover:bg-white hover:shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="rounded-full bg-[#FBF0D9] px-2 py-0.5 font-semibold text-[#8A611E]">
                          Ordered {orderCount}x ({totalQty} units)
                        </span>
                        <span
                          className={`font-semibold ${
                            availLabel === 'In Stock'
                              ? 'text-[#5D7A54]'
                              : availLabel === 'Limited Availability'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                          }`}
                        >
                          {availLabel}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EDE3D4] bg-white p-1">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Package className="h-5 w-5 text-[#C9B396]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onViewProduct(product.id)}
                            className="line-clamp-1 cursor-pointer text-left text-xs font-bold text-[#2B1E12] hover:text-[#C99A45]"
                          >
                            {product.name}
                          </button>
                          <p className="font-mono text-[10px] text-[#6B5D4D]">
                            {product.sku}
                          </p>
                          <p className="text-[10px] text-[#6B5D4D]">
                            Last ordered {lastOrderDate}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EDE3D4] pt-2.5">
                      {price !== undefined ? (
                        <span className="text-xs font-bold text-[#2B1E12] tabular-nums">
                          ₹{price.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#6B5D4D]">
                          Quote on order
                        </span>
                      )}
                      <button
                        type="button"
                        disabled={availQty <= 0}
                        onClick={() => onAddToCart(product)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#C99A45] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#B48534] disabled:opacity-40"
                      >
                        <RefreshCw className="h-3 w-3" />
                        {availQty <= 0 ? 'Out of Stock' : 'Reorder'}
                      </button>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[#EDE3D4] pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#C99A45]" />
              <h3 className="text-sm font-bold text-[#2B1E12]">
                Purchase History Overview
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="cursor-pointer text-xs font-semibold text-[#C99A45] hover:underline"
            >
              Order History
            </button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[#EDE3D4] bg-[#FAF5EC] p-3">
              <p className="text-[11px] font-medium text-[#6B5D4D]">
                Total Spend
              </p>
              <p className="mt-1 text-base font-bold text-[#2B1E12] tabular-nums">
                ₹{totalSpend.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-[#EDE3D4] bg-[#FAF5EC] p-3">
              <p className="text-[11px] font-medium text-[#6B5D4D]">
                Avg. Order
              </p>
              <p className="mt-1 text-base font-bold text-[#2B1E12] tabular-nums">
                ₹{averageOrderValue.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-[#EDE3D4] bg-[#FAF5EC] p-3">
              <p className="text-[11px] font-medium text-[#6B5D4D]">
                Units Ordered
              </p>
              <p className="mt-1 text-base font-bold text-[#2B1E12] tabular-nums">
                {totalUnitsPurchased}
              </p>
            </div>
            <div className="rounded-lg border border-[#EDE3D4] bg-[#FAF5EC] p-3">
              <p className="text-[11px] font-medium text-[#6B5D4D]">
                Delivered Rate
              </p>
              <p className="mt-1 text-base font-bold text-[#8A611E] tabular-nums">
                {fulfilmentRate}%
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[#EDE3D4] pb-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#C99A45]" />
              <h3 className="text-sm font-bold text-[#2B1E12]">
                Product Availability Highlights
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="cursor-pointer text-xs font-semibold text-[#C99A45] hover:underline"
            >
              View Stock Status
            </button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-[#C9DEC2] bg-[#E7F0E4]/70 p-3">
              <p className="text-[11px] font-semibold text-[#5D7A54]">
                In Stock
              </p>
              <p className="mt-1 text-lg font-bold text-[#2B1E12] tabular-nums">
                {availabilitySummary.inStock} SKUs
              </p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
              <p className="text-[11px] font-semibold text-amber-800">
                Limited Stock
              </p>
              <p className="mt-1 text-lg font-bold text-amber-900 tabular-nums">
                {availabilitySummary.limited.length} SKUs
              </p>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3">
              <p className="text-[11px] font-semibold text-rose-700">
                Out of Stock
              </p>
              <p className="mt-1 text-lg font-bold text-rose-900 tabular-nums">
                {availabilitySummary.outOfStock} SKUs
              </p>
            </div>
          </div>
          {availabilitySummary.limited.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#6B5D4D]">
              <span className="font-semibold text-[#2B1E12]">
                Low-availability SKUs:
              </span>
              {availabilitySummary.limited.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onViewProduct(p.id)}
                  className="cursor-pointer rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-800 hover:bg-amber-100"
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <ProductPreviewListCard
          title="Recently Viewed Products"
          headerIcon={Eye}
          emptyIcon={History}
          emptyText="No recently viewed products yet. Explore the catalogue to compare SKUs."
          linkLabel="Catalogue"
          linkNav="products"
          actionLabel="Add to Cart"
          products={recentlyViewedProducts}
          inventory={inventory}
          warehouses={warehouses}
          onNavigate={onNavigate}
          onViewProduct={onViewProduct}
          onAddToCart={onAddToCart}
        />
        <ProductPreviewListCard
          title={`Saved Items Preview (${savedCount})`}
          headerIcon={Heart}
          emptyIcon={Heart}
          emptyText="Save products from the catalogue or cart for quick future ordering."
          linkLabel="View Saved Items"
          linkNav="saved-items"
          actionLabel="Move to Cart"
          actionPrimary
          products={savedPreviewProducts}
          inventory={inventory}
          warehouses={warehouses}
          onNavigate={onNavigate}
          onViewProduct={onViewProduct}
          onAddToCart={onAddToCart}
        />
      </div>
    </>
  );
}
