'use client';

import React, { useState } from 'react';
import { MapPin, ShoppingCart, User } from 'lucide-react';
import type { ErpCustomer } from '../../types/erpModules';
import type { TenantInventoryItem, TenantWarehouse } from '../../types/saas';
import { ModalOverlay } from '../common/ModalOverlay';

export interface CreateSalesOrderExtras {
  unitPrice: number;
  taxPct: number;
  shippingCharges: number;
  notes?: string;
}

export function CreateSalesOrderModal({
  open,
  customers,
  warehouses,
  inventory,
  onClose,
  onSubmit,
}: {
  open: boolean;
  customers: ErpCustomer[];
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  onClose: () => void;
  onSubmit: (
    customerId: string,
    warehouseId: string,
    sku: string,
    qty: number,
    discountPct: number,
    extras: CreateSalesOrderExtras
  ) => string | null;
}) {
  const activeCustomers = customers.filter((c) => c.status === 'Active');
  const [customerId, setCustomerId] = useState(
    activeCustomers[0]?.id ?? customers[0]?.id ?? ''
  );
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? '');
  const [sku, setSku] = useState(inventory[0]?.sku ?? '');
  const [qty, setQty] = useState(4);
  const [unitPrice, setUnitPrice] = useState(inventory[0]?.unitPrice || 4500);
  const [discountPct, setDiscountPct] = useState(0);
  const [taxPct, setTaxPct] = useState(18);
  const [shippingCharges, setShippingCharges] = useState(450);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selectedCustomer = customers.find((c) => c.id === customerId);
  const selectedItem =
    inventory.find((i) => i.sku === sku && i.warehouseId === warehouseId) ??
    inventory.find((i) => i.sku === sku);
  const available = selectedItem
    ? Math.max(0, selectedItem.onHand - selectedItem.reserved)
    : 0;

  const grossSubtotal = qty * unitPrice;
  const discountAmt = Math.round((grossSubtotal * discountPct) / 100);
  const taxable = Math.max(0, grossSubtotal - discountAmt);
  const gst = Math.round((taxable * taxPct) / 100);
  const grandTotal = taxable + gst + shippingCharges;

  const handleSkuChange = (nextSku: string) => {
    setSku(nextSku);
    setError(null);
    const found = inventory.find((i) => i.sku === nextSku);
    if (found?.unitPrice) setUnitPrice(found.unitPrice);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (qty > available) {
      setError(`Insufficient available stock (${available} unit(s) available).`);
      return;
    }
    const err = onSubmit(customerId, warehouseId, sku, qty, discountPct, {
      unitPrice,
      taxPct,
      shippingCharges,
      notes: notes.trim() || undefined,
    });
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onClose();
  };

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      subtitle="Sales · Stock Reservation"
      title={
        <>
          <ShoppingCart className="h-4 w-4 text-[#C89238]" />
          Create Sales Order
        </>
      }
    >
      <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 font-medium text-rose-700">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="font-semibold text-[#4A321F]">
            Customer *
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12]"
            >
              {activeCustomers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.businessName}
                </option>
              ))}
            </select>
          </label>
          <label className="font-semibold text-[#4A321F]">
            Fulfilment Warehouse *
            <select
              value={warehouseId}
              onChange={(e) => {
                setWarehouseId(e.target.value);
                setError(null);
              }}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12]"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.city})
                </option>
              ))}
            </select>
          </label>
        </div>

        {selectedCustomer && (
          <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3 text-[11px] sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-1 font-bold text-[#2B1E12]">
                <User className="h-3.5 w-3.5 text-[#C89238]" />
                {selectedCustomer.name} ({selectedCustomer.category})
              </p>
              <p className="mt-0.5 text-[#7A634A]">
                {selectedCustomer.email} · {selectedCustomer.phone}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-[#8A7055]">
                GST: {selectedCustomer.gstNumber}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 font-bold text-[#2B1E12]">
                <MapPin className="h-3.5 w-3.5 text-[#C89238]" />
                Shipping Address
              </p>
              <p className="mt-0.5 text-[#7A634A]">
                {selectedCustomer.shippingAddress}
              </p>
            </div>
          </div>
        )}

        <label className="block font-semibold text-[#4A321F]">
          Product / SKU *
          <select
            value={sku}
            onChange={(e) => handleSkuChange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12]"
          >
            {inventory.map((i) => (
              <option key={i.id} value={i.sku}>
                {i.name} ({i.sku}) — Avail: {Math.max(0, i.onHand - i.reserved)}
              </option>
            ))}
          </select>
          <span
            className={`mt-1 block text-[10px] font-semibold ${
              qty > available ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            Available to reserve: {available} unit(s)
            {selectedItem ? ` · Unit Price: ₹${selectedItem.unitPrice.toLocaleString('en-IN')}` : ''}
          </span>
        </label>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="font-semibold text-[#4A321F]">
            Quantity *
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => {
                setQty(Math.max(1, Number(e.target.value)));
                setError(null);
              }}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal tabular-nums"
              required
            />
          </label>
          <label className="font-semibold text-[#4A321F]">
            Unit Price (₹)
            <input
              type="number"
              min={1}
              value={unitPrice}
              onChange={(e) => setUnitPrice(Math.max(1, Number(e.target.value)))}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal tabular-nums"
              required
            />
          </label>
          <label className="font-semibold text-[#4A321F]">
            Discount (%)
            <input
              type="number"
              min={0}
              max={50}
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal tabular-nums"
            />
          </label>
          <label className="font-semibold text-[#4A321F]">
            GST / Tax (%)
            <select
              value={taxPct}
              onChange={(e) => setTaxPct(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal"
            >
              {[0, 5, 12, 18, 28].map((rate) => (
                <option key={rate} value={rate}>
                  {rate}% GST
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="font-semibold text-[#4A321F]">
            Shipping Charges (₹)
            <input
              type="number"
              min={0}
              value={shippingCharges}
              onChange={(e) =>
                setShippingCharges(Math.max(0, Number(e.target.value)))
              }
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal tabular-nums"
            />
          </label>
          <label className="font-semibold text-[#4A321F] sm:col-span-2">
            Order Notes / Dispatch Instructions (Optional)
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Fragile cargo, include packing slip..."
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] px-4 py-3 text-[11px]">
          <span className="text-[#7A634A]">
            Subtotal: <strong className="text-[#2B1E12]">₹{grossSubtotal.toLocaleString('en-IN')}</strong> · Discount:{' '}
            <strong className="text-emerald-700">-₹{discountAmt.toLocaleString('en-IN')}</strong> · GST ({taxPct}%):{' '}
            <strong className="text-[#2B1E12]">₹{gst.toLocaleString('en-IN')}</strong> · Ship:{' '}
            <strong className="text-[#2B1E12]">₹{shippingCharges.toLocaleString('en-IN')}</strong>
          </span>
          <span className="text-base font-extrabold text-[#2B1E12] tabular-nums">
            ₹{grandTotal.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105"
          >
            Create Order
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}
