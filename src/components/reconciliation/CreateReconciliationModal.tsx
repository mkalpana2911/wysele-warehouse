import { useMemo, useState } from 'react';
import { ClipboardCheck, X } from 'lucide-react';
import type {
  Product,
  ProductWarehouseInventory,
} from '../../types/products';
import type {
  DiscrepancyType,
  ReconciliationLineItem,
  ReconciliationRole,
} from '../../types/reconciliation';
import type { WarehouseRecord } from '../../types/warehouses';

interface CreateReconciliationModalProps {
  open: boolean;
  warehouses: WarehouseRecord[];
  products: Product[];
  inventoryRecords: ProductWarehouseInventory[];
  role: ReconciliationRole;
  assignedWarehouseId: string;
  onClose: () => void;
  onSaveSession: (payload: {
    warehouseId: string;
    warehouseName: string;
    items: ReconciliationLineItem[];
    asDraft: boolean;
  }) => void;
}

export function CreateReconciliationModal({
  open,
  warehouses,
  products,
  inventoryRecords,
  role,
  assignedWarehouseId,
  onClose,
  onSaveSession,
}: CreateReconciliationModalProps) {
  const availableWarehouses = useMemo(() => {
    if (role === 'Warehouse Operator') {
      return warehouses.filter((w) => w.id === assignedWarehouseId);
    }
    return warehouses.filter((w) => w.status === 'Active');
  }, [warehouses, role, assignedWarehouseId]);

  const [warehouseId, setWarehouseId] = useState<string>(
    availableWarehouses[0]?.id ?? ''
  );
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [physicalByProduct, setPhysicalByProduct] = useState<
    Record<string, string>
  >({});
  const [reasonByProduct, setReasonByProduct] = useState<
    Record<string, string>
  >({});
  const [notesByProduct, setNotesByProduct] = useState<Record<string, string>>(
    {}
  );
  const [error, setError] = useState<string | null>(null);

  const productById = useMemo(() => {
    const map: Record<string, Product> = {};
    for (const p of products) {
      map[p.id] = p;
    }
    return map;
  }, [products]);

  const warehouseItems = useMemo(() => {
    return inventoryRecords.filter((inv) => inv.warehouseId === warehouseId);
  }, [inventoryRecords, warehouseId]);

  if (!open) return null;

  const isRowSelected = (productId: string) =>
    selectedIds[productId] ?? true;

  const getPhysicalVal = (productId: string, systemQty: number) => {
    return physicalByProduct[productId] ?? String(systemQty);
  };

  const selectedRows = warehouseItems.filter((inv) =>
    isRowSelected(inv.productId)
  );

  const summary = selectedRows.reduce(
    (acc, inv) => {
      const raw = getPhysicalVal(inv.productId, inv.onHand);
      const parsed = Number(raw);
      const physical = Number.isNaN(parsed) ? inv.onHand : parsed;
      const diff = physical - inv.onHand;
      if (diff === 0) acc.matched += 1;
      else acc.discrepancies += 1;
      return acc;
    },
    { matched: 0, discrepancies: 0 }
  );

  const handleSubmit = (asDraft: boolean) => {
    setError(null);
    const wh = warehouses.find((w) => w.id === warehouseId);
    if (!wh) {
      setError('Select a warehouse.');
      return;
    }
    if (selectedRows.length === 0) {
      setError('Select at least one SKU to reconcile.');
      return;
    }

    const items: ReconciliationLineItem[] = [];
    for (const inv of selectedRows) {
      const raw = getPhysicalVal(inv.productId, inv.onHand).trim();
      const physicalQty = Number(raw);
      if (raw === '' || !Number.isInteger(physicalQty) || physicalQty < 0) {
        setError(
          `Physical quantity for ${inv.sku} must be a non-negative whole number.`
        );
        return;
      }

      const discrepancy = physicalQty - inv.onHand;
      const discrepancyType: DiscrepancyType =
        discrepancy === 0
          ? 'Matched'
          : discrepancy > 0
            ? 'Positive'
            : 'Negative';

      items.push({
        id: `rli-${Date.now()}-${inv.productId}`,
        productId: inv.productId,
        productName: productById[inv.productId]?.name ?? inv.sku,
        sku: inv.sku,
        systemQty: inv.onHand,
        physicalQty,
        discrepancy,
        discrepancyType,
        reason:
          reasonByProduct[inv.productId]?.trim() ||
          (discrepancy === 0 ? 'Cycle count verified' : 'Physical variance'),
        notes: notesByProduct[inv.productId]?.trim() ?? '',
      });
    }

    onSaveSession({
      warehouseId: wh.id,
      warehouseName: wh.name,
      items,
      asDraft,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-rec-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <ClipboardCheck className="h-4 w-4" />
            </div>
            <div>
              <h3
                id="create-rec-title"
                className="text-base font-semibold text-slate-900"
              >
                Create Reconciliation Session
              </h3>
              <p className="text-xs text-slate-500">
                Enter physical cycle counts; discrepancies require manager
                approval before adjusting stock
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

        <div className="wf-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Select Warehouse
              </label>
              <select
                value={warehouseId}
                onChange={(e) => {
                  setWarehouseId(e.target.value);
                  setSelectedIds({});
                  setPhysicalByProduct({});
                  setError(null);
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {availableWarehouses.map((wh) => (
                  <option key={wh.id} value={wh.id}>
                    {wh.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end justify-start sm:justify-end gap-4 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <span className="text-slate-500">Matched: </span>
                <strong className="text-emerald-600 tabular-nums">
                  {summary.matched}
                </strong>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <span className="text-slate-500">Discrepancies: </span>
                <strong className="text-amber-600 tabular-nums">
                  {summary.discrepancies}
                </strong>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2.5 text-center">Check</th>
                  <th className="px-3 py-2.5">Product / SKU</th>
                  <th className="px-3 py-2.5 text-right">System Qty</th>
                  <th className="px-3 py-2.5 text-right">Physical Qty</th>
                  <th className="px-3 py-2.5 text-right">Discrepancy</th>
                  <th className="px-3 py-2.5">Reason / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {warehouseItems.map((inv) => {
                  const checked = isRowSelected(inv.productId);
                  const raw = getPhysicalVal(inv.productId, inv.onHand);
                  const parsed = Number(raw);
                  const diff =
                    raw !== '' && !Number.isNaN(parsed)
                      ? parsed - inv.onHand
                      : 0;

                  return (
                    <tr
                      key={inv.id}
                      className={checked ? 'bg-white' : 'bg-slate-50 opacity-60'}
                    >
                      <td className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedIds((prev) => ({
                              ...prev,
                              [inv.productId]: e.target.checked,
                            }))
                          }
                          className="accent-indigo-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-slate-900">
                          {productById[inv.productId]?.name ?? inv.sku}
                        </p>
                        <p className="font-mono text-[11px] text-indigo-600">
                          {inv.sku}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                        {inv.onHand}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <input
                          type="number"
                          min={0}
                          disabled={!checked}
                          value={raw}
                          onChange={(e) => {
                            setPhysicalByProduct((prev) => ({
                              ...prev,
                              [inv.productId]: e.target.value,
                            }));
                            setError(null);
                          }}
                          className="w-20 rounded border border-slate-200 px-2 py-1 text-right text-xs tabular-nums"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold tabular-nums">
                        <span
                          className={
                            diff === 0
                              ? 'text-emerald-600'
                              : diff > 0
                                ? 'text-sky-600'
                                : 'text-rose-600'
                          }
                        >
                          {diff > 0 ? `+${diff}` : diff}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-col gap-1">
                          <input
                            type="text"
                            disabled={!checked}
                            value={reasonByProduct[inv.productId] ?? ''}
                            onChange={(e) =>
                              setReasonByProduct((prev) => ({
                                ...prev,
                                [inv.productId]: e.target.value,
                              }))
                            }
                            placeholder="Reason (optional)"
                            className="w-full rounded border border-slate-200 px-2 py-1 text-[11px]"
                          />
                          <input
                            type="text"
                            disabled={!checked}
                            value={notesByProduct[inv.productId] ?? ''}
                            onChange={(e) =>
                              setNotesByProduct((prev) => ({
                                ...prev,
                                [inv.productId]: e.target.value,
                              }))
                            }
                            placeholder="Count notes..."
                            className="w-full rounded border border-slate-200 px-2 py-1 text-[11px]"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            Submit Session
          </button>
        </div>
      </div>
    </div>
  );
}
