import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  MapPin,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { computeOrderAllocation } from '../../utils/orderAllocation';
import { CustomerCheckoutConfirmation } from './CustomerCheckoutConfirmation';
import type { DemoSessionUser } from '../../types/auth';
import type { CartItem, CustomerAddress } from '../../types/customer';
import type { ManagedOrder } from '../../types/orders';
import type { ProductWarehouseInventory } from '../../types/products';
import type { WarehouseRecord } from '../../types/warehouses';

interface CustomerCheckoutProps {
  currentUser: DemoSessionUser;
  cart: CartItem[];
  addresses: CustomerAddress[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  onAddAddress: (addr: Omit<CustomerAddress, 'id'>) => CustomerAddress;
  onPlaceOrder: (params: {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    address: CustomerAddress;
    cart: CartItem[];
  }) => { ok: true; order: ManagedOrder } | { ok: false; reason: string };
  onBackToCart: () => void;
  onViewOrder: (orderId: string) => void;
  onContinueShopping: () => void;
}

export function CustomerCheckout({
  currentUser,
  cart,
  addresses,
  inventory,
  warehouses,
  onAddAddress,
  onPlaceOrder,
  onBackToCart,
  onViewOrder,
  onContinueShopping,
}: CustomerCheckoutProps) {
  const [contactName, setContactName] = useState(currentUser.name);
  const [contactEmail, setContactEmail] = useState(currentUser.email);
  const [contactPhone, setContactPhone] = useState('+91 98400 20001');

  const defaultAddr =
    addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddr?.id ?? ''
  );

  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newRecipient, setNewRecipient] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newLine1, setNewLine1] = useState('');
  const [newLine2, setNewLine2] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPostal, setNewPostal] = useState('');
  const [newCountry, setNewCountry] = useState('India');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ManagedOrder | null>(
    null
  );

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? defaultAddr;

  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const shipping = subtotal > 0 ? 450 : 0;
  const tax = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + tax + shipping;

  // Section E: Order Confirmation
  if (confirmedOrder) {
    return (
      <CustomerCheckoutConfirmation
        order={confirmedOrder}
        onViewOrder={onViewOrder}
        onContinueShopping={onContinueShopping}
      />
    );
  }

  const handleSaveNewAddress = () => {
    setError(null);
    if (
      !newRecipient.trim() ||
      !newPhone.trim() ||
      !newLine1.trim() ||
      !newCity.trim() ||
      !newState.trim() ||
      !newPostal.trim()
    ) {
      setError('Please complete all required delivery address fields.');
      return;
    }
    const created = onAddAddress({
      recipientName: newRecipient.trim(),
      phone: newPhone.trim(),
      addressLine1: newLine1.trim(),
      addressLine2: newLine2.trim() || undefined,
      city: newCity.trim(),
      state: newState.trim(),
      postalCode: newPostal.trim(),
      country: newCountry.trim() || 'India',
      isDefault: addresses.length === 0,
    });
    setSelectedAddressId(created.id);
    setShowNewAddress(false);
    setNewRecipient('');
    setNewPhone('');
    setNewLine1('');
    setNewLine2('');
    setNewCity('');
    setNewState('');
    setNewPostal('');
  };

  const handleConfirmOrder = () => {
    if (isSubmitting) return;
    setError(null);

    if (!contactName.trim() || !contactEmail.trim() || !contactPhone.trim()) {
      setError('Please provide valid contact name, email, and phone.');
      return;
    }
    if (!selectedAddress) {
      setError('Please select or add a delivery address.');
      return;
    }
    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setIsSubmitting(true);
    // Pre-check all-or-nothing allocation before committing
    const allocationCheck = computeOrderAllocation(
      cart.map((c) => ({
        productId: c.productId,
        productName: c.productName,
        sku: c.sku,
        requestedQty: c.quantity,
      })),
      inventory,
      warehouses
    );

    if (!allocationCheck.canFulfillAll) {
      setIsSubmitting(false);
      setError(
        allocationCheck.rejectionReason ??
          'Order rejected: insufficient available stock to fulfil all items.'
      );
      return;
    }

    const res = onPlaceOrder({
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      address: selectedAddress,
      cart,
    });

    setIsSubmitting(false);
    if (!res.ok) {
      setError(res.reason);
      return;
    }
    setConfirmedOrder(res.order);
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBackToCart}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Shopping Cart</span>
      </button>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          {/* Section A: Customer Information */}
          <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              A. Customer Information
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Contact Name
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3 text-xs"
                />
              </div>
            </div>
          </section>

          {/* Section B: Delivery Address */}
          <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                B. Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowNewAddress((s) => !s)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A611E] hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showNewAddress ? 'Cancel' : 'Add New Address'}</span>
              </button>
            </div>

            {showNewAddress ? (
              <div className="grid gap-3 rounded-xl border border-[#EDE3D4] bg-slate-50 p-4 sm:grid-cols-2 text-xs">
                <input
                  type="text"
                  placeholder="Recipient Name *"
                  value={newRecipient}
                  onChange={(e) => setNewRecipient(e.target.value)}
                  className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3"
                />
                <input
                  type="tel"
                  placeholder="Phone Number *"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3"
                />
                <input
                  type="text"
                  placeholder="Address Line 1 *"
                  value={newLine1}
                  onChange={(e) => setNewLine1(e.target.value)}
                  className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3 sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Address Line 2 (optional)"
                  value={newLine2}
                  onChange={(e) => setNewLine2(e.target.value)}
                  className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3 sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="City *"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3"
                />
                <input
                  type="text"
                  placeholder="State *"
                  value={newState}
                  onChange={(e) => setNewState(e.target.value)}
                  className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3"
                />
                <input
                  type="text"
                  placeholder="Postal Code *"
                  value={newPostal}
                  onChange={(e) => setNewPostal(e.target.value)}
                  className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3"
                />
                <input
                  type="text"
                  placeholder="Country"
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3"
                />
                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNewAddress}
                    className="rounded-lg bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
                  >
                    Save &amp; Select Address
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => {
                  const selected = selectedAddress?.id === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`rounded-xl border p-4 text-left text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#C99A45] bg-[#FBF0D9]/50'
                          : 'border-[#EDE3D4] hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">
                          {addr.recipientName}
                        </span>
                        {addr.isDefault && (
                          <span className="rounded bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold text-[#493722]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1 flex items-start gap-1 text-slate-600">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C99A45]" />
                        <span>
                          {addr.addressLine1}
                          {addr.addressLine2 ? `, ${addr.addressLine2}` : ''},{' '}
                          {addr.city}, {addr.state} {addr.postalCode}
                        </span>
                      </p>
                      <p className="mt-1 text-slate-500">{addr.phone}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section D: Order Review */}
          <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              D. Order Review
            </h2>
            <ul className="divide-y divide-slate-100 text-xs">
              {cart.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {item.productName}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {item.sku} &middot; Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-bold text-slate-900 tabular-nums">
                    ₹{(item.unitPrice * item.quantity).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Section C: Order Summary */}
        <aside className="lg:col-span-4 h-fit rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900">C. Order Summary</h2>
          <dl className="space-y-2.5 border-t border-[#EDE3D4] pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Subtotal</dt>
              <dd className="font-semibold tabular-nums">
                ₹{subtotal.toLocaleString()}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Estimated GST (18%)</dt>
              <dd className="font-semibold tabular-nums">
                ₹{tax.toLocaleString()}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Shipping Charges</dt>
              <dd className="font-semibold tabular-nums">
                ₹{shipping.toLocaleString()}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[#EDE3D4] pt-2.5">
              <dt className="font-bold text-slate-900">Grand Total</dt>
              <dd className="text-base font-bold text-[#8A611E] tabular-nums">
                ₹{grandTotal.toLocaleString()}
              </dd>
            </div>
          </dl>

          <div className="rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#C99A45] mt-0.5" />
            <span>
              All-or-nothing stock validation: your order is placed only when
              all requested units can be reserved.
            </span>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleConfirmOrder}
            className="w-full rounded-xl bg-[#C99A45] py-3 text-xs font-semibold text-white hover:bg-[#B48534] disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Validating & Placing Order...' : 'Place Order'}
          </button>
        </aside>
      </div>
    </div>
  );
}
