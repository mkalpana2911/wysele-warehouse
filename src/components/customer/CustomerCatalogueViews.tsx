import { motion } from 'framer-motion';
import { Check, Heart, Package, ShoppingCart } from 'lucide-react';
import type { CustomerAvailabilityLabel } from '../../types/customer';
import type { Product } from '../../types/products';

const ENTERPRISE_EASE = [0.22, 1, 0.36, 1] as const;

export interface CatalogueItem {
  product: Product;
  availableQty: number;
  availability: CustomerAvailabilityLabel;
  price?: number;
  categoryName: string;
}

export function CustomerCatalogueGrid({
  items,
  wishlistIds,
  justAddedId,
  onToggleWishlist,
  onViewDetails,
  onAddToCart,
}: {
  items: CatalogueItem[];
  wishlistIds: string[];
  justAddedId: string | null;
  onToggleWishlist?: (productId: string) => void;
  onViewDetails: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}) {
  return (
    <motion.div
      key="grid-view"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: ENTERPRISE_EASE }}
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {items.map(
        ({ product, availableQty, availability, price, categoryName }) => {
          const wished = wishlistIds.includes(product.id);
          const added = justAddedId === product.id;

          return (
            <div
              key={product.id}
              className="group flex flex-col justify-between rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C99A45]/50 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#FAF5EC] px-2 py-0.5 text-[11px] font-semibold text-[#493722]">
                    {categoryName}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        availability === 'In Stock'
                          ? 'bg-[#E7F0E4] text-[#5D7A54]'
                          : availability === 'Limited Availability'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {availability}
                    </span>
                    {onToggleWishlist && (
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={
                          wished
                            ? `Remove ${product.name} from wishlist`
                            : `Add ${product.name} to wishlist`
                        }
                        className="cursor-pointer rounded-full p-1 text-slate-400 transition-transform hover:scale-110 hover:text-rose-500"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            wished
                              ? 'fill-rose-500 text-rose-500'
                              : 'text-slate-400'
                          }`}
                        />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex h-40 items-center justify-center overflow-hidden rounded-xl border border-[#EDE3D4] bg-[#FAF5EC] p-4">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-32 w-32 object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <Package className="h-12 w-12 text-slate-300" />
                  )}
                </div>

                <p className="mt-4 font-mono text-[11px] font-semibold text-[#C99A45]">
                  {product.sku}
                </p>
                <h3 className="mt-1 text-sm font-bold text-[#2B1E12]">
                  {product.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#6B5D4D]">
                  {product.description}
                </p>
              </div>

              <div className="mt-5 border-t border-[#EDE3D4] pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-[#2B1E12] tabular-nums">
                    {price !== undefined
                      ? `₹${price.toLocaleString()}`
                      : 'Price on Request'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewDetails(product.id)}
                      className="sf-btn cursor-pointer rounded-lg border border-[#EDE3D4] px-3 py-1.5 text-xs font-medium text-[#493722] hover:bg-slate-50"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      disabled={availableQty <= 0}
                      onClick={() => onAddToCart(product)}
                      className="sf-btn inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B48534] disabled:opacity-40"
                    >
                      {added ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-3.5 w-3.5" />
                          Add
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        }
      )}
    </motion.div>
  );
}

export function CustomerCatalogueTable({
  items,
  onViewDetails,
  onAddToCart,
}: {
  items: CatalogueItem[];
  onViewDetails: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}) {
  return (
    <motion.div
      key="list-view"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: ENTERPRISE_EASE }}
      className="overflow-x-auto rounded-xl border border-[#EDE3D4] bg-white shadow-2xs"
    >
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[#EDE3D4] bg-[#FAF5EC] text-[11px] font-semibold uppercase tracking-wider text-[#6B5D4D]">
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">SKU</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Availability</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map(
            ({ product, availableQty, availability, price, categoryName }) => (
              <tr key={product.id} className="hover:bg-[#FAF5EC]/70">
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#2B1E12]">
                    {product.name}
                  </p>
                  <p className="max-w-xs truncate text-[11px] text-[#6B5D4D]">
                    {product.description}
                  </p>
                </td>
                <td className="px-4 py-3.5 font-mono font-semibold text-[#C99A45]">
                  {product.sku}
                </td>
                <td className="px-4 py-3.5 text-[#6B5D4D]">{categoryName}</td>
                <td className="px-4 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      availability === 'In Stock'
                        ? 'bg-[#E7F0E4] text-[#5D7A54]'
                        : availability === 'Limited Availability'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {availability}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-semibold text-[#2B1E12] tabular-nums">
                  {price !== undefined
                    ? `₹${price.toLocaleString()}`
                    : 'Price on Request'}
                </td>
                <td className="space-x-2 whitespace-nowrap px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onViewDetails(product.id)}
                    className="cursor-pointer rounded-lg border border-[#EDE3D4] px-2.5 py-1 text-xs font-medium text-[#493722] hover:bg-slate-50"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    disabled={availableQty <= 0}
                    onClick={() => onAddToCart(product)}
                    className="cursor-pointer rounded-lg bg-[#C99A45] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#B48534] disabled:opacity-40"
                  >
                    Add to Cart
                  </button>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </motion.div>
  );
}
