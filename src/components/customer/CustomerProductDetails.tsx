import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Zap,
} from 'lucide-react';
import {
  getCustomerAvailability,
  getCustomerAvailableQuantity,
} from '../../data/mockCustomerData';
import { PRODUCT_UNIT_PRICES } from '../../data/mockOrdersData';
import { INITIAL_CATEGORIES } from '../../data/mockProductsData';
import type { Product, ProductWarehouseInventory } from '../../types/products';
import type { WarehouseRecord } from '../../types/warehouses';

interface CustomerProductDetailsProps {
  product: Product;
  allProducts: Product[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onSelectRelated: (productId: string) => void;
}

export function CustomerProductDetails({
  product,
  allProducts,
  inventory,
  warehouses,
  onBack,
  onAddToCart,
  onBuyNow,
  onSelectRelated,
}: CustomerProductDetailsProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [qtyError, setQtyError] = useState<string | null>(null);

  const availableQty = getCustomerAvailableQuantity(
    product.id,
    inventory,
    warehouses
  );
  const availability = getCustomerAvailability(availableQty);
  const price = PRODUCT_UNIT_PRICES[product.id];
  const categoryName =
    INITIAL_CATEGORIES.find((c) => c.id === product.categoryId)?.name ??
    'General';

  const related = allProducts
    .filter(
      (p) =>
        p.status === 'Active' &&
        p.id !== product.id &&
        p.categoryId === product.categoryId
    )
    .slice(0, 3);

  const clampedQty = Math.max(1, Math.min(quantity, Math.max(1, availableQty)));

  const handleQtyChange = (nextVal: number) => {
    setQtyError(null);
    if (nextVal < 1) {
      setQuantity(1);
      setQtyError('Quantity must be at least 1.');
      return;
    }
    if (nextVal > availableQty) {
      setQuantity(availableQty);
      setQtyError(
        'Requested quantity exceeds currently available fulfilment stock.'
      );
      return;
    }
    setQuantity(nextVal);
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B5D4D] hover:text-[#2B1E12] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Product Catalogue</span>
      </button>

      <div className="grid gap-8 rounded-2xl border border-[#EDE3D4] bg-white p-6 shadow-2xs lg:grid-cols-12">
        {/* Interactive Image Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex h-72 items-center justify-center rounded-xl border border-[#EDE3D4] bg-[#FAF5EC] p-6">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className={`max-h-56 object-contain transition-transform ${
                  selectedThumb === 1
                    ? 'scale-105'
                    : selectedThumb === 2
                      ? 'scale-95'
                      : ''
                }`}
              />
            ) : (
              <Package className="h-20 w-20 text-slate-300" />
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedThumb(idx)}
                className={`flex h-16 items-center justify-center rounded-lg border bg-[#FAF5EC] cursor-pointer ${
                  selectedThumb === idx
                    ? 'border-[#C99A45] ring-2 ring-[#C99A45]/20'
                    : 'border-[#EDE3D4] hover:border-slate-300'
                }`}
              >
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    className="h-10 object-contain"
                  />
                ) : (
                  <Package className="h-6 w-6 text-slate-300" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Product Details */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#FAF5EC] px-2.5 py-0.5 text-xs font-semibold text-[#493722]">
                {categoryName}
              </span>
              <span className="font-mono text-xs font-semibold text-[#C99A45]">
                {product.sku}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  availability === 'In Stock'
                    ? 'bg-[#E7F0E4] text-[#5D7A54]'
                    : availability === 'Limited Availability'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700'
                }`}
              >
                {availability}
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-bold text-[#2B1E12]">
              {product.name}
            </h2>
            <p className="mt-1 text-xs text-[#6B5D4D]">
              Brand: <strong className="text-[#493722]">{product.brand}</strong>{' '}
              &middot; Unit: {product.unitOfMeasurement}
            </p>

            <p className="mt-4 text-2xl font-bold text-[#2B1E12] tabular-nums">
              {price !== undefined
                ? `₹${price.toLocaleString()}`
                : 'Price on Request'}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#6B5D4D]">
              {product.description}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#EDE3D4] bg-[#FAF5EC] p-4 text-xs sm:grid-cols-3">
              <div>
                <p className="text-[#6B5D4D]">Model</p>
                <p className="mt-0.5 font-semibold text-[#2B1E12]">
                  {product.modelNumber}
                </p>
              </div>
              <div>
                <p className="text-[#6B5D4D]">Weight</p>
                <p className="mt-0.5 font-semibold text-[#2B1E12]">
                  {product.weight}
                </p>
              </div>
              <div>
                <p className="text-[#6B5D4D]">Dimensions</p>
                <p className="mt-0.5 font-semibold text-[#2B1E12]">
                  {product.dimensions}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-[#EDE3D4] pt-5 space-y-4">
            {availableQty <= 0 ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                This item is currently out of stock across our fulfilment network.
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-xs font-semibold text-[#493722]">
                    Quantity:
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-[#EDE3D4]">
                    <button
                      type="button"
                      onClick={() => handleQtyChange(clampedQty - 1)}
                      className="p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={availableQty}
                      value={clampedQty}
                      onChange={(e) => {
                        const val = Number.parseInt(e.target.value, 10);
                        if (!Number.isNaN(val)) {
                          handleQtyChange(val);
                        }
                      }}
                      className="w-14 border-x border-[#EDE3D4] py-1.5 text-center text-xs font-semibold tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleQtyChange(clampedQty + 1)}
                      className="p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-[#5D7A54]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Available for fulfilment
                  </span>
                </div>

                {qtyError && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {qtyError}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onAddToCart(product, clampedQty)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#C99A45] bg-white px-5 py-2.5 text-xs font-semibold text-[#C99A45] hover:bg-[#FBF0D9] cursor-pointer"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => onBuyNow(product, clampedQty)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C99A45] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
                  >
                    <Zap className="h-4 w-4" />
                    Buy Now
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-[#2B1E12]">
            Related Products
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectRelated(item.id)}
                className="rounded-xl border border-[#EDE3D4] bg-white p-4 text-left hover:border-[#C99A45]/50 cursor-pointer"
              >
                <p className="font-mono text-[11px] font-semibold text-[#C99A45]">
                  {item.sku}
                </p>
                <p className="mt-1 text-sm font-bold text-[#2B1E12]">
                  {item.name}
                </p>
                <p className="mt-1 text-xs text-[#6B5D4D]">
                  {PRODUCT_UNIT_PRICES[item.id] !== undefined
                    ? `₹${PRODUCT_UNIT_PRICES[item.id].toLocaleString()}`
                    : 'Price on Request'}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
