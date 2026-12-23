import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, MapPin, Package, Truck } from 'lucide-react';
import type { ManagedOrder } from '../../types/orders';
import type { ShipmentRecord } from '../../types/shipments';

interface CustomerShipmentsProps {
  shipments: ShipmentRecord[];
  orders: ManagedOrder[];
  selectedShipmentId: string | null;
  onSelectShipment: (shipmentId: string | null) => void;
  onViewOrder: (orderId: string) => void;
}

function buildCustomerTrackingSteps(shipment: ShipmentRecord) {
  const statusRank: Record<ShipmentRecord['status'], number> = {
    'Pending Dispatch': 3,
    'Ready to Ship': 3,
    'In Transit': 5,
    Delivered: 6,
    Failed: 4,
  };
  const rank = statusRank[shipment.status];
  const labels = [
    'Order Placed',
    'Order Confirmed',
    'Stock Reserved',
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
  ];
  return labels.map((label, idx) => ({
    label,
    completed: idx <= rank,
  }));
}

export function CustomerShipments({
  shipments,
  orders,
  selectedShipmentId,
  onSelectShipment,
  onViewOrder,
}: CustomerShipmentsProps) {
  const selected =
    shipments.find((s) => s.id === selectedShipmentId) ?? null;

  if (selected) {
    const steps = buildCustomerTrackingSteps(selected);
    const linkedOrder = orders.find((o) => o.id === selected.orderId);
    const siblingShipments = shipments.filter(
      (s) => s.orderId === selected.orderId
    );
    const totalOrdered =
      linkedOrder?.items.reduce((s, i) => s + i.requestedQty, 0) ??
      selected.totalQuantity;
    const totalShippedAcrossOrder = siblingShipments.reduce(
      (s, sh) => s + sh.totalQuantity,
      0
    );

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => onSelectShipment(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Shipments</span>
        </button>

        <section className="rounded-xl border border-[#EDE3D4] bg-white p-6 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDE3D4] pb-4">
            <div>
              <p className="font-mono text-xs font-semibold text-[#8A611E]">
                {selected.id} &middot; Order {selected.orderId}
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                {selected.tracking.carrierName} &middot;{' '}
                {selected.tracking.trackingNumber}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-[#C99A45]" />
                {selected.customerAddress}
              </p>
            </div>
            <div className="text-right">
              <span className="rounded-full bg-[#FBF0D9] px-3 py-1 text-xs font-semibold text-[#8A611E]">
                {selected.status}
              </span>
              <p className="mt-1.5 text-xs text-slate-500">
                Expected Delivery: {selected.expectedDeliveryDate}
              </p>
            </div>
          </div>

          {/* 7-Step Tracking Timeline */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${
                  (steps.filter((s) => s.completed).length / steps.length) * 100
                }%`,
              }}
              transition={{ duration: 0.45 }}
              className="h-full rounded-full bg-[#C99A45]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {steps.map((step) => (
              <div
                key={step.label}
                className={`rounded-lg border p-3 text-xs ${
                  step.completed
                    ? 'border-[#E5C98E] bg-[#FBF0D9]/50'
                    : 'border-[#EDE3D4] bg-slate-50/60 opacity-65'
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 ${
                    step.completed ? 'text-[#C99A45]' : 'text-slate-300'
                  }`}
                />
                <p className="mt-2 font-semibold text-slate-900">
                  {step.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-[#EDE3D4] bg-slate-50/70 p-4 text-xs">
            <div>
              <p className="text-slate-500">Current Location</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {selected.tracking.currentLocation}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Shipment Quantity</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {selected.totalQuantity} units
              </p>
            </div>
            <div>
              <p className="text-slate-500">Order Fulfilment Progress</p>
              <p className="mt-0.5 font-semibold text-[#8A611E]">
                {totalShippedAcrossOrder} / {totalOrdered} units shipped (
                {siblingShipments.length} shipment(s))
              </p>
            </div>
          </div>
        </section>

        {/* Shipment Items & Events */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Items in this Shipment
            </h3>
            <ul className="divide-y divide-slate-100 text-xs">
              {selected.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {item.productName}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {item.sku}
                    </p>
                  </div>
                  <span className="font-bold text-slate-900">
                    {item.shippedQty || item.reservedQty} units
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Tracking Events
            </h3>
            <ol className="space-y-3 text-xs">
              {selected.timeline.map((evt) => (
                <li key={evt.id} className="flex items-start gap-2.5">
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-[#C99A45]" />
                  <div className="flex-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {evt.event}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {evt.timestamp}
                      </span>
                    </div>
                    <p className="text-slate-600">{evt.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {shipments.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE3D4] bg-white p-12 text-center shadow-2xs">
          <Truck className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No shipments to track yet
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Shipments appear here as soon as your orders are packed and dispatched.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shipments.map((shp) => (
            <div
              key={shp.id}
              className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-bold text-[#8A611E]">
                    {shp.id}
                  </p>
                  <button
                    type="button"
                    onClick={() => onViewOrder(shp.orderId)}
                    className="mt-0.5 text-xs font-medium text-slate-500 hover:text-[#8A611E] hover:underline cursor-pointer"
                  >
                    Order: {shp.orderId}
                  </button>
                </div>
                <span className="rounded-full bg-[#FBF0D9] px-2.5 py-0.5 text-[11px] font-semibold text-[#8A611E]">
                  {shp.status}
                </span>
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <p>
                  <strong>Carrier:</strong> {shp.tracking.carrierName} (
                  <span className="font-mono">{shp.tracking.trackingNumber}</span>
                  )
                </p>
                <p>
                  <strong>Location:</strong> {shp.tracking.currentLocation}
                </p>
                <p>
                  <strong>Expected Delivery:</strong> {shp.expectedDeliveryDate}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectShipment(shp.id)}
                className="w-full rounded-lg bg-[#C99A45] py-2 text-xs font-semibold text-white hover:bg-[#B48534] cursor-pointer"
              >
                View Tracking Timeline
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
