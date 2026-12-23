import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import {
  getCustomerAvailability,
  getCustomerAvailableQuantity,
} from '../../data/mockCustomerData';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '../../data/mockProductsData';
import type { CartItem } from '../../types/customer';
import type { ProductWarehouseInventory } from '../../types/products';
import type { WarehouseRecord } from '../../types/warehouses';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface CustomerCartProps {
  cart: CartItem[];
  savedForLater: CartItem[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onSaveForLater: (productId: string) => void;
  onMoveToCart: (productId: string) => void;
  onRemoveSaved: (productId: string) => void;
  onClearCart: () => void;
  onContinueShopping: () => void;
  onProceedToCheckout: () => void;
}

export function CustomerCart({
  cart,
  savedForLater,
  inventory,
  warehouses,
  onUpdateQuantity,
  onRemoveItem,
  onSaveForLater,
  onMoveToCart,
  onRemoveSaved,
  onClearCart,
  onContinueShopping,
  onProceedToCheckout,
}: CustomerCartProps) {
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [qtyWarnings, setQtyWarnings] = useState<Record<string, string>>({});

  const categoryLookup = useMemo(() => {
    const catNames: Record<string, string> = {};
    for (const c of INITIAL_CATEGORIES) catNames[c.id] = c.name;
    const prodCats: Record<string, string> = {};
    for (const p of INITIAL_PRODUCTS) {
      prodCats[p.id] = catNames[p.categoryId] ?? 'General';
    }
    return prodCats;
  }, []);

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const allItemsPriced =
    cart.length > 0 && cart.every((item) => item.unitPrice > 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const hasStockIssue = cart.some((item) => {
    const avail = getCustomerAvailableQuantity(
      item.productId,
      inventory,
      warehouses
    );
    return item.quantity > avail || avail <= 0;
  });

  const handleDirectInput = (productId: string, raw: string, avail: number) => {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      onUpdateQuantity(productId, 1);
      setQtyWarnings((prev) => ({
        ...prev,
        [productId]: 'Minimum quantity is 1.',
      }));
      return;
    }
    if (avail > 0 && parsed > avail) {
      onUpdateQuantity(productId, avail);
      setQtyWarnings((prev) => ({
        ...prev,
        [productId]: 'Requested quantity exceeds current availability.',
      }));
      return;
    }
    setQtyWarnings((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    onUpdateQuantity(productId, parsed);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#2B1E12]">Shopping Cart</h2>
          <p className="text-xs text-[#6B5D4D]">
            {cart.length} product type(s) &middot; {totalQuantity} total unit(s)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onContinueShopping}
            className="rounded-lg border border-[#EDE3D4] bg-white px-3.5 py-2 text-xs font-semibold text-[#493722] hover:bg-slate-50 cursor-pointer"
          >
            Continue Shopping
          </button>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setClearConfirmOpen(true)}
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              Clear Cart
            </button>
          )}
        </div>
      </div>

      {cart.length === 0 ? (
        <motion.div
          key="empty-cart"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-[#EDE3D4] bg-white p-12 text-center shadow-2xs"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FBF0D9] text-[#C99A45]">
            <ShoppingCart className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[#2B1E12]">
            Your shopping cart is empty
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-xs text-[#6B5D4D]">
            Explore our B2B product catalogue to add hardware, accessories, and
            equipment to your order.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C99A45] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
          >
            <span>Browse Product Catalogue</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Cart Items */}
          <section className="lg:col-span-8 rounded-xl border border-[#EDE3D4] bg-white shadow-2xs">
            <ul className="divide-y divide-slate-100">
              <AnimatePresence initial={false}>
              {cart.map((item) => {
                const avail = getCustomerAvailableQuantity(
                  item.productId,
                  inventory,
                  warehouses
                );
                const availLabel = getCustomerAvailability(avail);
                const outOfStock = avail <= 0;
                const exceeds = !outOfStock && item.quantity > avail;
                const categoryName = categoryLookup[item.productId] ?? 'General';
                const inlineWarn = qtyWarnings[item.productId];

                return (
                  <motion.li
                    key={item.productId}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#EDE3D4] bg-[#FAF5EC] p-2">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="h-12 w-12 object-contain"
                          />
                        ) : (
                          <Package className="h-7 w-7 text-slate-300" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-[#2B1E12]">
                            {item.productName}
                          </p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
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

                        <p className="text-[11px] text-[#6B5D4D]">
                          <span className="font-mono font-semibold text-[#C99A45]">
                            {item.sku}
                          </span>{' '}
                          &middot; {categoryName}
                        </p>

                        <p className="text-xs text-[#493722]">
                          {item.unitPrice > 0
                            ? `Unit Price: ₹${item.unitPrice.toLocaleString()}`
                            : 'Pricing confirmed during order processing'}
                        </p>

                        {outOfStock && (
                          <p className="flex items-center gap-1 text-[11px] font-semibold text-rose-600">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            Out of stock — remove or save for later before checkout.
                          </p>
                        )}
                        {exceeds && (
                          <p className="flex items-center gap-1 text-[11px] font-semibold text-rose-600">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            Requested quantity exceeds current availability ({avail}).
                          </p>
                        )}
                        {inlineWarn && !exceeds && !outOfStock && (
                          <p className="text-[11px] font-medium text-amber-700">
                            {inlineWarn}
                          </p>
                        )}

                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => onSaveForLater(item.productId)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C99A45] hover:underline cursor-pointer"
                          >
                            <Bookmark className="h-3 w-3" />
                            Save for Later
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.productId)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:underline cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Controls & Item Subtotal */}
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex items-center rounded-lg border border-[#EDE3D4]">
                        <button
                          type="button"
                          onClick={() =>
                            handleDirectInput(
                              item.productId,
                              String(item.quantity - 1),
                              avail
                            )
                          }
                          className="p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={Math.max(1, avail)}
                          value={item.quantity}
                          onChange={(e) =>
                            handleDirectInput(
                              item.productId,
                              e.target.value,
                              avail
                            )
                          }
                          className="w-12 border-x border-[#EDE3D4] py-1 text-center text-xs font-semibold tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleDirectInput(
                              item.productId,
                              String(item.quantity + 1),
                              avail
                            )
                          }
                          className="p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="w-28 text-right text-sm font-bold text-[#2B1E12] tabular-nums">
                        {item.unitPrice > 0
                          ? `₹${(item.unitPrice * item.quantity).toLocaleString()}`
                          : 'TBD'}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
              </AnimatePresence>
            </ul>
          </section>

          {/* Order Summary Panel */}
          <aside className="lg:col-span-4 h-fit rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-[#2B1E12]">Order Summary</h3>

            <dl className="space-y-2.5 border-t border-[#EDE3D4] pt-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#6B5D4D]">Total Product Types</dt>
                <dd className="font-semibold text-[#493722] tabular-nums">
                  {cart.length}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#6B5D4D]">Total Units</dt>
                <dd className="font-semibold text-[#493722] tabular-nums">
                  {totalQuantity}
                </dd>
              </div>

              {allItemsPriced ? (
                <>
                  <div className="flex justify-between">
                    <dt className="text-[#6B5D4D]">Subtotal</dt>
                    <dd className="font-semibold text-[#493722] tabular-nums">
                      ₹{subtotal.toLocaleString()}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[#EDE3D4] pt-2.5">
                    <dt className="font-bold text-[#2B1E12]">
                      Estimated Total
                    </dt>
                    <dd className="text-base font-bold text-[#C99A45] tabular-nums">
                      ₹{subtotal.toLocaleString()}
                    </dd>
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-[#EDE3D4] bg-[#FAF5EC] p-3 text-[11px] text-[#6B5D4D]">
                  Pricing for one or more items will be confirmed during order
                  processing.
                </div>
              )}
            </dl>

            {hasStockIssue && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] font-medium text-rose-700">
                Resolve out-of-stock or excess-quantity items before proceeding
                to checkout.
              </div>
            )}

            <button
              type="button"
              disabled={hasStockIssue}
              onClick={onProceedToCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C99A45] py-2.5 text-xs font-semibold text-white hover:bg-[#B48534] disabled:opacity-40 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onContinueShopping}
              className="w-full rounded-xl border border-[#EDE3D4] py-2 text-xs font-medium text-[#493722] hover:bg-slate-50 cursor-pointer"
            >
              Continue Shopping
            </button>
          </aside>
        </div>
      )}

      {/* Saved for Later Section */}
      {savedForLater.length > 0 && (
        <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#EDE3D4] pb-3">
            <h3 className="text-sm font-bold text-[#2B1E12]">
              Saved for Later ({savedForLater.length})
            </h3>
            <span className="text-[11px] text-[#6B5D4D]">
              Saved items are excluded from active cart count
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedForLater.map((item) => {
              const avail = getCustomerAvailableQuantity(
                item.productId,
                inventory,
                warehouses
              );
              return (
                <div
                  key={item.productId}
                  className="flex flex-col justify-between rounded-xl border border-[#EDE3D4] bg-[#FAF5EC]/60 p-4 text-xs"
                >
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-[#C99A45]">
                      {item.sku}
                    </p>
                    <p className="mt-1 font-bold text-[#2B1E12]">
                      {item.productName}
                    </p>
                    <p className="mt-1 text-[#6B5D4D]">
                      {item.unitPrice > 0
                        ? `₹${item.unitPrice.toLocaleString()}`
                        : 'Pricing confirmed at order'}
                    </p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      disabled={avail <= 0}
                      onClick={() => onMoveToCart(item.productId)}
                      className="flex-1 rounded-lg bg-[#C99A45] py-1.5 font-semibold text-white hover:bg-[#B48534] disabled:opacity-40 cursor-pointer"
                    >
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(item.productId)}
                      className="rounded-lg border border-[#EDE3D4] bg-white px-3 py-1.5 font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={clearConfirmOpen}
        title="Clear Shopping Cart?"
        description="This will remove all active items from your shopping cart."
        confirmLabel="Clear Cart"
        variant="danger"
        onConfirm={() => {
          onClearCart();
          setClearConfirmOpen(false);
        }}
        onCancel={() => setClearConfirmOpen(false)}
      />
    </div>
  );
}
