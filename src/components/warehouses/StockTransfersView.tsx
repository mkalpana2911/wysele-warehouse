import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Send, Truck, XCircle } from 'lucide-react';
import type {
  Product,
  ProductWarehouseInventory,
} from '../../types/products';
import type {
  StockTransfer,
  TransferStatus,
  UserRole,
  WarehouseRecord,
} from '../../types/warehouses';

interface StockTransfersViewProps {
  warehouses: WarehouseRecord[];
  products: Product[];
  inventoryRecords: ProductWarehouseInventory[];
  transfers: StockTransfer[];
  role: UserRole;
  assignedWarehouseId: string;
  onCreateTransfer: (data: {
    sourceWarehouseId: string;
    destinationWarehouseId: string;
    productId: string;
    productName: string;
    sku: string;
    quantity: number;
    reason: string;
    notes: string;
    asDraft: boolean;
  }) => void;
  onUpdateTransferStatus: (
    transfer: StockTransfer,
    nextStatus: TransferStatus
  ) => void;
}

const TRANSFER_BADGE: Record<TransferStatus, string> = {
  Draft: 'border-slate-200 bg-slate-100 text-slate-600',
  Requested: 'border-amber-200 bg-amber-50 text-amber-700',
  Approved: 'border-sky-200 bg-sky-50 text-sky-700',
  'In Transit': 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Received: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Cancelled: 'border-rose-200 bg-rose-50 text-rose-700',
};

export function StockTransfersView({
  warehouses,
  products,
  inventoryRecords,
  transfers,
  role,
  assignedWarehouseId,
  onCreateTransfer,
  onUpdateTransferStatus,
}: StockTransfersViewProps) {
  const operationalWarehouses = useMemo(
    () => warehouses.filter((w) => w.status === 'Active'),
    [warehouses]
  );

  const [sourceWarehouseId, setSourceWarehouseId] = useState<string>(
    role === 'Warehouse Operator'
      ? assignedWarehouseId
      : operationalWarehouses[0]?.id ?? ''
  );
  const [destinationWarehouseId, setDestinationWarehouseId] = useState<string>(
    operationalWarehouses[1]?.id ?? ''
  );
  const [productId, setProductId] = useState<string>(products[0]?.id ?? '');
  const [quantity, setQuantity] = useState<string>('10');
  const [reason, setReason] = useState<string>('Stock Rebalancing');
  const [notes, setNotes] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | TransferStatus>(
    'All'
  );
  const [formError, setFormError] = useState<string | null>(null);

  const isReadOnly = role === 'Auditor';
  const canApprove =
    role === 'Administrator' || role === 'Fulfilment Manager';

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId),
    [products, productId]
  );

  const availableInSource = useMemo(() => {
    const rec = inventoryRecords.find(
      (inv) =>
        inv.warehouseId === sourceWarehouseId && inv.productId === productId
    );
    return rec?.available ?? 0;
  }, [inventoryRecords, sourceWarehouseId, productId]);

  const warehouseNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const wh of warehouses) {
      map[wh.id] = wh.name;
    }
    return map;
  }, [warehouses]);

  const filteredTransfers = useMemo(() => {
    return transfers.filter((t) => {
      if (
        role === 'Warehouse Operator' &&
        t.sourceWarehouseId !== assignedWarehouseId &&
        t.destinationWarehouseId !== assignedWarehouseId
      ) {
        return false;
      }
      if (statusFilter !== 'All' && t.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [transfers, role, assignedWarehouseId, statusFilter]);

  const submitTransfer = (asDraft: boolean) => {
    setFormError(null);

    if (!sourceWarehouseId || !destinationWarehouseId) {
      setFormError('Select both source and destination warehouses.');
      return;
    }
    if (sourceWarehouseId === destinationWarehouseId) {
      setFormError('Source and destination warehouses must be different.');
      return;
    }
    if (!selectedProduct) {
      setFormError('Select a product to transfer.');
      return;
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      setFormError('Transfer quantity must be a positive whole number.');
      return;
    }
    if (qty > availableInSource) {
      setFormError(
        `Transfer quantity (${qty}) exceeds available stock (${availableInSource}) at the source warehouse.`
      );
      return;
    }

    const duplicateActive = transfers.some(
      (t) =>
        t.sourceWarehouseId === sourceWarehouseId &&
        t.destinationWarehouseId === destinationWarehouseId &&
        t.productId === selectedProduct.id &&
        t.quantity === qty &&
        (t.status === 'Draft' ||
          t.status === 'Requested' ||
          t.status === 'Approved')
    );
    if (duplicateActive) {
      setFormError(
        'An active transfer with the same route, product, and quantity already exists.'
      );
      return;
    }

    onCreateTransfer({
      sourceWarehouseId,
      destinationWarehouseId,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      sku: selectedProduct.sku,
      quantity: qty,
      reason,
      notes: notes.trim(),
      asDraft,
    });

    setNotes('');
    setQuantity('10');
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15';

  return (
    <div className="space-y-6">
      {/* Initiate Stock Transfer Form */}
      {!isReadOnly && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Initiate Warehouse-to-Warehouse Transfer
              </h3>
              <p className="text-xs text-slate-500">
                Move available stock between operational facilities with staged
                approval tracking
              </p>
            </div>
          </div>

          {formError && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {formError}
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Source Warehouse <span className="text-rose-500">*</span>
              </label>
              <select
                value={sourceWarehouseId}
                onChange={(e) => {
                  setSourceWarehouseId(e.target.value);
                  setFormError(null);
                }}
                className={inputClass}
              >
                {operationalWarehouses.map((wh) => (
                  <option key={wh.id} value={wh.id}>
                    {wh.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Destination Warehouse <span className="text-rose-500">*</span>
              </label>
              <select
                value={destinationWarehouseId}
                onChange={(e) => {
                  setDestinationWarehouseId(e.target.value);
                  setFormError(null);
                }}
                className={inputClass}
              >
                {operationalWarehouses.map((wh) => (
                  <option key={wh.id} value={wh.id}>
                    {wh.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Product <span className="text-rose-500">*</span>
              </label>
              <select
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  setFormError(null);
                }}
                className={inputClass}
              >
                {products
                  .filter((p) => p.status === 'Active')
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                SKU
              </label>
              <input
                type="text"
                readOnly
                value={selectedProduct?.sku ?? ''}
                className={`${inputClass} bg-slate-50 font-mono text-slate-600`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700">
                  Transfer Quantity <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] font-medium text-indigo-600 tabular-nums">
                  Available: {availableInSource}
                </span>
              </div>
              <input
                type="number"
                min={1}
                step={1}
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  setFormError(null);
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Transfer Reason
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className={inputClass}
              >
                <option value="Stock Rebalancing">Stock Rebalancing</option>
                <option value="Order Fulfilment">Order Fulfilment</option>
                <option value="Regional Demand">Regional Demand</option>
                <option value="Safety Stock Replenishment">
                  Safety Stock Replenishment
                </option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional dispatch instructions or reference..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => submitTransfer(true)}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => submitTransfer(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Request Transfer</span>
            </button>
          </div>
        </div>
      )}

      {/* Transfer History Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Stock Transfer History
            </h3>
            <p className="text-xs text-slate-500">
              Track inter-warehouse movements from request through receipt
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All' | TransferStatus)
            }
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Requested">Requested</option>
            <option value="Approved">Approved</option>
            <option value="In Transit">In Transit</option>
            <option value="Received">Received</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Transfer ID</th>
                <th className="px-4 py-3">Source Warehouse</th>
                <th className="px-4 py-3">Destination Warehouse</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3 text-right">Quantity</th>
                <th className="px-4 py-3">Created Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransfers.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    No stock transfers match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredTransfers.map((trf) => (
                  <tr key={trf.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                      {trf.id}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {warehouseNameById[trf.sourceWarehouseId] ??
                        trf.sourceWarehouseId}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <ArrowRight className="h-3 w-3 text-slate-400" />
                        {warehouseNameById[trf.destinationWarehouseId] ??
                          trf.destinationWarehouseId}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {trf.productName}
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {trf.sku}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                      {trf.quantity}
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                      {trf.createdDate}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          TRANSFER_BADGE[trf.status]
                        }`}
                      >
                        {trf.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {isReadOnly ? (
                        <span className="text-[11px] text-slate-400">
                          Read-only
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          {trf.status === 'Draft' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateTransferStatus(trf, 'Requested')
                              }
                              className="rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                            >
                              Submit
                            </button>
                          )}
                          {trf.status === 'Requested' && canApprove && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateTransferStatus(trf, 'Approved')
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-1 text-[11px] font-medium text-sky-700 hover:bg-sky-100 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Approve</span>
                            </button>
                          )}
                          {trf.status === 'Approved' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateTransferStatus(trf, 'In Transit')
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-indigo-700 cursor-pointer"
                            >
                              <Truck className="h-3 w-3" />
                              <span>Dispatch</span>
                            </button>
                          )}
                          {trf.status === 'In Transit' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateTransferStatus(trf, 'Received')
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Mark Received</span>
                            </button>
                          )}
                          {(trf.status === 'Draft' ||
                            trf.status === 'Requested' ||
                            trf.status === 'Approved') && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateTransferStatus(trf, 'Cancelled')
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <XCircle className="h-3 w-3" />
                              <span>Cancel</span>
                            </button>
                          )}
                          {(trf.status === 'Received' ||
                            trf.status === 'Cancelled') && (
                            <span className="text-[11px] text-slate-400">
                              Completed
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
