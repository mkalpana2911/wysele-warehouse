import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Plus,
  Trash2,
} from 'lucide-react';
import { PRODUCT_UNIT_PRICES } from '../../data/mockOrdersData';
import type { ManagedOrder, OrderCustomerInfo } from '../../types/orders';
import type {
  Product,
  ProductWarehouseInventory,
} from '../../types/products';
import type { WarehouseRecord } from '../../types/warehouses';
import {
  computeOrderAllocation,
  type OrderAllocationPreview,
} from '../../utils/orderAllocation';

interface DraftLine {
  productId: string;
  productName: string;
  sku: string;
  requestedQty: number;
  unitPrice: number;
}

interface CreateOrderViewProps {
  products: Product[];
  warehouses: WarehouseRecord[];
  inventoryRecords: ProductWarehouseInventory[];
  editingOrder?: ManagedOrder | null;
  onCancel: () => void;
  onSubmitOrder: (payload: {
    mode: 'draft' | 'place';
    customer: OrderCustomerInfo;
    lines: DraftLine[];
    allocation: OrderAllocationPreview;
    subtotal: number;
    tax: number;
    shippingCharges: number;
    totalAmount: number;
    customerNotes: string;
    internalNotes: string;
    editingOrderId?: string;
  }) => void;
}

export function CreateOrderView({
  products,
  warehouses,
  inventoryRecords,
  editingOrder,
  onCancel,
  onSubmitOrder,
}: CreateOrderViewProps) {
  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'Active'),
    [products]
  );

  const [customer, setCustomer] = useState<OrderCustomerInfo>(() =>
    editingOrder
      ? { ...editingOrder.customer }
      : {
          customerId: `CUST-${Math.floor(1200 + Math.random() * 800)}`,
          name: '',
          email: '',
          phone: '',
          deliveryAddress: '',
        }
  );

  const [lines, setLines] = useState<DraftLine[]>(() =>
    editingOrder
      ? editingOrder.items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          sku: item.sku,
          requestedQty: item.requestedQty,
          unitPrice: item.unitPrice,
        }))
      : activeProducts[0]
        ? [
            {
              productId: activeProducts[0].id,
              productName: activeProducts[0].name,
              sku: activeProducts[0].sku,
              requestedQty: 2,
              unitPrice: PRODUCT_UNIT_PRICES[activeProducts[0].id] ?? 10000,
            },
          ]
        : []
  );

  const [selectedAddProductId, setSelectedAddProductId] = useState<string>(
    activeProducts[1]?.id ?? activeProducts[0]?.id ?? ''
  );
  const [addQty, setAddQty] = useState<string>('1');
  const [customerNotes, setCustomerNotes] = useState<string>(
    editingOrder?.customerNotes ?? ''
  );
  const [internalNotes, setInternalNotes] = useState<string>(
    editingOrder?.internalNotes ?? ''
  );
  const [errors, setErrors] = useState<string | null>(null);

  const allocationPreview = useMemo(
    () => computeOrderAllocation(lines, inventoryRecords, warehouses),
    [lines, inventoryRecords, warehouses]
  );

  const totals = useMemo(() => {
    const totalQuantity = lines.reduce((sum, l) => sum + l.requestedQty, 0);
    const subtotal = lines.reduce(
      (sum, l) => sum + l.requestedQty * l.unitPrice,
      0
    );
    const tax = Math.round(subtotal * 0.18);
    const shippingCharges = subtotal === 0 || subtotal >= 25000 ? 0 : 450;
    const grandTotal = subtotal + tax + shippingCharges;
    return { totalQuantity, subtotal, tax, shippingCharges, grandTotal };
  }, [lines]);

  const handleAddProductLine = () => {
    const prod = activeProducts.find((p) => p.id === selectedAddProductId);
    if (!prod) return;
    const qty = Math.max(1, Number.parseInt(addQty, 10) || 1);

    setLines((prev) => {
      const existing = prev.find((l) => l.productId === prod.id);
      if (existing) {
        // Merge quantities to prevent duplicate product lines
        return prev.map((l) =>
          l.productId === prod.id
            ? { ...l, requestedQty: l.requestedQty + qty }
            : l
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          requestedQty: qty,
          unitPrice: PRODUCT_UNIT_PRICES[prod.id] ?? 10000,
        },
      ];
    });
    setAddQty('1');
    setErrors(null);
  };

  const handleUpdateLineQty = (productId: string, nextQty: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.productId === productId
          ? { ...l, requestedQty: Math.max(1, nextQty) }
          : l
      )
    );
  };

  const handleRemoveLine = (productId: string) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId));
  };

  const handleAction = (mode: 'draft' | 'place') => {
    if (!customer.name.trim()) {
      setErrors('Customer Name is required.');
      return;
    }
    if (!customer.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      setErrors('A valid Customer Email is required.');
      return;
    }
    if (!customer.deliveryAddress.trim()) {
      setErrors('Delivery Address is required.');
      return;
    }
    if (lines.length === 0) {
      setErrors('Add at least one product line to the order.');
      return;
    }

    setErrors(null);
    onSubmitOrder({
      mode,
      customer: {
        customerId: customer.customerId.trim() || 'CUST-NEW',
        name: customer.name.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim() || 'N/A',
        deliveryAddress: customer.deliveryAddress.trim(),
      },
      lines,
      allocation: allocationPreview,
      subtotal: totals.subtotal,
      tax: totals.tax,
      shippingCharges: totals.shippingCharges,
      totalAmount: totals.grandTotal,
      customerNotes: customerNotes.trim(),
      internalNotes: internalNotes.trim(),
      editingOrderId: editingOrder?.id,
    });
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Orders</span>
        </button>
        <span className="text-xs font-medium text-slate-500">
          {editingOrder ? `Editing ${editingOrder.id}` : 'New Customer Order'}
        </span>
      </div>

      {errors && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {errors}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Column: Customer Info, Order Items, Warehouse Allocation Preview */}
        <div className="xl:col-span-8 space-y-6">
          {/* A. Customer Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
              A. Customer Information
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Customer Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={customer.name}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, name: e.target.value }))
                  }
                  placeholder="e.g. Horizon Tech Pvt Ltd"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Customer ID
                </label>
                <input
                  type="text"
                  value={customer.customerId}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, customerId: e.target.value }))
                  }
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Customer Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={customer.email}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, email: e.target.value }))
                  }
                  placeholder="orders@horizontech.in"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Contact Number
                </label>
                <input
                  type="tel"
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, phone: e.target.value }))
                  }
                  placeholder="+91 98490 00112"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Delivery Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={customer.deliveryAddress}
                  onChange={(e) =>
                    setCustomer((c) => ({
                      ...c,
                      deliveryAddress: e.target.value,
                    }))
                  }
                  placeholder="Street, Area, City, State, Postal Code"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* B. Order Items */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
              B. Order Items
            </h3>

            {/* Add Line Bar */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Select Product
                </label>
                <select
                  value={selectedAddProductId}
                  onChange={(e) => setSelectedAddProductId(e.target.value)}
                  className={inputClass}
                >
                  {activeProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-full sm:w-28">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Qty
                </label>
                <input
                  type="number"
                  min={1}
                  value={addQty}
                  onChange={(e) => setAddQty(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button
                type="button"
                onClick={handleAddProductLine}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            {/* Lines Table */}
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-3 py-2.5">Product</th>
                    <th className="px-3 py-2.5">SKU</th>
                    <th className="px-3 py-2.5 text-center">Qty</th>
                    <th className="px-3 py-2.5 text-right">Unit Price</th>
                    <th className="px-3 py-2.5 text-right">Line Total</th>
                    <th className="px-3 py-2.5 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lines.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-3 py-6 text-center text-slate-500"
                      >
                        No items added yet. Select a product above.
                      </td>
                    </tr>
                  ) : (
                    lines.map((line) => (
                      <tr key={line.productId}>
                        <td className="px-3 py-2.5 font-medium text-slate-900">
                          {line.productName}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-indigo-600">
                          {line.sku}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <input
                            type="number"
                            min={1}
                            value={line.requestedQty}
                            onChange={(e) =>
                              handleUpdateLineQty(
                                line.productId,
                                Number.parseInt(e.target.value, 10) || 1
                              )
                            }
                            className="w-16 rounded border border-slate-200 px-2 py-1 text-center text-xs tabular-nums"
                          />
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                          ₹{line.unitPrice.toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                          ₹
                          {(line.requestedQty * line.unitPrice).toLocaleString(
                            'en-IN'
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(line.productId)}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            aria-label={`Remove ${line.productName}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* C. Warehouse Allocation Preview */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  C. Warehouse Allocation Preview
                </h3>
                <p className="text-xs text-slate-500">
                  Deterministic single-warehouse-first allocation with
                  all-or-nothing reservation
                </p>
              </div>
              {lines.length > 0 && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    allocationPreview.canFulfillAll
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-rose-200 bg-rose-50 text-rose-700'
                  }`}
                >
                  {allocationPreview.canFulfillAll ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      <span>All Lines Reservable</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-3 w-3" />
                      <span>Insufficient Stock</span>
                    </>
                  )}
                </span>
              )}
            </div>

            {!allocationPreview.canFulfillAll &&
              allocationPreview.rejectionReason && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <strong>All-or-Nothing Policy:</strong>{' '}
                  {allocationPreview.rejectionReason} Placing this order will
                  record it as <strong>Rejected</strong> with zero partial
                  reservations.
                </div>
              )}

            <div className="space-y-3">
              {allocationPreview.lines.map((line) => (
                <div
                  key={line.productId}
                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-slate-900">
                        {line.productName}
                      </span>{' '}
                      <span className="font-mono text-[11px] text-indigo-600">
                        ({line.sku})
                      </span>
                    </div>
                    <span className="text-xs font-medium text-slate-700 tabular-nums">
                      Requested: {line.requestedQty} &middot; Network Available:{' '}
                      {line.totalAvailable}
                    </span>
                  </div>

                  <p
                    className={`mt-1.5 text-xs font-medium ${
                      line.fulfilled ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {line.explanation}
                  </p>

                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {line.warehouseBreakdown.map((wh) => (
                      <div
                        key={wh.warehouseId}
                        className={`rounded border px-2.5 py-2 text-[11px] ${
                          wh.allocatedQty > 0
                            ? 'border-indigo-300 bg-indigo-50/60'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <p className="font-medium text-slate-800 truncate">
                          {wh.warehouseName}
                        </p>
                        <div className="mt-1 flex justify-between text-slate-500 tabular-nums">
                          <span>Avail: {wh.availableQty}</span>
                          <span className="font-semibold text-indigo-700">
                            Alloc: {wh.allocatedQty}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: D. Order Summary & Notes */}
        <div className="xl:col-span-4 space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4 sticky top-20">
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
              D. Order Summary
            </h3>

            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Total Items</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {lines.length} SKUs
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Total Quantity</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {totals.totalQuantity} units
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  ₹{totals.subtotal.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tax (18% GST)</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  ₹{totals.tax.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Shipping Charges</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {totals.shippingCharges === 0
                    ? 'Free'
                    : `₹${totals.shippingCharges.toLocaleString('en-IN')}`}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-sm font-bold text-slate-900">
                <dt>Grand Total</dt>
                <dd className="tabular-nums">
                  ₹{totals.grandTotal.toLocaleString('en-IN')}
                </dd>
              </div>
            </dl>

            <div className="space-y-3 border-t border-slate-100 pt-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Customer Notes
                </label>
                <textarea
                  rows={2}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Delivery instructions..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Internal Notes
                </label>
                <textarea
                  rows={2}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Fulfilment team notes..."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => handleAction('place')}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                Place Order
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleAction('draft')}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
