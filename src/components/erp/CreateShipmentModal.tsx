'use client';

import React, { useState } from 'react';
import { Calendar, Package, Truck, User } from 'lucide-react';
import type { ErpSalesOrder, ErpShipment } from '../../types/erpModules';
import { ModalOverlay } from '../common/ModalOverlay';

export interface CreateShipmentExtras {
  dimensions: string;
  eta: string;
  packageCount?: number;
  vehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  awbRef?: string;
  notes?: string;
}

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none';
const LABEL_CLS = 'block text-[11px] font-semibold text-[#4A321F]';

export function CreateShipmentModal({
  open,
  orders,
  onClose,
  onSubmit,
}: {
  open: boolean;
  orders: ErpSalesOrder[];
  onClose: () => void;
  onSubmit: (
    orderNumber: string,
    provider: ErpShipment['provider'],
    method: ErpShipment['method'],
    weightKg: number,
    shippingCost: number,
    extras: CreateShipmentExtras
  ) => void;
}) {
  const [orderNumber, setOrderNumber] = useState('');
  const [provider, setProvider] = useState<'' | ErpShipment['provider']>('');
  const [method, setMethod] = useState<'' | ErpShipment['method']>('');
  const [weightKg, setWeightKg] = useState('');
  const [shippingCost, setShippingCost] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [packageCount, setPackageCount] = useState('');
  const [eta, setEta] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [awbRef, setAwbRef] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const selectedOrder = orders.find((o) => o.orderNumber === orderNumber);

  const resetForm = () => {
    setOrderNumber('');
    setProvider('');
    setMethod('');
    setWeightKg('');
    setShippingCost('');
    setDimensions('');
    setPackageCount('');
    setEta('');
    setVehicleNumber('');
    setDriverName('');
    setDriverPhone('');
    setAwbRef('');
    setNotes('');
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(weightKg);
    const cost = Number(shippingCost);
    if (!orderNumber || !provider || !method) {
      setFormError('Please select an order, carrier provider, and shipping method.');
      return;
    }
    if (!Number.isFinite(w) || w <= 0) {
      setFormError('Please enter a valid positive package weight (kg).');
      return;
    }
    if (!Number.isFinite(cost) || cost < 0 || shippingCost.trim() === '') {
      setFormError('Please enter the freight cost (₹).');
      return;
    }
    setFormError(null);
    onSubmit(orderNumber, provider, method, w, cost, {
      dimensions: dimensions.trim() || 'Standard Box',
      eta: eta || new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10),
      packageCount: Number(packageCount) > 0 ? Math.round(Number(packageCount)) : undefined,
      vehicleNumber: vehicleNumber.trim() || undefined,
      driverName: driverName.trim() || undefined,
      driverPhone: driverPhone.trim() || undefined,
      awbRef: awbRef.trim() || undefined,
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
      subtitle="Dispatch & Logistics · Outbound"
      title={
        <>
          <Truck className="h-4 w-4 text-[#C89238]" />
          Create Shipment &amp; Dispatch
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs">
        {formError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
            {formError}
          </p>
        )}

        {/* Order Selection */}
        <div className="space-y-2.5">
          <label className={LABEL_CLS}>
            Sales Order *
            <select
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className={INPUT_CLS}
            >
              <option value="">Select eligible sales order</option>
              {orders.map((o) => (
                <option key={o.id} value={o.orderNumber}>
                  {o.orderNumber} — {o.customerName} ({o.warehouseName})
                </option>
              ))}
            </select>
          </label>
          {selectedOrder && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] px-3.5 py-2.5 text-[11px] text-[#5C4A34]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#2B1E12]">
                <Package className="h-3.5 w-3.5 text-[#C89238]" />
                {selectedOrder.productName} × {selectedOrder.qty}
              </span>
              <span>
                Customer: <strong>{selectedOrder.customerName}</strong> · Status:{' '}
                <strong>{selectedOrder.status}</strong>
              </span>
            </div>
          )}
        </div>

        {/* Carrier & Shipping Specs */}
        <div className="grid grid-cols-1 gap-3 border-t border-[#EFE3CF] pt-4 sm:grid-cols-2">
          <label className={LABEL_CLS}>
            Carrier / Logistics Provider *
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as '' | ErpShipment['provider'])}
              className={INPUT_CLS}
            >
              <option value="">Select carrier provider</option>
              <option value="BlueDart">BlueDart</option>
              <option value="Delhivery">Delhivery</option>
              <option value="TCI Freight">TCI Freight</option>
              <option value="DTDC">DTDC</option>
            </select>
          </label>
          <label className={LABEL_CLS}>
            Shipping Method *
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as '' | ErpShipment['method'])}
              className={INPUT_CLS}
            >
              <option value="">Select shipping method</option>
              <option value="Express Air">Express Air</option>
              <option value="Surface B2B">Surface B2B</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <label className={LABEL_CLS}>
            Weight (kg) *
            <input
              type="number"
              min={0.1}
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="e.g. 12.5"
              className={`${INPUT_CLS} tabular-nums`}
            />
          </label>
          <label className={LABEL_CLS}>
            Freight Cost (₹) *
            <input
              type="number"
              min={0}
              value={shippingCost}
              onChange={(e) => setShippingCost(e.target.value)}
              placeholder="Enter amount"
              className={`${INPUT_CLS} tabular-nums`}
            />
          </label>
          <label className={LABEL_CLS}>
            Packages / Cartons
            <input
              type="number"
              min={1}
              value={packageCount}
              onChange={(e) => setPackageCount(e.target.value)}
              placeholder="e.g. 3"
              className={`${INPUT_CLS} tabular-nums`}
            />
          </label>
          <label className={LABEL_CLS}>
            Dimensions (L×W×H)
            <input
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="e.g. 40×30×25 cm"
              className={INPUT_CLS}
            />
          </label>
        </div>

        {/* Vehicle, Driver & Tracking Details */}
        <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <User className="h-3.5 w-3.5 text-[#C89238]" />
            Dispatch &amp; Transport Details (Optional)
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={LABEL_CLS}>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 text-[#C89238]" /> Expected Delivery (ETA)
              </span>
              <input
                type="date"
                value={eta}
                onChange={(e) => setEta(e.target.value)}
                className={INPUT_CLS}
              />
            </label>
            <label className={LABEL_CLS}>
              AWB / LR / E-Way Bill Ref
              <input
                value={awbRef}
                onChange={(e) => setAwbRef(e.target.value.toUpperCase())}
                placeholder="Enter tracking or e-Way ref"
                className={`${INPUT_CLS} font-mono`}
              />
            </label>
            <label className={LABEL_CLS}>
              Vehicle Number
              <input
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                placeholder="e.g. TS09 AB 1234"
                className={`${INPUT_CLS} font-mono`}
              />
            </label>
            <label className={LABEL_CLS}>
              Driver Name &amp; Contact
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="Driver name"
                  className="w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none"
                />
                <input
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  placeholder="Phone number"
                  className="w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none"
                />
              </div>
            </label>
          </div>
          <label className={LABEL_CLS}>
            Handling / Dispatch Instructions
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Fragile electronics, call receiver 30 min before arrival, seal verified..."
              className={`${INPUT_CLS} resize-none`}
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A] hover:bg-[#FBF6EC]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105"
          >
            <Truck className="h-3.5 w-3.5" /> Create Shipment
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}
