import { useMemo, useState } from 'react';
import {
  Barcode,
  Copy,
  Eye,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  Product,
  ProductCategory,
  ProductWarehouseInventory,
} from '../../types/products';
import { generateDeterministicSku } from '../../utils/skuGenerator';

interface SkuManagementViewProps {
  products: Product[];
  categories: ProductCategory[];
  warehouseInventory: ProductWarehouseInventory[];
  onViewProduct: (product: Product) => void;
  onCopySku: (sku: string) => void;
  onCreateProductWithSku: (sku: string) => void;
}

export function SkuManagementView({
  products,
  categories,
  warehouseInventory,
  onViewProduct,
  onCopySku,
  onCreateProductWithSku,
}: SkuManagementViewProps) {
  const [skuSearch, setSkuSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    categories[0]?.id ?? ''
  );
  const [productHint, setProductHint] = useState('');
  const [generatedSku, setGeneratedSku] = useState('');

  const categoryNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[c.id] = c.name;
    }
    return map;
  }, [categories]);

  const skuMetricsByProductId = useMemo(() => {
    const map: Record<string, { totalStock: number; warehouseCount: number }> =
      {};
    for (const inv of warehouseInventory) {
      if (!map[inv.productId]) {
        map[inv.productId] = { totalStock: 0, warehouseCount: 0 };
      }
      map[inv.productId].totalStock += inv.onHand;
      if (inv.onHand > 0) {
        map[inv.productId].warehouseCount += 1;
      }
    }
    return map;
  }, [warehouseInventory]);

  const filteredProducts = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q)
    );
  }, [products, skuSearch]);

  const handleGenerate = () => {
    const category = categories.find((c) => c.id === selectedCategoryId);
    const nextSku = generateDeterministicSku(category, productHint, products);
    setGeneratedSku(nextSku);
  };

  return (
    <div className="space-y-5">
      {/* Deterministic SKU Generator Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              SKU Identifier Generator
            </h3>
            <p className="text-xs text-slate-500">
              Generate sequential, collision-free SKU codes following the{' '}
              <span className="font-mono text-slate-700">CAT-SUB-0000</span>{' '}
              standard
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Category Prefix
            </label>
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.code})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Product Type / Keyword
            </label>
            <input
              type="text"
              value={productHint}
              onChange={(e) => setProductHint(e.target.value)}
              placeholder="e.g. Dell Monitor, Wireless Mouse"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4 flex gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Generate Unique SKU</span>
            </button>
          </div>
        </div>

        {generatedSku && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-indigo-900">
                Generated SKU:
              </span>
              <code className="rounded bg-white px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 border border-indigo-200">
                {generatedSku}
              </code>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onCopySku(generatedSku)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </button>
              <button
                type="button"
                onClick={() => onCreateProductWithSku(generatedSku)}
                className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create Product</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SKU Registry Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              SKU Registry
            </h3>
            <p className="text-xs text-slate-500">
              Unique SKU identifiers mapped to barcodes and warehouse presence
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={skuSearch}
              onChange={(e) => setSkuSearch(e.target.value)}
              placeholder="Search SKU, product, or barcode..."
              aria-label="Search SKU registry"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {skuSearch && (
              <button
                type="button"
                onClick={() => setSkuSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">SKU Code</th>
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3">Barcode</th>
                <th className="px-4 py-3 text-right">Total Stock</th>
                <th className="px-4 py-3 text-center">Warehouses</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    No SKU records match &ldquo;{skuSearch}&rdquo;.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const metrics = skuMetricsByProductId[product.id] ?? {
                    totalStock: 0,
                    warehouseCount: 0,
                  };
                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                        {product.sku}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {product.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {categoryNameById[product.categoryId] ?? 'Uncategorized'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {product.brand}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-600">
                          <Barcode className="h-3.5 w-3.5 text-slate-400" />
                          {product.barcode}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                        {metrics.totalStock.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums">
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-100 px-1.5 text-[11px] font-semibold text-slate-700">
                          {metrics.warehouseCount}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                            product.status === 'Active'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-100 text-slate-600'
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onCopySku(product.sku)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onViewProduct(product)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 cursor-pointer"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Details</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
