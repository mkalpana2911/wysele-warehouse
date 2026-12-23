'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  InvAdjustmentRecord,
  InvInwardRecord,
  InvOutwardRecord,
  InvProduct,
  InvStockBalance,
} from '../../types/inventoryModule';
import { computeAvailableStock } from '../../services/inventoryModuleService';
import { ModalOverlay } from '../common/ModalOverlay';

const WAREHOUSES = [
  { id: 'wh-hyd-01', name: 'Hyderabad Central' },
  { id: 'wh-blr-02', name: 'Bangalore Hub' },
  { id: 'wh-che-03', name: 'Chennai Depot' },
];

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none';
const LABEL_CLS = 'block text-[11px] font-semibold text-[#4A321F]';

export function InwardGrnModal({
  open,
  products,
  onClose,
  onSubmit,
}: {
  open: boolean;
  products: InvProduct[];
  onClose: () => void;
  onSubmit: (rec: Omit<InvInwardRecord, 'id' | 'grnNumber' | 'date'>) => void;
}) {
  const [poNumber, setPoNumber] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [sku, setSku] = useState('');
  const [qtyReceived, setQtyReceived] = useState('');
  const [damagedQty, setDamagedQty] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [locationCode, setLocationCode] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [invoiceRef, setInvoiceRef] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    const wh = WAREHOUSES.find((w) => w.id === warehouseId);
    const prod = products.find((p) => p.sku === sku);
    const qty = Number(qtyReceived);
    if (!poNumber.trim() || !supplierName.trim() || !wh || !prod || !Number.isFinite(qty) || qty <= 0) {
      setError('PO number, supplier, warehouse, product, and positive received qty are required.');
      return;
    }
    const dmg = Math.max(0, Number(damagedQty) || 0);
    setError(null);
    onSubmit({
      poNumber: poNumber.trim().toUpperCase(),
      supplierName: supplierName.trim(),
      warehouseId: wh.id,
      warehouseName: wh.name,
      locationCode: locationCode.trim() || 'Receiving Dock',
      sku: prod.sku,
      productName: prod.name,
      qtyReceived: qty,
      damagedQty: dmg,
      batchNumber: batchNumber.trim() || `BATCH-${Date.now().toString().slice(-4)}`,
      expiryDate: expiryDate || undefined,
      qcStatus: dmg > 0 ? 'Partial Damage' : 'Passed',
    });
    setPoNumber(''); setSupplierName(''); setWarehouseId(''); setSku('');
    setQtyReceived(''); setDamagedQty(''); setBatchNumber(''); setLocationCode('');
    setExpiryDate(''); setInvoiceRef(''); setNotes('');
    onClose();
  };

  return (
    <ModalOverlay open={open} onClose={onClose} maxWidthClass="max-w-2xl" subtitle="Inventory · Inbound Receiving" title={<><ArrowDownToLine className="h-4 w-4 text-[#C89238]" /> Receive Stock &amp; Generate GRN</>}>
      <form onSubmit={handleForm} noValidate className="space-y-4 text-xs">
        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">{error}</p>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={LABEL_CLS}>PO Number *<input value={poNumber} onChange={(e) => setPoNumber(e.target.value)} placeholder="e.g. PO-2026-410" className={`${INPUT_CLS} font-mono uppercase`} /></label>
          <label className={LABEL_CLS}>Supplier Name *<input value={supplierName} onChange={(e) => setSupplierName(e.target.value)} placeholder="Enter vendor / supplier" className={INPUT_CLS} /></label>
          <label className={LABEL_CLS}>Receiving Warehouse *<select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className={INPUT_CLS}><option value="">Select warehouse</option>{WAREHOUSES.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
          <label className={LABEL_CLS}>Product / SKU *<select value={sku} onChange={(e) => setSku(e.target.value)} className={INPUT_CLS}><option value="">Select product</option>{products.filter((p) => p.status === 'Active').map((p) => <option key={p.id} value={p.sku}>{p.name} ({p.sku})</option>)}</select></label>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className={LABEL_CLS}>Qty Received *<input type="number" min={1} value={qtyReceived} onChange={(e) => setQtyReceived(e.target.value)} placeholder="Enter qty" className={`${INPUT_CLS} tabular-nums`} /></label>
          <label className={LABEL_CLS}>Damaged Qty<input type="number" min={0} value={damagedQty} onChange={(e) => setDamagedQty(e.target.value)} placeholder="0" className={`${INPUT_CLS} tabular-nums`} /></label>
          <label className={LABEL_CLS}>Supplier Invoice / Challan<input value={invoiceRef} onChange={(e) => setInvoiceRef(e.target.value)} placeholder="Optional ref #" className={`${INPUT_CLS} font-mono`} /></label>
          <label className={LABEL_CLS}>Batch / Lot Number<input value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} placeholder="e.g. BATCH-2026-09" className={`${INPUT_CLS} font-mono uppercase`} /></label>
          <label className={LABEL_CLS}>Putaway Bin Location<input value={locationCode} onChange={(e) => setLocationCode(e.target.value)} placeholder="e.g. Z-A / R-01 / B-01" className={`${INPUT_CLS} font-mono`} /></label>
          <label className={LABEL_CLS}>Expiry Date (Optional)<input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className={INPUT_CLS} /></label>
        </div>
        <label className={LABEL_CLS}>QC Inspection Notes<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Packaging condition, seal verification, temperature check..." className={`${INPUT_CLS} resize-none`} /></label>
        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]">Cancel</button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs"><ArrowDownToLine className="h-3.5 w-3.5" /> Confirm GRN &amp; Putaway</button>
        </div>
      </form>
    </ModalOverlay>
  );
}

export function OutwardDispatchModal({
  open,
  balances,
  onClose,
  onSubmit,
}: {
  open: boolean;
  balances: InvStockBalance[];
  onClose: () => void;
  onSubmit: (rec: Omit<InvOutwardRecord, 'id' | 'docNumber' | 'date'>) => string | null;
}) {
  const [balanceId, setBalanceId] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState('');
  const [employee, setEmployee] = useState('');
  const [courier, setCourier] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selectedBal = balances.find((b) => b.id === balanceId);

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedQty = Number(qty);
    if (!selectedBal || !orderRef.trim() || !Number.isFinite(parsedQty) || parsedQty <= 0) {
      setError('Please select a stock item, enter order reference, and specify quantity.');
      return;
    }
    const err = onSubmit({
      orderRef: orderRef.trim().toUpperCase(),
      warehouseId: selectedBal.warehouseId,
      warehouseName: selectedBal.warehouseName,
      sku: selectedBal.sku,
      productName: selectedBal.productName,
      qty: parsedQty,
      reason: reason.trim() || 'Customer Fulfilment',
      employee: employee.trim() || 'Warehouse Operator',
      status: 'Dispatched',
    });
    if (err) {
      setError(err);
      return;
    }
    setBalanceId(''); setOrderRef(''); setQty(''); setReason(''); setEmployee(''); setCourier(''); setError(null);
    onClose();
  };

  return (
    <ModalOverlay open={open} onClose={onClose} maxWidthClass="max-w-xl" subtitle="Inventory · Outbound Issue" title={<><ArrowUpFromLine className="h-4 w-4 text-[#C89238]" /> Create Stock Outward Dispatch</>}>
      <form onSubmit={handleForm} noValidate className="space-y-4 text-xs">
        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">{error}</p>}
        <label className={LABEL_CLS}>
          Product &amp; Warehouse *
          <select value={balanceId} onChange={(e) => setBalanceId(e.target.value)} className={INPUT_CLS}>
            <option value="">Select stock item</option>
            {balances.map((b) => <option key={b.id} value={b.id}>{b.productName} ({b.sku}) — {b.warehouseName} (Avail: {computeAvailableStock(b)})</option>)}
          </select>
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={LABEL_CLS}>Order / Request Ref *<input value={orderRef} onChange={(e) => setOrderRef(e.target.value)} placeholder="e.g. ORD-2026-904" className={`${INPUT_CLS} font-mono uppercase`} /></label>
          <label className={LABEL_CLS}>Dispatch Quantity *<input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Enter qty" className={`${INPUT_CLS} tabular-nums`} /></label>
          <label className={LABEL_CLS}>Dispatch Reason<input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Customer Fulfilment" className={INPUT_CLS} /></label>
          <label className={LABEL_CLS}>Carrier / Vehicle Ref<input value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="Optional courier or truck" className={INPUT_CLS} /></label>
        </div>
        <label className={LABEL_CLS}>Handled By / Operator<input value={employee} onChange={(e) => setEmployee(e.target.value)} placeholder="Enter operator name" className={INPUT_CLS} /></label>
        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]">Cancel</button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs"><ArrowUpFromLine className="h-3.5 w-3.5" /> Confirm Outward</button>
        </div>
      </form>
    </ModalOverlay>
  );
}

export function StockTransferModal({
  open,
  balances,
  onClose,
  onSubmit,
}: {
  open: boolean;
  balances: InvStockBalance[];
  onClose: () => void;
  onSubmit: (sourceWhId: string, destWhId: string, sku: string, qty: number) => string | null;
}) {
  const [sourceWhId, setSourceWhId] = useState('');
  const [destWhId, setDestWhId] = useState('');
  const [sku, setSku] = useState('');
  const [qty, setQty] = useState('');
  const [priority, setPriority] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const uniqueSkus = useMemo(() => Array.from(new Map(balances.map((b) => [b.sku, b])).values()), [balances]);

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedQty = Number(qty);
    if (!sourceWhId || !destWhId || !sku || !Number.isFinite(parsedQty) || parsedQty <= 0) {
      setError('Please select source, destination, product, and a valid transfer quantity.');
      return;
    }
    const err = onSubmit(sourceWhId, destWhId, sku, parsedQty);
    if (err) {
      setError(err);
      return;
    }
    setSourceWhId(''); setDestWhId(''); setSku(''); setQty(''); setPriority(''); setNotes(''); setError(null);
    onClose();
  };

  return (
    <ModalOverlay open={open} onClose={onClose} maxWidthClass="max-w-xl" subtitle="Inventory · Inter-Warehouse Move" title={<><ArrowLeftRight className="h-4 w-4 text-[#C89238]" /> Request Stock Transfer</>}>
      <form onSubmit={handleForm} noValidate className="space-y-4 text-xs">
        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">{error}</p>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={LABEL_CLS}>Source Warehouse *<select value={sourceWhId} onChange={(e) => setSourceWhId(e.target.value)} className={INPUT_CLS}><option value="">Select source</option>{WAREHOUSES.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
          <label className={LABEL_CLS}>Destination Warehouse *<select value={destWhId} onChange={(e) => setDestWhId(e.target.value)} className={INPUT_CLS}><option value="">Select destination</option>{WAREHOUSES.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
        </div>
        <label className={LABEL_CLS}>Product / SKU *<select value={sku} onChange={(e) => setSku(e.target.value)} className={INPUT_CLS}><option value="">Select product</option>{uniqueSkus.map((b) => <option key={b.sku} value={b.sku}>{b.productName} ({b.sku})</option>)}</select></label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={LABEL_CLS}>Transfer Quantity *<input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Enter units" className={`${INPUT_CLS} tabular-nums`} /></label>
          <label className={LABEL_CLS}>Priority<select value={priority} onChange={(e) => setPriority(e.target.value)} className={INPUT_CLS}><option value="">Select priority</option><option value="Normal">Normal</option><option value="Urgent">Urgent</option><option value="Critical">Critical</option></select></label>
        </div>
        <label className={LABEL_CLS}>Transfer Reason / Notes<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Stock rebalancing, regional demand, vehicle info..." className={`${INPUT_CLS} resize-none`} /></label>
        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]">Cancel</button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs"><ArrowLeftRight className="h-3.5 w-3.5" /> Request Transfer</button>
        </div>
      </form>
    </ModalOverlay>
  );
}

export function StockAdjustmentModal({
  open,
  balances,
  onClose,
  onSubmit,
}: {
  open: boolean;
  balances: InvStockBalance[];
  onClose: () => void;
  onSubmit: (balanceId: string, type: 'Increase' | 'Decrease', qty: number, reason: InvAdjustmentRecord['reason']) => void;
}) {
  const [balanceId, setBalanceId] = useState('');
  const [type, setType] = useState<'' | 'Increase' | 'Decrease'>('');
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState<'' | InvAdjustmentRecord['reason']>('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedQty = Number(qty);
    if (!balanceId || !type || !reason || !Number.isFinite(parsedQty) || parsedQty <= 0) {
      setError('Please select stock item, adjustment type, reason, and positive quantity.');
      return;
    }
    onSubmit(balanceId, type, parsedQty, reason);
    setBalanceId(''); setType(''); setQty(''); setReason(''); setNotes(''); setError(null);
    onClose();
  };

  return (
    <ModalOverlay open={open} onClose={onClose} maxWidthClass="max-w-xl" subtitle="Inventory · Approval Required" title={<><SlidersHorizontal className="h-4 w-4 text-[#C89238]" /> Request Stock Adjustment</>}>
      <form onSubmit={handleForm} noValidate className="space-y-4 text-xs">
        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">{error}</p>}
        <label className={LABEL_CLS}>Product &amp; Warehouse *<select value={balanceId} onChange={(e) => setBalanceId(e.target.value)} className={INPUT_CLS}><option value="">Select stock item</option>{balances.map((b) => <option key={b.id} value={b.id}>{b.productName} — {b.warehouseName} (On-Hand: {b.onHand})</option>)}</select></label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className={LABEL_CLS}>Adjustment Type *<select value={type} onChange={(e) => setType(e.target.value as '' | 'Increase' | 'Decrease')} className={INPUT_CLS}><option value="">Select type</option><option value="Increase">Increase (+)</option><option value="Decrease">Decrease (−)</option></select></label>
          <label className={LABEL_CLS}>Quantity *<input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Enter qty" className={`${INPUT_CLS} tabular-nums`} /></label>
          <label className={LABEL_CLS}>Reason *<select value={reason} onChange={(e) => setReason(e.target.value as '' | InvAdjustmentRecord['reason'])} className={INPUT_CLS}><option value="">Select reason</option><option value="Physical stock mismatch">Physical stock mismatch</option><option value="Damaged products">Damaged products</option><option value="Lost stock">Lost stock</option><option value="Data correction">Data correction</option><option value="Opening stock correction">Opening stock correction</option><option value="Expiry">Expiry</option></select></label>
        </div>
        <label className={LABEL_CLS}>Supporting Explanation / Audit Note<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reference count sheet, incident report, or supervisor note..." className={`${INPUT_CLS} resize-none`} /></label>
        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]">Cancel</button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs"><SlidersHorizontal className="h-3.5 w-3.5" /> Submit Request</button>
        </div>
      </form>
    </ModalOverlay>
  );
}
