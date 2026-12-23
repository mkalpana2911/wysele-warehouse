import { useState } from 'react';
import { X } from 'lucide-react';
import type { ShipmentRecord, ShipmentTrackingInfo } from '../../types/shipments';

interface TrackingModalProps {
  open: boolean;
  shipment: ShipmentRecord | null;
  onClose: () => void;
  onSave: (
    shipmentId: string,
    tracking: ShipmentTrackingInfo,
    expectedDeliveryDate: string
  ) => void;
}

export function TrackingModal({
  open,
  shipment,
  onClose,
  onSave,
}: TrackingModalProps) {
  const [trackingNumber, setTrackingNumber] = useState(
    shipment?.tracking.trackingNumber ?? ''
  );
  const [carrierName, setCarrierName] = useState(
    shipment?.tracking.carrierName ?? ''
  );
  const [currentLocation, setCurrentLocation] = useState(
    shipment?.tracking.currentLocation ?? ''
  );
  const [deliveryStatus, setDeliveryStatus] = useState(
    shipment?.tracking.deliveryStatus ?? ''
  );
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(
    shipment?.expectedDeliveryDate ?? ''
  );

  if (!open || !shipment) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      shipment.id,
      {
        trackingNumber: trackingNumber.trim() || shipment.tracking.trackingNumber,
        carrierName: carrierName.trim() || shipment.tracking.carrierName,
        currentLocation:
          currentLocation.trim() || shipment.tracking.currentLocation,
        deliveryStatus:
          deliveryStatus.trim() || shipment.tracking.deliveryStatus,
      },
      expectedDeliveryDate.trim() || shipment.expectedDeliveryDate
    );
    onClose();
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h4
              id="tracking-modal-title"
              className="text-sm font-semibold text-slate-900"
            >
              Update Tracking — {shipment.id}
            </h4>
            <p className="text-[11px] text-slate-500">
              Simulated carrier tracking details
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Tracking Number
            </label>
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Carrier Name
            </label>
            <input
              type="text"
              value={carrierName}
              onChange={(e) => setCarrierName(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Current Location
            </label>
            <input
              type="text"
              value={currentLocation}
              onChange={(e) => setCurrentLocation(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Delivery Status Note
            </label>
            <input
              type="text"
              value={deliveryStatus}
              onChange={(e) => setDeliveryStatus(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Expected Delivery Date
            </label>
            <input
              type="text"
              value={expectedDeliveryDate}
              onChange={(e) => setExpectedDeliveryDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Save Tracking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
