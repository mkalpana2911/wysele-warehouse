'use client';

import { useMemo, useState } from 'react';
import {
  Archive,
  Download,
  Edit3,
  FolderTree,
  Package,
  Plus,
  Search,
} from 'lucide-react';
import { AddCategoryModal } from './AddCategoryModal';
import { ProductFormModal } from './ProductFormModal';
export { InventorySkuBarcodeView } from './InventorySkuBarcodeView';
import { exportInventoryCsv } from '../../services/inventoryModuleService';
import type { InvCategory, InvProduct } from '../../types/inventoryModule';

export function InventoryProductsView({
  products,
  categories,
  globalSearch,
  canEdit,
  onSaveProduct,
  onArchiveProduct,
}: {
  products: InvProduct[];
  categories: InvCategory[];
  globalSearch: string;
  canEdit: boolean;
  onSaveProduct: (p: InvProduct, isEdit: boolean) => void;
  onArchiveProduct: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Archived'>('All');
  const [editing, setEditing] = useState<InvProduct | null>(null);
  const [showForm, setShowForm] = useState(false);

  const q = (search || globalSearch).trim().toLowerCase();
  const filtered = useMemo(
    () =>
      products.filter((p) => {
        if (catFilter !== 'All' && p.category !== catFilter) return false;
        if (statusFilter !== 'All' && p.status !== statusFilter) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.barcode.toLowerCase().includes(q)
        );
      }),
    [products, catFilter, statusFilter, q]
  );

  const openNew = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (p: InvProduct) => {
    setEditing(p);
    setShowForm(true);
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D4] px-5 py-4">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-[#C99A45]" />
            <h2 className="text-sm font-bold text-[#493722]">
              Product Catalogue ({filtered.length})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-48">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#887A68]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU or name..."
                className="h-8 w-full rounded-lg border border-[#EDE3D4] pl-8 pr-2 text-xs"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#EDE3D4] px-2 text-xs"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | 'Active' | 'Archived')
              }
              className="h-8 rounded-lg border border-[#EDE3D4] px-2 text-xs"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Archived">Archived</option>
            </select>
            <button
              type="button"
              onClick={() =>
                exportInventoryCsv(
                  'wareflow-products.csv',
                  ['SKU', 'Name', 'Category', 'UoM', 'Purchase Price', 'Reorder', 'Status'],
                  filtered.map((p) => [
                    p.sku,
                    p.name,
                    p.category,
                    p.uom,
                    p.purchasePrice,
                    p.reorderLevel,
                    p.status,
                  ])
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#C99A45]" /> Export
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={openNew}
                className="inline-flex items-center gap-1 rounded-lg bg-[#C99A45] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Product
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBF6ED] text-[11px] uppercase tracking-wider text-[#887A68]">
              <tr>
                <th className="px-4 py-3">Product &amp; Tracking</th>
                <th className="px-4 py-3">SKU / Barcode</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Purchase / Selling</th>
                <th className="px-4 py-3">Reorder</th>
                <th className="px-4 py-3">Status</th>
                {canEdit && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D4]/70">
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#493722]">{p.name}</p>
                    <p className="text-[10px] text-[#887A68]">
                      {p.uom}
                      {p.batchTracked ? ' · Batch' : ''}
                      {p.serialTracked ? ' · Serial' : ''}
                      {p.expiryTracked ? ' · Expiry' : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono">
                    <p className="font-semibold">{p.sku}</p>
                    <p className="text-[10px] text-[#887A68]">{p.barcode}</p>
                  </td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3 tabular-nums">
                    ₹{p.purchasePrice.toLocaleString()} / ₹{p.sellingPrice.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{p.reorderLevel}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        p.status === 'Active'
                          ? 'bg-[#E7F0E4] text-[#5D7A54]'
                          : 'bg-[#EFE2CC] text-[#887A68]'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  {canEdit && (
                    <td className="px-4 py-3 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-lg border border-[#EDE3D4] px-2 py-1 text-[11px] font-semibold cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3 inline" /> Edit
                      </button>
                      {p.status === 'Active' && (
                        <button
                          type="button"
                          onClick={() => onArchiveProduct(p.id)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 cursor-pointer"
                        >
                          <Archive className="h-3 w-3 inline" /> Archive
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ProductFormModal
        open={showForm}
        editing={editing}
        products={products}
        categories={categories}
        onClose={() => setShowForm(false)}
        onSave={onSaveProduct}
      />
    </div>
  );
}

export function InventoryCategoriesView({
  categories,
  products,
  canEdit,
  onSaveCategory,
}: {
  categories: InvCategory[];
  products: InvProduct[];
  canEdit: boolean;
  onSaveCategory: (c: InvCategory) => void;
}) {
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FBF3E0] text-[#C99A45]">
            <FolderTree className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#493722]">Product Categories ({categories.length})</h2>
            <p className="text-[11px] text-[#887A68]">Organize SKUs with GST defaults, HSN prefixes, and storage requirements.</p>
          </div>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105"
          >
            <Plus className="h-3.5 w-3.5" /> Add Category
          </button>
        )}
      </div>

      <AddCategoryModal
        open={showAddModal}
        existingCategories={categories}
        onClose={() => setShowAddModal(false)}
        onSave={onSaveCategory}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => {
          const count = products.filter((p) => p.category === c.name).length;
          return (
            <div key={c.id} className="rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-bold text-[#493722]">
                  <FolderTree className="h-4 w-4 text-[#C99A45]" />
                  {c.name}
                  {c.code && <span className="font-mono text-[10px] font-semibold text-[#8A611E] bg-[#FBF3E0] px-1.5 py-0.5 rounded">{c.code}</span>}
                </span>
                <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-semibold">
                  {count} SKUs
                </span>
              </div>
              {c.parentCategory && (
                <p className="text-[10px] text-[#887A68]">Subcategory of {c.parentCategory}</p>
              )}
              <p className="text-[#6B5B4B]">{c.description}</p>
              {(c.storageRequirement || c.taxRatePct !== undefined || c.hsnPrefix) && (
                <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-semibold text-[#6B5439]">
                  {c.storageRequirement && <span className="rounded-full border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-0.5">{c.storageRequirement}</span>}
                  {c.taxRatePct !== undefined && <span className="rounded-full border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-0.5">GST {c.taxRatePct}%</span>}
                  {c.hsnPrefix && <span className="rounded-full border border-[#EDE3D4] bg-[#FBF6ED] px-2 py-0.5 font-mono">HSN {c.hsnPrefix}</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
