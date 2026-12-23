import { useMemo, useState } from 'react';
import { PackageCheck, Truck, X } from 'lucide-react';
import type { ManagedOrder } from '../../types/orders';
import type { ShipmentItem } from '../../types/shipments';

interface CreateShipmentModalProps {
  open: boolean;
  orders: ManagedOrder[];
  onClose: () => void;
  onCreateShipment: (payload: {
    order: ManagedOrder;
    warehouseId: string;
    warehouseName: string;
    items: ShipmentItem[];
    carrierName: string;
    expectedDeliveryDate: string;
  }) => void;
}

export function CreateShipmentModal({
  open,
  orders,
  onClose,
  onCreateShipment,
}: CreateShipmentModalProps) {
  const eligibleOrders = useMemo(() => {
    return orders.filter((order) => {
      if (
        order.status !== 'Reserved' &&
        order.status !== 'Partially Fulfilled' &&
        order.status !== 'Processing'
      ) {
        return false;
      }
      const hasRemaining = order.allocations.some((a) => a.reservedQty > 0);
      return hasRemaining;
    });
  }, [orders]);

  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    eligibleOrders[0]?.id ?? ''
  );
  const selectedOrder = useMemo(
    () => eligibleOrders.find((o) => o.id === selectedOrderId) ?? null,
    [eligibleOrders, selectedOrderId]
  );

  const availableWarehousesForOrder = useMemo(() => {
    if (!selectedOrder) return [];
    const seen = new Map<string, string>();
    for (const alloc of selectedOrder.allocations) {
      if (alloc.reservedQty > 0 && !seen.has(alloc.warehouseId)) {
        seen.set(alloc.warehouseId, alloc.warehouseName);
      }
    }
    return Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
  }, [selectedOrder]);

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>(
    availableWarehousesForOrder[0]?.id ?? ''
  );

  const activeWarehouseId = availableWarehousesForOrder.some(
    (w) => w.id === selectedWarehouseId
  )
    ? selectedWarehouseId
    : availableWarehousesForOrder[0]?.id ?? '';

  const allocationsInWarehouse = useMemo(() => {
    if (!selectedOrder || !activeWarehouseId) return [];
    return selectedOrder.allocations.filter(
      (a) => a.warehouseId === activeWarehouseId && a.reservedQty > 0
    );
  }, [selectedOrder, activeWarehouseId]);

  const [qtyByProductId, setQtyByProductId] = useState<Record<string, number>>(
    {}
  );
  const [carrierName, setCarrierName] = useState('BlueDart Express');
  const [expectedDeliveryDate, setExpectedDeliveryDate] =
    useState('19 Dec 2026');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const getShipQty = (productId: string, maxQty: number) => {
    const val = qtyByProductId[productId];
    return val === undefined ? maxQty : val;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedOrder) {
      setError('Select an eligible order with reserved stock.');
      return;
    }
    const warehouseObj = availableWarehousesForOrder.find(
      (w) => w.id === activeWarehouseId
    );
    if (!warehouseObj) {
      setError('Select a dispatch warehouse.');
      return;
    }

    const items: ShipmentItem[] = [];
    for (const alloc of allocationsInWarehouse) {
      const qty = getShipQty(alloc.productId, alloc.reservedQty);
      if (!Number.isInteger(qty) || qty < 0) {
        setError('Shipment quantities must be whole numbers.');
        return;
      }
      if (qty > alloc.reservedQty) {
        setError(
          `Shipment quantity for ${alloc.sku} (${qty}) cannot exceed remaining reserved quantity (${alloc.reservedQty}).`
        );
        return;
      }
      if (qty > 0) {
        items.push({
          id: `si-${Date.now()}-${alloc.productId}`,
          productId: alloc.productId,
          productName: alloc.productName,
          sku: alloc.sku,
          reservedQty: alloc.reservedQty,
          shippedQty: qty,
          remainingQty: alloc.reservedQty - qty,
        });
      }
    }

    if (items.length === 0) {
      setError('Enter at least 1 unit to ship.');
      return;
    }

    onCreateShipment({
      order: selectedOrder,
      warehouseId: warehouseObj.id,
      warehouseName: warehouseObj.name,
      items,
      carrierName,
      expectedDeliveryDate,
    });
  };

  const totalSelectedUnits = allocationsInWarehouse.reduce(
    (sum, a) => sum + getShipQty(a.productId, a.reservedQty),
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-shipment-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Truck className="h-4 w-4" />
            </div>
            <div>
              <h3
                id="create-shipment-title"
                className="text-base font-semibold text-slate-900"
              >
                Create Shipment
              </h3>
              <p className="text-xs text-slate-500">
                Create a full or partial shipment from eligible reserved orders
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="wf-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          {eligibleOrders.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-600">
              No eligible orders with remaining reserved quantities are
              available for shipment creation.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Eligible Order
                  </label>
                  <select
                    value={selectedOrderId}
                    onChange={(e) => {
                      setSelectedOrderId(e.target.value);
                      setQtyByProductId({});
                      setError(null);
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    {eligibleOrders.map((ord) => (
                      <option key={ord.id} value={ord.id}>
                        {ord.id} — {ord.customer.name} ({ord.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Dispatch Warehouse
                  </label>
                  <select
                    value={activeWarehouseId}
                    onChange={(e) => {
                      setSelectedWarehouseId(e.target.value);
                      setQtyByProductId({});
                      setError(null);
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    {availableWarehousesForOrder.map((wh) => (
                      <option key={wh.id} value={wh.id}>
                        {wh.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Carrier
                  </label>
                  <select
                    value={carrierName}
                    onChange={(e) => setCarrierName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="BlueDart Express">BlueDart Express</option>
                    <option value="Delhivery Surface">Delhivery Surface</option>
                    <option value="FedEx India">FedEx India</option>
                    <option value="DHL Express">DHL Express</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Expected Delivery
                  </label>
                  <input
                    type="text"
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Reserved Items for Partial/Full Shipment */}
              <div>
                <p className="text-xs font-semibold text-slate-900 mb-2">
                  Reserved Items in Selected Warehouse
                </p>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-3 py-2">Product</th>
                        <th className="px-3 py-2">SKU</th>
                        <th className="px-3 py-2 text-right">
                          Remaining Reserved
                        </th>
                        <th className="px-3 py-2 text-right">Ship Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {allocationsInWarehouse.map((alloc) => (
                        <tr key={alloc.id}>
                          <td className="px-3 py-2.5 font-medium text-slate-900">
                            {alloc.productName}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-indigo-600">
                            {alloc.sku}
                          </td>
                          <td className="px-3 py-2.5 text-right font-semibold text-sky-600 tabular-nums">
                            {alloc.reservedQty}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <input
                              type="number"
                              min={0}
                              max={alloc.reservedQty}
                              value={getShipQty(
                                alloc.productId,
                                alloc.reservedQty
                              )}
                              onChange={(e) => {
                                const val =
                                  Number.parseInt(e.target.value, 10) || 0;
                                setQtyByProductId((prev) => ({
                                  ...prev,
                                  [alloc.productId]: val,
                                }));
                                setError(null);
                              }}
                              className="w-20 rounded border border-slate-200 px-2 py-1 text-right text-xs tabular-nums"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Shipment Summary */}
              <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3.5 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-900">
                  <PackageCheck className="h-4 w-4 text-indigo-600" />
                  <span>
                    Creating shipment for{' '}
                    <strong>{totalSelectedUnits} units</strong> (stock will be
                    deducted only upon dispatch).
                  </span>
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            {eligibleOrders.length > 0 && (
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                Confirm &amp; Create Shipment
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
