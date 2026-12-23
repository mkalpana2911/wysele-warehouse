import { useMemo } from 'react';
import {
  Bookmark,
  Package,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import {
  getCustomerAvailability,
  getCustomerAvailableQuantity,
} from '../../data/mockCustomerData';
import { PRODUCT_UNIT_PRICES } from '../../data/mockOrdersData';
import type { CartItem } from '../../types/customer';
import type { Product, ProductWarehouseInventory } from '../../types/products';
import type { WarehouseRecord } from '../../types/warehouses';

/* -------------------------------------------------------------------------- */
/* 1. Saved Items Page                                                        */
/* -------------------------------------------------------------------------- */

interface CustomerSavedItemsPageProps {
  products: Product[];
  savedForLater: CartItem[];
  wishlistIds: string[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  onMoveToCart: (product: Product, qty?: number) => void;
  onRemoveSaved: (productId: string) => void;
  onViewProduct: (productId: string) => void;
  onBrowseCatalogue: () => void;
}

export function CustomerSavedItemsPage({
  products,
  savedForLater,
  wishlistIds,
  inventory,
  warehouses,
  onMoveToCart,
  onRemoveSaved,
  onViewProduct,
  onBrowseCatalogue,
}: CustomerSavedItemsPageProps) {
  const combinedItems = useMemo(() => {
    const map = new Map<
      string,
      { product: Product; quantity: number; source: 'Saved for Later' | 'Wishlist' }
    >();

    for (const item of savedForLater) {
      const prod = products.find((p) => p.id === item.productId);
      if (prod && prod.status === 'Active') {
        map.set(prod.id, {
          product: prod,
          quantity: item.quantity,
          source: 'Saved for Later',
        });
      }
    }

    for (const pid of wishlistIds) {
      if (map.has(pid)) continue;
      const prod = products.find((p) => p.id === pid);
      if (prod && prod.status === 'Active') {
        map.set(prod.id, {
          product: prod,
          quantity: 1,
          source: 'Wishlist',
        });
      }
    }

    return Array.from(map.values());
  }, [products, savedForLater, wishlistIds]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#2B1E12]">Saved Items</h2>
          <p className="text-xs text-[#6B5D4D]">
            Products you saved for later or bookmarked from the catalogue.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-[#EDE3D4] bg-white px-3 py-1 text-xs font-semibold text-[#493722]">
          {combinedItems.length} saved product(s)
        </span>
      </div>

      {combinedItems.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-12 text-center shadow-2xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBF0D9] text-[#C99A45]">
            <Bookmark className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#2B1E12]">
            No saved items yet
          </h3>
          <p className="mt-1 text-xs text-[#6B5D4D]">
            Bookmark products in the Product Catalogue or save items from your
            Shopping Cart.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalogue}
            className="mt-5 rounded-xl bg-[#C99A45] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
          >
            Browse Product Catalogue
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {combinedItems.map(({ product, quantity, source }) => {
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
                className="flex flex-col justify-between rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#FAF5EC] px-2 py-0.5 text-[10px] font-semibold text-[#2B1E12]">
                      {source}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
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

                  <div className="mt-4 flex h-36 items-center justify-center rounded-xl border border-[#EDE3D4] bg-[#FAF5EC] p-4">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-28 w-28 object-contain"
                      />
                    ) : (
                      <Package className="h-10 w-10 text-slate-300" />
                    )}
                  </div>

                  <p className="mt-4 font-mono text-[11px] font-semibold text-[#C99A45]">
                    {product.sku}
                  </p>
                  <h3 className="mt-1 text-sm font-bold text-[#2B1E12]">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#493722]">
                    {price !== undefined
                      ? `₹${price.toLocaleString()}`
                      : 'Price on Request'}
                  </p>
                </div>

                <div className="mt-4 space-y-2 border-t border-[#EDE3D4] pt-4">
                  <button
                    type="button"
                    disabled={availQty <= 0}
                    onClick={() => onMoveToCart(product, quantity)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#C99A45] py-2 text-xs font-semibold text-white hover:bg-[#B48534] disabled:opacity-40 cursor-pointer"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Move to Cart
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onViewProduct(product.id)}
                      className="flex-1 rounded-lg border border-[#EDE3D4] py-1.5 text-xs font-medium text-[#493722] hover:bg-slate-50 cursor-pointer"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(product.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { CustomerSupportPage } from './CustomerSupportPage';
