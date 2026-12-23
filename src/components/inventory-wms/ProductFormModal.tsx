'use client';

import React, { useEffect, useState } from 'react';
import { IndianRupee, Layers, Package, Plus } from 'lucide-react';
import {
  generateBarcodeValue,
  generateSkuCode,
} from '../../services/inventoryModuleService';
import type { InvCategory, InvProduct } from '../../types/inventoryModule';
import { ModalOverlay } from '../common/ModalOverlay';

const UOM_OPTIONS: Array<InvProduct['uom']> = ['Units', 'Boxes', 'Pallets', 'Kg'];

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none';
const LABEL_CLS = 'block text-[11px] font-semibold text-[#4A321F]';

export function ProductFormModal({
  open,
  editing,
  products,
  categories,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: InvProduct | null;
  products: InvProduct[];
  categories: InvCategory[];
  onClose: () => void;
  onSave: (p: InvProduct, isEdit: boolean) => void;
}) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [uom, setUom] = useState<'' | InvProduct['uom']>('');
  const [hsnCode, setHsnCode] = useState('');
  const [description, setDescription] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [taxRatePct, setTaxRatePct] = useState('');
  const [minStock, setMinStock] = useState('');
  const [reorderLevel, setReorderLevel] = useState('');
  const [maxStock, setMaxStock] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [preferredSupplier, setPreferredSupplier] = useState('');
  const [batchTracked, setBatchTracked] = useState(false);
  const [serialTracked, setSerialTracked] = useState(false);
  const [expiryTracked, setExpiryTracked] = useState(false);
  const [status, setStatus] = useState<InvProduct['status']>('Active');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editing) {
      setName(editing.name);
      setSku(editing.sku);
      setBarcode(editing.barcode);
      setCategory(editing.category);
      setBrand(editing.brand ?? '');
      setUom(editing.uom);
      setHsnCode(editing.hsnCode ?? '');
      setDescription(editing.description);
      setPurchasePrice(String(editing.purchasePrice));
      setSellingPrice(String(editing.sellingPrice));
      setTaxRatePct(editing.taxRatePct !== undefined ? String(editing.taxRatePct) : '');
      setMinStock(String(editing.minStock));
      setReorderLevel(String(editing.reorderLevel));
      setMaxStock(String(editing.maxStock));
      setWeightKg(editing.weightKg !== undefined ? String(editing.weightKg) : '');
      setDimensions(editing.dimensions ?? '');
      setPreferredSupplier(editing.preferredSupplier ?? '');
      setBatchTracked(editing.batchTracked);
      setSerialTracked(editing.serialTracked);
      setExpiryTracked(editing.expiryTracked);
      setStatus(editing.status);
    } else {
      setName(''); setSku(''); setBarcode(''); setCategory(''); setBrand('');
      setUom(''); setHsnCode(''); setDescription(''); setPurchasePrice('');
      setSellingPrice(''); setTaxRatePct(''); setMinStock(''); setReorderLevel('');
      setMaxStock(''); setWeightKg(''); setDimensions(''); setPreferredSupplier('');
      setBatchTracked(false); setSerialTracked(false); setExpiryTracked(false);
      setStatus('Active');
    }
  }, [open, editing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !category) {
      setError('Product name and category are required.');
      return;
    }
    const finalSku =
      sku.trim().toUpperCase() ||
      generateSkuCode('SKU', name.trim(), products.length + 1);
    const duplicate = products.some(
      (p) => p.sku.toUpperCase() === finalSku && p.id !== editing?.id
    );
    if (duplicate) {
      setError(`Duplicate SKU "${finalSku}" is not allowed.`);
      return;
    }
    onSave(
      {
        id: editing?.id ?? `IP-${Date.now().toString().slice(-4)}`,
        name: name.trim(),
        sku: finalSku,
        barcode: barcode.trim() || editing?.barcode || generateBarcodeValue(finalSku),
        qrValue: `WAREFLOW:${finalSku}`,
        category,
        uom: uom || 'Units',
        description: description.trim() || `${name.trim()} (${category})`,
        purchasePrice: Math.max(0, Number(purchasePrice) || 0),
        sellingPrice: Math.max(0, Number(sellingPrice) || 0),
        minStock: Math.max(0, Number(minStock) || 0),
        maxStock: Math.max(0, Number(maxStock) || 0),
        reorderLevel: Math.max(0, Number(reorderLevel) || 0),
        batchTracked,
        serialTracked,
        expiryTracked,
        status,
        brand: brand.trim() || undefined,
        hsnCode: hsnCode.trim() || undefined,
        taxRatePct: taxRatePct.trim() !== '' ? Number(taxRatePct) : undefined,
        weightKg: Number(weightKg) > 0 ? Number(weightKg) : undefined,
        dimensions: dimensions.trim() || undefined,
        preferredSupplier: preferredSupplier.trim() || undefined,
      },
      Boolean(editing)
    );
    onClose();
  };

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      subtitle="Inventory Suite · Product Catalogue"
      title={
        <>
          <Package className="h-4 w-4 text-[#C89238]" />
          {editing ? `Edit Product — ${editing.sku}` : 'Create New Product'}
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5 text-xs">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
            {error}
          </p>
        )}

        {/* Section 1: Identity & Classification */}
        <div className="space-y-3">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <Package className="h-3.5 w-3.5 text-[#C89238]" /> Identity &amp; Classification
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={`${LABEL_CLS} sm:col-span-2`}>
              Product Name *
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter product name" className={INPUT_CLS} />
            </label>
            <label className={LABEL_CLS}>
              SKU (Auto-generated if blank)
              <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. SKU-LAP-105" className={`${INPUT_CLS} font-mono uppercase`} />
            </label>
            <label className={LABEL_CLS}>
              Barcode (Auto-generated if blank)
              <input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="EAN / UPC barcode" className={`${INPUT_CLS} font-mono`} />
            </label>
            <label className={LABEL_CLS}>
              Category *
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={INPUT_CLS}>
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className={LABEL_CLS}>
              Brand / Manufacturer
              <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Dell, HP, Samsung" className={INPUT_CLS} />
            </label>
            <label className={LABEL_CLS}>
              Unit of Measure (UOM)
              <select value={uom} onChange={(e) => setUom(e.target.value as '' | InvProduct['uom'])} className={INPUT_CLS}>
                <option value="">Select unit</option>
                {UOM_OPTIONS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </label>
            <label className={LABEL_CLS}>
              HSN Code
              <input value={hsnCode} onChange={(e) => setHsnCode(e.target.value)} placeholder="e.g. 84713010" className={`${INPUT_CLS} font-mono`} />
            </label>
          </div>
          <label className={LABEL_CLS}>
            Description
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Key specifications, model number, or packing notes..." className={`${INPUT_CLS} resize-none`} />
          </label>
        </div>

        {/* Section 2: Pricing & Tax */}
        <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <IndianRupee className="h-3.5 w-3.5 text-[#C89238]" /> Pricing &amp; Tax
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className={LABEL_CLS}>
              Purchase Price (₹)
              <input type="number" min={0} value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} placeholder="Enter cost price" className={`${INPUT_CLS} tabular-nums`} />
            </label>
            <label className={LABEL_CLS}>
              Selling Price (₹)
              <input type="number" min={0} value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} placeholder="Enter selling price" className={`${INPUT_CLS} tabular-nums`} />
            </label>
            <label className={LABEL_CLS}>
              Default GST (%)
              <select value={taxRatePct} onChange={(e) => setTaxRatePct(e.target.value)} className={INPUT_CLS}>
                <option value="">Select GST %</option>
                {[0, 5, 12, 18, 28].map((r) => (
                  <option key={r} value={r}>{r}% GST</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Section 3: Stock Thresholds & Physical Specs */}
        <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <Layers className="h-3.5 w-3.5 text-[#C89238]" /> Stock Thresholds &amp; Specifications
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className={LABEL_CLS}>Min Stock Level<input type="number" min={0} value={minStock} onChange={(e) => setMinStock(e.target.value)} placeholder="e.g. 20" className={`${INPUT_CLS} tabular-nums`} /></label>
            <label className={LABEL_CLS}>Reorder Level<input type="number" min={0} value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} placeholder="e.g. 50" className={`${INPUT_CLS} tabular-nums`} /></label>
            <label className={LABEL_CLS}>Max Stock Capacity<input type="number" min={0} value={maxStock} onChange={(e) => setMaxStock(e.target.value)} placeholder="e.g. 500" className={`${INPUT_CLS} tabular-nums`} /></label>
            <label className={LABEL_CLS}>Weight (kg)<input type="number" min={0} step="0.01" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="Optional" className={`${INPUT_CLS} tabular-nums`} /></label>
            <label className={LABEL_CLS}>Dimensions (L×W×H)<input value={dimensions} onChange={(e) => setDimensions(e.target.value)} placeholder="e.g. 35×24×3 cm" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Preferred Supplier<input value={preferredSupplier} onChange={(e) => setPreferredSupplier(e.target.value)} placeholder="Optional vendor name" className={INPUT_CLS} /></label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] px-3.5 py-2.5">
            <div className="flex flex-wrap gap-4">
              <label className="flex cursor-pointer items-center gap-1.5 font-medium text-[#2B1E12]">
                <input type="checkbox" checked={batchTracked} onChange={(e) => setBatchTracked(e.target.checked)} className="h-3.5 w-3.5 accent-[#C99A45]" />
                Batch Tracked
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 font-medium text-[#2B1E12]">
                <input type="checkbox" checked={serialTracked} onChange={(e) => setSerialTracked(e.target.checked)} className="h-3.5 w-3.5 accent-[#C99A45]" />
                Serial Tracked
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 font-medium text-[#2B1E12]">
                <input type="checkbox" checked={expiryTracked} onChange={(e) => setExpiryTracked(e.target.checked)} className="h-3.5 w-3.5 accent-[#C99A45]" />
                Expiry (FEFO)
              </label>
            </div>
            <div className="inline-flex rounded-lg border border-[#DECBB0] bg-white p-0.5">
              {(['Active', 'Archived'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-[10px] font-bold ${
                    status === s ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A] hover:bg-[#FBF6EC]">
            Cancel
          </button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105">
            <Plus className="h-3.5 w-3.5" /> {editing ? 'Update Product' : 'Save Product'}
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}
