import { useState } from 'react';
import {
  ArrowLeft,
  Copy,
  Edit3,
  MapPin,
  Package,
  Power,
  Trash2,
} from 'lucide-react';
import type {
  Product,
  ProductCategory,
  ProductMovementRecord,
  ProductWarehouseInventory,
} from '../../types/products';

interface ProductDetailsViewProps {
  product: Product;
  category: ProductCategory | undefined;
  warehouseInventory: ProductWarehouseInventory[];
  movements: ProductMovementRecord[];
  onBack: () => void;
  onEdit: (product: Product) => void;
  onToggleStatus: (product: Product) => void;
  onDelete: (product: Product) => void;
  onCopySku: (sku: string) => void;
}

type DetailTab = 'overview' | 'specifications' | 'inventory' | 'movements';

export function ProductDetailsView({
  product,
  category,
  warehouseInventory,
  movements,
  onBack,
  onEdit,
  onToggleStatus,
  onDelete,
  onCopySku,
}: ProductDetailsViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const productInventory = warehouseInventory.filter(
    (inv) => inv.productId === product.id
  );
  const productMovements = movements.filter((m) => m.sku === product.sku);

  const totalOnHand = productInventory.reduce((sum, i) => sum + i.onHand, 0);
  const totalAvailable = productInventory.reduce(
    (sum, i) => sum + i.available,
    0
  );
  const totalReserved = productInventory.reduce(
    (sum, i) => sum + i.reserved,
    0
  );

  const tabs: Array<{ id: DetailTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'specifications', label: 'Specifications' },
    { id: 'inventory', label: 'Inventory' },
    { id: 'movements', label: 'Stock Movements' },
  ];

  return (
    <div className="space-y-5">
      {/* Top action bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 self-start cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Product Catalogue</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(product)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit Product</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleStatus(product)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Power className="h-3.5 w-3.5" />
            <span>
              {product.status === 'Active' ? 'Deactivate' : 'Reactivate'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(product)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Product Overview Header Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-24 w-24 shrink-0 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
              <Package className="h-10 w-10" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-semibold text-slate-900">
                {product.name}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  product.status === 'Active'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    product.status === 'Active'
                      ? 'bg-emerald-500'
                      : 'bg-slate-400'
                  }`}
                />
                {product.status}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <div className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-800">
                <span>{product.sku}</span>
                <button
                  type="button"
                  onClick={() => onCopySku(product.sku)}
                  className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                  title="Copy SKU"
                >
                  <Copy className="h-3 w-3" />
                </button>
              </div>
              <span>&middot;</span>
              <span>
                Brand:{' '}
                <strong className="font-medium text-slate-900">
                  {product.brand}
                </strong>
              </span>
              <span>&middot;</span>
              <span>
                Category:{' '}
                <strong className="font-medium text-slate-900">
                  {category?.name ?? 'Uncategorized'}
                </strong>
              </span>
            </div>

            <p className="mt-3 text-xs text-slate-600 leading-relaxed max-w-3xl">
              {product.description || 'No product description provided.'}
            </p>
          </div>
        </div>

        {/* Detail Tabs */}
        <div className="mt-6 flex gap-1 border-b border-slate-200 overflow-x-auto">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Panels */}
        <div className="pt-5">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Catalogue Summary
                </h4>
                <dl className="mt-3 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Unit of Measurement</dt>
                    <dd className="font-medium text-slate-900">
                      {product.unitOfMeasurement}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Created Date</dt>
                    <dd className="font-medium text-slate-900 tabular-nums">
                      {product.createdDate}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Inventory Tracking</dt>
                    <dd className="font-medium text-slate-900">
                      {product.trackInventory ? 'Enabled' : 'Disabled'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Total On-Hand (Network)</dt>
                    <dd className="font-semibold text-slate-900 tabular-nums">
                      {totalOnHand.toLocaleString()} {product.unitOfMeasurement}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Replenishment Thresholds
                </h4>
                <dl className="mt-3 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Reorder Level</dt>
                    <dd className="font-semibold text-amber-700 tabular-nums">
                      {product.reorderLevel} units
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Minimum Stock Level</dt>
                    <dd className="font-medium text-slate-900 tabular-nums">
                      {product.minStockLevel} units
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Maximum Stock Level</dt>
                    <dd className="font-medium text-slate-900 tabular-nums">
                      {product.maxStockLevel} units
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Active Warehouse Nodes</dt>
                    <dd className="font-medium text-slate-900 tabular-nums">
                      {productInventory.length} warehouses
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Technical Specifications
              </h4>
              <dl className="mt-3 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-slate-500">Model Number</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {product.modelNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Manufacturer</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {product.manufacturer}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Unit of Measurement</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {product.unitOfMeasurement}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Weight</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {product.weight}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Dimensions</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {product.dimensions}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Barcode (EAN / UPC)</dt>
                  <dd className="mt-0.5 font-mono font-medium text-slate-900">
                    {product.barcode}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Total On-Hand</p>
                  <p className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                    {totalOnHand.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Available</p>
                  <p className="mt-0.5 text-base font-bold text-indigo-600 tabular-nums">
                    {totalAvailable.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Reserved</p>
                  <p className="mt-0.5 text-base font-bold text-sky-600 tabular-nums">
                    {totalReserved.toLocaleString()}
                  </p>
                </div>
              </div>

              {productInventory.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                  No warehouse inventory records found for this product.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">Warehouse</th>
                        <th className="px-4 py-2.5">Bin Location</th>
                        <th className="px-4 py-2.5 text-right">On-Hand</th>
                        <th className="px-4 py-2.5 text-right">Available</th>
                        <th className="px-4 py-2.5 text-right">Reserved</th>
                        <th className="px-4 py-2.5">Last Updated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {productInventory.map((inv) => (
                        <tr key={inv.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-slate-400" />
                              {inv.warehouseName}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-600">
                            {inv.binLocation}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                            {inv.onHand.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-indigo-600 tabular-nums">
                            {inv.available.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-sky-600 tabular-nums">
                            {inv.reserved.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-slate-500 tabular-nums">
                            {inv.lastUpdated}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'movements' && (
            <div>
              {productMovements.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                  No stock movement records found for SKU {product.sku}.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">Movement Type</th>
                        <th className="px-4 py-2.5">Warehouse</th>
                        <th className="px-4 py-2.5 text-right">Qty Changed</th>
                        <th className="px-4 py-2.5">Reference</th>
                        <th className="px-4 py-2.5">User</th>
                        <th className="px-4 py-2.5">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {productMovements.map((mov) => (
                        <tr key={mov.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {mov.movementType}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {mov.warehouseName}
                          </td>
                          <td
                            className={`px-4 py-3 text-right font-semibold tabular-nums ${
                              mov.quantityDelta > 0
                                ? 'text-emerald-600'
                                : 'text-slate-800'
                            }`}
                          >
                            {mov.quantityDelta > 0
                              ? `+${mov.quantityDelta}`
                              : mov.quantityDelta}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-600">
                            {mov.reference}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {mov.userResponsible}
                          </td>
                          <td className="px-4 py-3 text-slate-500 tabular-nums">
                            {mov.timestamp}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
