'use client';

import React, { useState } from 'react';
import { ClipboardCheck, MapPin, Plus, QrCode, ShieldAlert } from 'lucide-react';
import type {
  InvDamagedExpiredRecord,
  InvLocationNode,
  InvProduct,
  InvSerialRecord,
  InvStockBalance,
} from '../../types/inventoryModule';
import { ModalOverlay } from '../common/ModalOverlay';

const WAREHOUSES = [
  { id: 'wh-hyd-01', name: 'Hyderabad Central' },
  { id: 'wh-blr-02', name: 'Bangalore Hub' },
  { id: 'wh-che-03', name: 'Chennai Depot' },
];

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none';
const LABEL_CLS = 'block text-[11px] font-semibold text-[#4A321F]';

export function AddStorageBinModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (node: Omit<InvLocationNode, 'id'>) => void;
}) {
  const [whName, setWhName] = useState('');
  const [zone, setZone] = useState('');
  const [rack, setRack] = useState('');
  const [shelf, setShelf] = useState('');
  const [bin, setBin] = useState('');
  const [capacity, setCapacity] = useState('');
  const [assignedSku, setAssignedSku] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cap = Number(capacity);
    if (!whName || !zone.trim() || !rack.trim() || !shelf.trim() || !bin.trim() || !Number.isFinite(cap) || cap <= 0) {
      setError('Warehouse, zone, rack, shelf, bin, and positive capacity are required.');
      return;
    }
    const wh = WAREHOUSES.find((w) => w.name === whName);
    onSubmit({
      warehouseId: wh?.id ?? 'wh-hyd-01',
      warehouseName: whName,
      zone: zone.trim(),
      rack: rack.trim().toUpperCase(),
      shelf: shelf.trim().toUpperCase(),
      bin: bin.trim().toUpperCase(),
      capacity: Math.round(cap),
      occupied: 0,
      assignedSku: assignedSku.trim().toUpperCase() || undefined,
    });
    setWhName(''); setZone(''); setRack(''); setShelf(''); setBin(''); setCapacity(''); setAssignedSku(''); setError(null);
    onClose();
  };

  return (
    <ModalOverlay open={open} onClose={onClose} maxWidthClass="max-w-lg" subtitle="Warehouse Storage · Hierarchy" title={<><MapPin className="h-4 w-4 text-[#C89238]" /> Add Storage Location &amp; Bin</>}>
      <form onSubmit={handleForm} noValidate className="space-y-4 text-xs">
        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">{error}</p>}
        <label className={LABEL_CLS}>Warehouse *<select value={whName} onChange={(e) => setWhName(e.target.value)} className={INPUT_CLS}><option value="">Select warehouse</option>{WAREHOUSES.map((w) => <option key={w.id} value={w.name}>{w.name}</option>)}</select></label>
        <div className="grid grid-cols-2 gap-3">
          <label className={LABEL_CLS}>Zone *<input value={zone} onChange={(e) => setZone(e.target.value)} placeholder="e.g. Zone B" className={INPUT_CLS} /></label>
          <label className={LABEL_CLS}>Rack *<input value={rack} onChange={(e) => setRack(e.target.value)} placeholder="e.g. R-04" className={`${INPUT_CLS} font-mono uppercase`} /></label>
          <label className={LABEL_CLS}>Shelf *<input value={shelf} onChange={(e) => setShelf(e.target.value)} placeholder="e.g. S-02" className={`${INPUT_CLS} font-mono uppercase`} /></label>
          <label className={LABEL_CLS}>Bin Code *<input value={bin} onChange={(e) => setBin(e.target.value)} placeholder="e.g. B-08" className={`${INPUT_CLS} font-mono uppercase`} /></label>
          <label className={LABEL_CLS}>Max Capacity (Units) *<input type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="e.g. 120" className={`${INPUT_CLS} tabular-nums`} /></label>
          <label className={LABEL_CLS}>Assigned SKU (Optional)<input value={assignedSku} onChange={(e) => setAssignedSku(e.target.value)} placeholder="e.g. SKU-LAP-101" className={`${INPUT_CLS} font-mono uppercase`} /></label>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]">Cancel</button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs"><Plus className="h-3.5 w-3.5" /> Add Bin</button>
        </div>
      </form>
    </ModalOverlay>
  );
}

export function RegisterSerialModal({
  open,
  products,
  onClose,
  onSubmit,
}: {
  open: boolean;
  products: InvProduct[];
  onClose: () => void;
  onSubmit: (serial: Omit<InvSerialRecord, 'id' | 'updatedAt'>) => string | null;
}) {
  const [serialNumber, setSerialNumber] = useState('');
  const [sku, setSku] = useState('');
  const [warehouseName, setWarehouseName] = useState('');
  const [status, setStatus] = useState<InvSerialRecord['status']>('In Stock');
  const [batchRef, setBatchRef] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.sku === sku);
    if (!serialNumber.trim() || !prod || !warehouseName) {
      setError('Serial number, product, and warehouse are required.');
      return;
    }
    const err = onSubmit({
      serialNumber: serialNumber.trim().toUpperCase(),
      sku: prod.sku,
      productName: prod.name,
      warehouseName,
      status,
    });
    if (err) {
      setError(err);
      return;
    }
    setSerialNumber(''); setSku(''); setWarehouseName(''); setStatus('In Stock'); setBatchRef(''); setError(null);
    onClose();
  };

  return (
    <ModalOverlay open={open} onClose={onClose} maxWidthClass="max-w-lg" subtitle="Traceability · Serial Registry" title={<><QrCode className="h-4 w-4 text-[#C89238]" /> Register Unique Serial Number</>}>
      <form onSubmit={handleForm} noValidate className="space-y-4 text-xs">
        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">{error}</p>}
        <label className={LABEL_CLS}>Unique Serial Number *<input value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} placeholder="e.g. SN-2026-009" className={`${INPUT_CLS} font-mono uppercase`} /></label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={LABEL_CLS}>Product / SKU *<select value={sku} onChange={(e) => setSku(e.target.value)} className={INPUT_CLS}><option value="">Select product</option>{products.map((p) => <option key={p.id} value={p.sku}>{p.name} ({p.sku})</option>)}</select></label>
          <label className={LABEL_CLS}>Warehouse *<select value={warehouseName} onChange={(e) => setWarehouseName(e.target.value)} className={INPUT_CLS}><option value="">Select warehouse</option>{WAREHOUSES.map((w) => <option key={w.id} value={w.name}>{w.name}</option>)}</select></label>
          <label className={LABEL_CLS}>Initial Status<select value={status} onChange={(e) => setStatus(e.target.value as InvSerialRecord['status'])} className={INPUT_CLS}><option value="In Stock">In Stock</option><option value="Reserved">Reserved</option><option value="Dispatched">Dispatched</option><option value="Damaged">Damaged</option></select></label>
          <label className={LABEL_CLS}>Batch / Lot Reference<input value={batchRef} onChange={(e) => setBatchRef(e.target.value)} placeholder="Optional lot #" className={`${INPUT_CLS} font-mono uppercase`} /></label>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]">Cancel</button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs"><Plus className="h-3.5 w-3.5" /> Register Serial</button>
        </div>
      </form>
    </ModalOverlay>
  );
}

export function StartStockCountModal({
  open,
  warehouseOptions,
  onClose,
  onSubmit,
}: {
  open: boolean;
  warehouseOptions: string[];
  onClose: () => void;
  onSubmit: (name: string, warehouseName: string, blindCount: boolean) => void;
}) {
  const [name, setName] = useState('');
  const [warehouseName, setWarehouseName] = useState('');
  const [scope, setScope] = useState('');
  const [counterName, setCounterName] = useState('');
  const [blindCount, setBlindCount] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !warehouseName) {
      setError('Session name and warehouse are required.');
      return;
    }
    onSubmit(name.trim(), warehouseName, blindCount);
    setName(''); setWarehouseName(''); setScope(''); setCounterName(''); setBlindCount(true); setError(null);
    onClose();
  };

  return (
    <ModalOverlay open={open} onClose={onClose} maxWidthClass="max-w-lg" subtitle="Inventory Control · Cycle Count" title={<><ClipboardCheck className="h-4 w-4 text-[#C89238]" /> Start Stock Count Session</>}>
      <form onSubmit={handleForm} noValidate className="space-y-4 text-xs">
        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">{error}</p>}
        <label className={LABEL_CLS}>Session Name *<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cycle Count — Zone A" className={INPUT_CLS} /></label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={LABEL_CLS}>Warehouse *<select value={warehouseName} onChange={(e) => setWarehouseName(e.target.value)} className={INPUT_CLS}><option value="">Select warehouse</option>{warehouseOptions.map((wh) => <option key={wh} value={wh}>{wh}</option>)}</select></label>
          <label className={LABEL_CLS}>Assigned Counter<input value={counterName} onChange={(e) => setCounterName(e.target.value)} placeholder="Operator name" className={INPUT_CLS} /></label>
        </div>
        <label className={LABEL_CLS}>Zone / Category Scope<input value={scope} onChange={(e) => setScope(e.target.value)} placeholder="e.g. Zone A & B — Electronics SKUs" className={INPUT_CLS} /></label>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] px-3.5 py-2.5 font-medium text-[#2B1E12]">
          <input type="checkbox" checked={blindCount} onChange={(e) => setBlindCount(e.target.checked)} className="h-3.5 w-3.5 accent-[#C99A45]" />
          Enable Blind Count Mode (hides system quantities during count)
        </label>
        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]">Cancel</button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs"><ClipboardCheck className="h-3.5 w-3.5" /> Start Session</button>
        </div>
      </form>
    </ModalOverlay>
  );
}

export function LogQuarantineModal({
  open,
  balances,
  onClose,
  onSubmit,
}: {
  open: boolean;
  balances: InvStockBalance[];
  onClose: () => void;
  onSubmit: (rec: Omit<InvDamagedExpiredRecord, 'id' | 'date'>) => void;
}) {
  const [type, setType] = useState<'' | 'Damaged' | 'Expired'>('');
  const [balanceId, setBalanceId] = useState('');
  const [qty, setQty] = useState('');
  const [resolution, setResolution] = useState<'' | InvDamagedExpiredRecord['resolution']>('');
  const [batchNo, setBatchNo] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    const bal = balances.find((b) => b.id === balanceId);
    const parsedQty = Number(qty);
    if (!type || !bal || !resolution || !Number.isFinite(parsedQty) || parsedQty <= 0 || !reason.trim()) {
      setError('Issue type, stock item, positive qty, resolution, and reason are required.');
      return;
    }
    onSubmit({ type, sku: bal.sku, productName: bal.productName, warehouseName: bal.warehouseName, qty: parsedQty, reason: reason.trim(), resolution });
    setType(''); setBalanceId(''); setQty(''); setResolution(''); setBatchNo(''); setReason(''); setError(null);
    onClose();
  };

  return (
    <ModalOverlay open={open} onClose={onClose} maxWidthClass="max-w-lg" subtitle="Inventory Control · Quarantine" title={<><ShieldAlert className="h-4 w-4 text-[#C89238]" /> Log Damaged / Expired Stock</>}>
      <form onSubmit={handleForm} noValidate className="space-y-4 text-xs">
        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">{error}</p>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={LABEL_CLS}>Issue Type *<select value={type} onChange={(e) => setType(e.target.value as '' | 'Damaged' | 'Expired')} className={INPUT_CLS}><option value="">Select type</option><option value="Damaged">Damaged</option><option value="Expired">Expired</option></select></label>
          <label className={LABEL_CLS}>Resolution *<select value={resolution} onChange={(e) => setResolution(e.target.value as '' | InvDamagedExpiredRecord['resolution'])} className={INPUT_CLS}><option value="">Select resolution</option><option value="Quarantined">Quarantined</option><option value="Return to Supplier">Return to Supplier</option><option value="Disposed">Disposed</option></select></label>
        </div>
        <label className={LABEL_CLS}>Product &amp; Warehouse *<select value={balanceId} onChange={(e) => setBalanceId(e.target.value)} className={INPUT_CLS}><option value="">Select stock item</option>{balances.map((b) => <option key={b.id} value={b.id}>{b.productName} — {b.warehouseName}</option>)}</select></label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={LABEL_CLS}>Affected Qty *<input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Enter qty" className={`${INPUT_CLS} tabular-nums`} /></label>
          <label className={LABEL_CLS}>Batch / Lot Number<input value={batchNo} onChange={(e) => setBatchNo(e.target.value)} placeholder="Optional lot #" className={`${INPUT_CLS} font-mono uppercase`} /></label>
        </div>
        <label className={LABEL_CLS}>Reason / Incident Details *<textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe damage cause, expiry batch, or inspection findings..." className={`${INPUT_CLS} resize-none`} /></label>
        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A]">Cancel</button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs"><ShieldAlert className="h-3.5 w-3.5" /> Log Quarantine</button>
        </div>
      </form>
    </ModalOverlay>
  );
}
