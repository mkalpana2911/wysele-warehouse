'use client';

import React, { useState } from 'react';
import { Building2, Calendar, Package, Warehouse } from 'lucide-react';
import type { ErpSupplier } from '../../types/erpModules';
import type { TenantInventoryItem, TenantWarehouse } from '../../types/saas';
import { ModalOverlay } from '../common/ModalOverlay';

export interface CreatePoExtras {
  expectedDelivery: string;
  paymentTerms: string;
  taxPct: number;
  notes?: string;
}

export function CreatePurchaseOrderModal({
  open,
  suppliers,
  warehouses,
  inventory,
  onClose,
  onSubmit,
}: {
  open: boolean;
  suppliers: ErpSupplier[];
  warehouses: TenantWarehouse[];
  inventory: TenantInventoryItem[];
  onClose: () => void;
  onSubmit: (
    supplierId: string,
    warehouseId: string,
    sku: string,
    qty: number,
    unitPrice: number,
    extras: CreatePoExtras
  ) => void;
}) {
  const activeSuppliers = suppliers.filter((s) => s.status === 'Active');
  const [supplierId, setSupplierId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [sku, setSku] = useState('');
  const [qty, setQty] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [taxPct, setTaxPct] = useState('');
  const [expectedDelivery, setExpectedDelivery] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const selectedSupplier = suppliers.find((s) => s.id === supplierId);
  const selectedWarehouse = warehouses.find((w) => w.id === warehouseId);
  const selectedItem = inventory.find((i) => i.sku === sku);

  const parsedQty = Number(qty) || 0;
  const parsedPrice = Number(unitPrice) || 0;
  const parsedTax = Number(taxPct) || 0;

  const subtotal = parsedQty * parsedPrice;
  const gst = Math.round((subtotal * parsedTax) / 100);
  const grandTotal = subtotal + gst;

  const resetForm = () => {
    setSupplierId('');
    setWarehouseId('');
    setSku('');
    setQty('');
    setUnitPrice('');
    setTaxPct('');
    setExpectedDelivery('');
    setPaymentTerms('');
    setNotes('');
    setFormError(null);
  };

  const handleSkuChange = (nextSku: string) => {
    setSku(nextSku);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || !warehouseId || !sku || !expectedDelivery || !paymentTerms) {
      setFormError('Please fill in all required purchase order fields.');
      return;
    }
    if (parsedQty <= 0 || parsedPrice <= 0) {
      setFormError('Quantity and Unit Price must be greater than 0.');
      return;
    }
    setFormError(null);
    onSubmit(supplierId, warehouseId, sku, parsedQty, parsedPrice, {
      expectedDelivery,
      paymentTerms,
      taxPct: parsedTax,
      notes: notes.trim() || undefined,
    });
    resetForm();
    onClose();
  };

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      subtitle="Procurement · Inbound Restock"
      title={
        <>
          <Package className="h-4 w-4 text-[#C89238]" />
          Create Purchase Order (PO)
        </>
      }
    >
      <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
        {formError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
            {formError}
          </p>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="font-semibold text-[#4A321F]">
            Supplier *
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12]"
              required
            >
              <option value="">Select supplier</option>
              {activeSuppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.companyName}
                </option>
              ))}
            </select>
          </label>
          <label className="font-semibold text-[#4A321F]">
            Destination Warehouse *
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12]"
              required
            >
              <option value="">Select destination warehouse</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.city})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Supplier & Warehouse Preview (shown once selected) */}
        {(selectedSupplier || selectedWarehouse) && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {selectedSupplier && (
            <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3 text-[11px] text-[#523E29]">
              <p className="flex items-center gap-1 font-bold text-[#2B1E12]">
                <Building2 className="h-3.5 w-3.5 text-[#C89238]" />
                {selectedSupplier.contactPerson}
              </p>
              <p className="mt-0.5 text-[#7A634A]">
                {selectedSupplier.email} · {selectedSupplier.phone}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-[#8A7055]">
                GST: {selectedSupplier.gstNumber}
              </p>
            </div>
          )}
          {selectedWarehouse && (
            <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3 text-[11px] text-[#523E29]">
              <p className="flex items-center gap-1 font-bold text-[#2B1E12]">
                <Warehouse className="h-3.5 w-3.5 text-[#C89238]" />
                {selectedWarehouse.code}
              </p>
              <p className="mt-0.5 text-[#7A634A]">
                {selectedWarehouse.address}, {selectedWarehouse.city},{' '}
                {selectedWarehouse.state}
              </p>
            </div>
          )}
        </div>
        )}

        {/* Item, Qty, Price, Tax */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <label className="font-semibold text-[#4A321F] sm:col-span-12">
            Item / SKU *
            <select
              value={sku}
              onChange={(e) => handleSkuChange(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal text-[#2B1E12]"
              required
            >
              <option value="">Select item / SKU</option>
              {inventory.map((i) => (
                <option key={i.id} value={i.sku}>
                  {i.name} ({i.sku}) — On Hand: {i.onHand}
                </option>
              ))}
            </select>
            {selectedItem && (
              <span className="mt-1 block text-[10px] font-normal text-[#7A634A]">
                Bin: <strong>{selectedItem.location}</strong> · Current On Hand:{' '}
                <strong>{selectedItem.onHand}</strong> · Reorder Level:{' '}
                <strong>{selectedItem.reorderLevel}</strong>
              </span>
            )}
          </label>
          <label className="font-semibold text-[#4A321F] sm:col-span-4">
            Quantity *
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Enter quantity"
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal tabular-nums placeholder:text-[#9A8A76]"
              required
            />
          </label>
          <label className="font-semibold text-[#4A321F] sm:col-span-4">
            Unit Price (₹) *
            <input
              type="number"
              min={1}
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              placeholder="Enter unit price"
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal tabular-nums placeholder:text-[#9A8A76]"
              required
            />
          </label>
          <label className="font-semibold text-[#4A321F] sm:col-span-4">
            GST / Tax (%)
            <select
              value={taxPct}
              onChange={(e) => setTaxPct(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal"
            >
              <option value="">Select GST %</option>
              {[0, 5, 12, 18, 28].map((rate) => (
                <option key={rate} value={rate}>
                  {rate}% GST
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Delivery Date & Payment Terms */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="font-semibold text-[#4A321F]">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[#C89238]" /> Expected Delivery
              Date *
            </span>
            <input
              type="date"
              value={expectedDelivery}
              onChange={(e) => setExpectedDelivery(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal"
              required
            />
          </label>
          <label className="font-semibold text-[#4A321F]">
            Payment Terms *
            <select
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal"
              required
            >
              <option value="">Select payment terms</option>
              <option value="Net 30">Net 30 Days</option>
              <option value="Net 15">Net 15 Days</option>
              <option value="Net 60">Net 60 Days</option>
              <option value="Advance 50%">Advance 50% / Balance on GRN</option>
              <option value="Immediate / COD">Immediate / COD</option>
            </select>
          </label>
          <label className="font-semibold text-[#4A321F] sm:col-span-2">
            Delivery Instructions / PO Notes (Optional)
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Deliver to Dock #2 before 4 PM, attach e-Way bill & batch COA..."
              className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-normal"
            />
          </label>
        </div>

        {/* Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5D4B8] bg-[#FBF6EC] px-4 py-3 text-[11px]">
          <span className="text-[#7A634A]">
            Subtotal: <strong className="text-[#2B1E12]">₹{subtotal.toLocaleString('en-IN')}</strong> · GST ({parsedTax}%):{' '}
            <strong className="text-[#2B1E12]">₹{gst.toLocaleString('en-IN')}</strong> · Terms:{' '}
            <strong className="text-[#2B1E12]">{paymentTerms || 'Not selected'}</strong>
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
            Create Purchase Order
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}
