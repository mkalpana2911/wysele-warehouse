'use client';

import React, { useMemo, useState } from 'react';
import {
  Barcode,
  Check,
  Copy,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { InvProduct } from '../../types/inventoryModule';
import { ModalOverlay } from '../common/ModalOverlay';

type BarcodeFormat = 'EAN-13' | 'CODE-128' | 'UPC-A' | 'QR Label';
type LabelVariant =
  | 'Primary Unit'
  | 'Inner Pack'
  | 'Master Carton'
  | 'Batch / Lot'
  | 'Promotional';

interface BarcodeLabelRecord {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  barcode: string;
  format: BarcodeFormat;
  variant: LabelVariant;
  batchNo?: string;
  expiryDate?: string;
  printQty: number;
  isCustom: boolean;
}

const FORMAT_OPTIONS: BarcodeFormat[] = ['EAN-13', 'CODE-128', 'UPC-A', 'QR Label'];
const VARIANT_OPTIONS: LabelVariant[] = [
  'Primary Unit',
  'Inner Pack',
  'Master Carton',
  'Batch / Lot',
  'Promotional',
];

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none';
const LABEL_CLS = 'block text-[11px] font-semibold text-[#4A321F]';

function generateRandomCode(format: BarcodeFormat, sku: string): string {
  const digits = (len: number) =>
    Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('');
  if (format === 'EAN-13') return `890${digits(10)}`;
  if (format === 'UPC-A') return `0${digits(11)}`;
  if (format === 'CODE-128') {
    const clean = sku.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 6) || 'ITEM';
    return `WF-${clean}-${digits(4)}`;
  }
  return `QR-${digits(8)}`;
}

function BarcodeSvg({ value, format }: { value: string; format: BarcodeFormat }) {
  const chars = value.split('');
  const bars = chars.flatMap((ch, idx) => {
    const code = ch.charCodeAt(0);
    return [
      { w: (code % 3) + 1.5, dark: true, k: `${idx}-a` },
      { w: ((code >> 1) % 2) + 1, dark: false, k: `${idx}-b` },
      { w: ((code >> 2) % 2) + 1, dark: true, k: `${idx}-c` },
      { w: 1, dark: false, k: `${idx}-d` },
    ];
  });

  if (format === 'QR Label') {
    return (
      <div className="flex flex-col items-center gap-1">
        <QrCode className="h-14 w-14 text-[#2B1E12]" />
        <p className="font-mono text-[10px] tracking-widest text-[#493722]">{value}</p>
      </div>
    );
  }

  let cursor = 6;
  return (
    <div>
      <svg viewBox="0 0 220 40" className="mx-auto h-10 w-full max-w-[210px]" aria-label={`Barcode ${value}`}>
        {/* Start guard */}
        <rect x={2} y={2} width={1.8} height={36} fill="#2B1E12" />
        <rect x={5} y={2} width={1.2} height={36} fill="#2B1E12" />
        {bars.map((bar) => {
          const x = cursor;
          cursor += bar.w;
          if (cursor > 210) return null;
          return bar.dark ? (
            <rect key={bar.k} x={x} y={2} width={bar.w} height={32} fill="#2B1E12" />
          ) : null;
        })}
        {/* End guard */}
        <rect x={213} y={2} width={1.2} height={36} fill="#2B1E12" />
        <rect x={216} y={2} width={1.8} height={36} fill="#2B1E12" />
      </svg>
      <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-[#493722]">{value}</p>
    </div>
  );
}

export function InventorySkuBarcodeView({ products }: { products: InvProduct[] }) {
  const [lookup, setLookup] = useState('');
  const [customLabels, setCustomLabels] = useState<BarcodeLabelRecord[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [productId, setProductId] = useState('');
  const [format, setFormat] = useState<BarcodeFormat>('EAN-13');
  const [variant, setVariant] = useState<LabelVariant>('Master Carton');
  const [barcodeValue, setBarcodeValue] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [printQty, setPrintQty] = useState('1');
  const [formError, setFormError] = useState<string | null>(null);

  const allLabels = useMemo<BarcodeLabelRecord[]>(() => {
    const base: BarcodeLabelRecord[] = products.map((p) => ({
      id: `BASE-${p.id}`,
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      barcode: p.barcode,
      format: 'EAN-13',
      variant: 'Primary Unit',
      printQty: 1,
      isCustom: false,
    }));
    return [...customLabels, ...base];
  }, [products, customLabels]);

  const filtered = useMemo(() => {
    const q = lookup.trim().toLowerCase();
    if (!q) return allLabels;
    return allLabels.filter(
      (l) =>
        l.sku.toLowerCase().includes(q) ||
        l.barcode.toLowerCase().includes(q) ||
        l.productName.toLowerCase().includes(q) ||
        (l.batchNo ?? '').toLowerCase().includes(q) ||
        l.variant.toLowerCase().includes(q)
    );
  }, [allLabels, lookup]);

  const openModal = (presetProductId?: string) => {
    const prod = products.find((p) => p.id === presetProductId);
    setProductId(presetProductId ?? '');
    setFormat('EAN-13');
    setVariant('Master Carton');
    setBarcodeValue(prod ? generateRandomCode('EAN-13', prod.sku) : '');
    setBatchNo('');
    setExpiryDate('');
    setPrintQty('1');
    setFormError(null);
    setShowModal(true);
  };

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const handleCreateLabel = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find((p) => p.id === productId);
    if (!product) {
      setFormError('Please select a product.');
      return;
    }
    const finalCode = barcodeValue.trim() || generateRandomCode(format, product.sku);
    if (allLabels.some((l) => l.barcode.toUpperCase() === finalCode.toUpperCase())) {
      setFormError(`Barcode "${finalCode}" already exists. Click Auto-Generate for a unique code.`);
      return;
    }
    setCustomLabels((prev) => [
      {
        id: `LBL-${Date.now().toString().slice(-6)}`,
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        barcode: finalCode,
        format,
        variant,
        batchNo: batchNo.trim() || undefined,
        expiryDate: expiryDate || undefined,
        printQty: Math.max(1, Number(printQty) || 1),
        isCustom: true,
      },
      ...prev,
    ]);
    setShowModal(false);
  };

  const selectedProduct = products.find((p) => p.id === productId);

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FBF3E0] text-[#C99A45]">
            <Barcode className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#493722]">
              SKU, Barcode &amp; QR Label Studio ({allLabels.length})
            </h2>
            <p className="text-[11px] text-[#887A68]">
              Generate EAN-13, CODE-128, UPC-A, carton, batch &amp; QR labels per product.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={lookup}
            onChange={(e) => setLookup(e.target.value)}
            placeholder="Scan or lookup barcode / SKU / batch..."
            className="h-9 w-60 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 focus:border-[#C99A45] focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-3.5 py-2 font-bold text-white shadow-xs hover:brightness-105"
          >
            <Plus className="h-3.5 w-3.5" /> Generate Barcode
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3.5 py-2 font-semibold text-[#493722] hover:bg-[#FBF6ED]"
          >
            <Printer className="h-3.5 w-3.5 text-[#C99A45]" /> Print All
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((lbl) => (
          <div key={lbl.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-bold text-[#493722]">{lbl.productName}</p>
                <p className="font-mono text-[11px] text-[#C99A45]">{lbl.sku}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  <span className="rounded-full bg-[#FBF3E0] px-2 py-0.5 text-[10px] font-bold text-[#8A611E]">
                    {lbl.format}
                  </span>
                  <span className="rounded-full border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-0.5 text-[10px] font-medium text-[#6B5D4D]">
                    {lbl.variant}
                  </span>
                  {lbl.batchNo && (
                    <span className="rounded-full bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-700">
                      Lot: {lbl.batchNo}
                    </span>
                  )}
                </div>
              </div>
              <QrCode className="h-6 w-6 shrink-0 text-[#493722]" />
            </div>

            <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-center">
              <BarcodeSvg value={lbl.barcode} format={lbl.format} />
              {(lbl.expiryDate || lbl.printQty > 1) && (
                <p className="mt-1 text-[10px] text-[#7A634A]">
                  {lbl.expiryDate ? `EXP: ${lbl.expiryDate}` : ''}
                  {lbl.expiryDate && lbl.printQty > 1 ? ' · ' : ''}
                  {lbl.printQty > 1 ? `Copies: ${lbl.printQty}` : ''}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy(lbl.id, lbl.barcode)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#EDE3D4] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#493722] hover:bg-[#FBF6ED]"
                >
                  {copiedId === lbl.id ? (
                    <><Check className="h-3 w-3 text-emerald-600" /> Copied</>
                  ) : (
                    <><Copy className="h-3 w-3 text-[#C99A45]" /> Copy</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openModal(lbl.productId)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5 py-1 text-[10px] font-semibold text-[#7A5618] hover:bg-[#EFE2CC]"
                >
                  <Plus className="h-3 w-3" /> Add Label
                </button>
              </div>
              {lbl.isCustom && (
                <button
                  type="button"
                  onClick={() => setCustomLabels((prev) => prev.filter((item) => item.id !== lbl.id))}
                  aria-label="Delete custom label"
                  className="cursor-pointer rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Generate Additional Barcode / Label Modal */}
      <ModalOverlay
        open={showModal}
        onClose={() => setShowModal(false)}
        maxWidthClass="max-w-lg"
        subtitle="SKU & Label Generator"
        title={
          <>
            <Barcode className="h-4 w-4 text-[#C89238]" />
            Generate Barcode / Label
          </>
        }
      >
        <form onSubmit={handleCreateLabel} noValidate className="space-y-4 text-xs">
          {formError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
              {formError}
            </p>
          )}

          <label className={LABEL_CLS}>
            Product *
            <select
              value={productId}
              onChange={(e) => {
                const nextId = e.target.value;
                setProductId(nextId);
                const prod = products.find((p) => p.id === nextId);
                if (prod) setBarcodeValue(generateRandomCode(format, prod.sku));
              }}
              className={INPUT_CLS}
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className={LABEL_CLS}>
              Barcode Format
              <select
                value={format}
                onChange={(e) => {
                  const nextFmt = e.target.value as BarcodeFormat;
                  setFormat(nextFmt);
                  if (selectedProduct) {
                    setBarcodeValue(generateRandomCode(nextFmt, selectedProduct.sku));
                  }
                }}
                className={INPUT_CLS}
              >
                {FORMAT_OPTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>
            <label className={LABEL_CLS}>
              Label Type / Variant
              <select
                value={variant}
                onChange={(e) => setVariant(e.target.value as LabelVariant)}
                className={INPUT_CLS}
              >
                {VARIANT_OPTIONS.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>

          <label className={LABEL_CLS}>
            Barcode Value (Leave blank to auto-generate)
            <div className="mt-1 flex gap-2">
              <input
                value={barcodeValue}
                onChange={(e) => setBarcodeValue(e.target.value.toUpperCase())}
                placeholder="Enter custom code or click Generate"
                className="flex-1 rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-mono text-xs text-[#2B1E12] focus:border-[#C89238] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  setBarcodeValue(generateRandomCode(format, selectedProduct?.sku ?? 'SKU'))
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 font-semibold text-[#4A321F] hover:bg-[#EFE2CC]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#C99A45]" /> Auto
              </button>
            </div>
          </label>

          <div className="grid grid-cols-3 gap-3">
            <label className={LABEL_CLS}>
              Batch / Lot #
              <input value={batchNo} onChange={(e) => setBatchNo(e.target.value.toUpperCase())} placeholder="Optional" className={`${INPUT_CLS} font-mono`} />
            </label>
            <label className={LABEL_CLS}>
              Expiry Date
              <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className={INPUT_CLS} />
            </label>
            <label className={LABEL_CLS}>
              Print Copies
              <input type="number" min={1} max={500} value={printQty} onChange={(e) => setPrintQty(e.target.value)} className={`${INPUT_CLS} tabular-nums`} />
            </label>
          </div>

          {barcodeValue.trim() && (
            <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-center">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#8A7559]">Live Preview</p>
              <BarcodeSvg value={barcodeValue.trim()} format={format} />
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
            <button type="button" onClick={() => setShowModal(false)} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]">
              Cancel
            </button>
            <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105">
              <Plus className="h-3.5 w-3.5" /> Create Label
            </button>
          </div>
        </form>
      </ModalOverlay>
    </div>
  );
}
