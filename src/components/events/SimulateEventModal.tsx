import { useState } from 'react';
import { Activity, X } from 'lucide-react';
import type { WarehouseEventType } from '../../types/events';
import type { Product } from '../../types/products';
import type { WarehouseRecord } from '../../types/warehouses';

interface SimulateEventModalProps {
  open: boolean;
  warehouses: WarehouseRecord[];
  products: Product[];
  existingEventIds: string[];
  onClose: () => void;
  onSimulate: (payload: {
    eventId: string;
    warehouseId: string;
    warehouseCode: string;
    eventType: WarehouseEventType;
    sequenceNumber: number;
    productId: string;
    sku: string;
    quantity: number;
  }) => void;
}

export function SimulateEventModal({
  open,
  warehouses,
  products,
  existingEventIds,
  onClose,
  onSimulate,
}: SimulateEventModalProps) {
  const [eventId, setEventId] = useState(
    `EVT-2026-${9106 + existingEventIds.length}`
  );
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? 'wh-01');
  const [eventType, setEventType] =
    useState<WarehouseEventType>('STOCK_RECEIVED');
  const [sequenceNumber, setSequenceNumber] = useState('101');
  const [productId, setProductId] = useState(products[0]?.id ?? 'prod-1');
  const [quantity, setQuantity] = useState('10');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const wh = warehouses.find((w) => w.id === warehouseId) ?? warehouses[0];
    const prod = products.find((p) => p.id === productId) ?? products[0];
    const seq = Number.parseInt(sequenceNumber, 10) || 1;
    const qty = Number.parseInt(quantity, 10) || 1;

    onSimulate({
      eventId: eventId.trim(),
      warehouseId: wh.id,
      warehouseCode: wh.code,
      eventType,
      sequenceNumber: seq,
      productId: prod.id,
      sku: prod.sku,
      quantity: qty,
    });
    onClose();
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="simulate-event-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600" />
            <h4
              id="simulate-event-title"
              className="text-sm font-semibold text-slate-900"
            >
              Simulate Incoming Warehouse Event
            </h4>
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
              Event ID (reuse an existing ID to test deduplication)
            </label>
            <input
              type="text"
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Warehouse
              </label>
              <select
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className={inputClass}
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sequence Number
              </label>
              <input
                type="number"
                min={1}
                value={sequenceNumber}
                onChange={(e) => setSequenceNumber(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Event Type
            </label>
            <select
              value={eventType}
              onChange={(e) =>
                setEventType(e.target.value as WarehouseEventType)
              }
              className={inputClass}
            >
              <option value="STOCK_RECEIVED">STOCK_RECEIVED</option>
              <option value="STOCK_ADJUSTED">STOCK_ADJUSTED</option>
              <option value="STOCK_DAMAGED">STOCK_DAMAGED</option>
              <option value="STOCK_RETURNED">STOCK_RETURNED</option>
              <option value="STOCK_TRANSFERRED">STOCK_TRANSFERRED</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Product / SKU
              </label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className={inputClass}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Quantity
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className={inputClass}
              />
            </div>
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
              Send Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
