import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Barcode,
  CheckCircle2,
  FolderKanban,
  Package,
  PauseCircle,
  Plus,
} from 'lucide-react';
import { RECENT_ORDERS } from '../../data/mockDashboardData';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCT_INVENTORY,
  INITIAL_PRODUCTS,
  PRODUCT_MOVEMENTS,
} from '../../data/mockProductsData';
import type {
  Product,
  ProductCategory,
  ProductsTab,
} from '../../types/products';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { CategoryManager } from './CategoryManager';
import { ProductCatalogueTable } from './ProductCatalogueTable';
import { ProductDetailsView } from './ProductDetailsView';
import { ProductFormModal } from './ProductFormModal';
import { SkuManagementView } from './SkuManagementView';

interface ProductsModuleProps {
  globalSearch: string;
  isReadOnly?: boolean;
  onNotify: (message: string) => void;
}

const BASE_TOTAL_OFFSET = 1248 - INITIAL_PRODUCTS.length;
const BASE_ACTIVE_OFFSET =
  1180 - INITIAL_PRODUCTS.filter((p) => p.status === 'Active').length;
const BASE_INACTIVE_OFFSET =
  48 - INITIAL_PRODUCTS.filter((p) => p.status === 'Inactive').length;

export function ProductsModule({
  globalSearch,
  isReadOnly = false,
  onNotify,
}: ProductsModuleProps) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] =
    useState<ProductCategory[]>(INITIAL_CATEGORIES);
  const [warehouseInventory] = useState(INITIAL_PRODUCT_INVENTORY);

  const [activeTab, setActiveTab] = useState<ProductsTab>('catalogue');
  const [categoryJumpFilter, setCategoryJumpFilter] = useState<string>('All');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null
  );

  // Add / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prefilledSku, setPrefilledSku] = useState<string | undefined>(
    undefined
  );

  // Confirmation dialog state
  const [confirmTarget, setConfirmTarget] = useState<{
    type: 'delete' | 'toggle-status';
    product: Product;
  } | null>(null);

  // Compute stock per product from separate warehouse inventory records
  const stockByProductId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const inv of warehouseInventory) {
      map[inv.productId] = (map[inv.productId] ?? 0) + inv.onHand;
    }
    return map;
  }, [warehouseInventory]);

  // Summary card metrics
  const summaryStats = useMemo(() => {
    const totalCount = BASE_TOTAL_OFFSET + products.length;
    const activeCount =
      BASE_ACTIVE_OFFSET +
      products.filter((p) => p.status === 'Active').length;
    const inactiveCount =
      BASE_INACTIVE_OFFSET +
      products.filter((p) => p.status === 'Inactive').length;

    const initialLowCount = INITIAL_PRODUCTS.filter((p) => {
      const s = INITIAL_PRODUCT_INVENTORY.filter(
        (i) => i.productId === p.id
      ).reduce((sum, i) => sum + i.onHand, 0);
      return p.trackInventory && p.status === 'Active' && s <= p.reorderLevel;
    }).length;

    const currentLowCount = products.filter((p) => {
      const s = stockByProductId[p.id] ?? 0;
      return p.trackInventory && p.status === 'Active' && s <= p.reorderLevel;
    }).length;

    const lowStockCount = Math.max(0, 18 - initialLowCount + currentLowCount);

    return {
      total: totalCount,
      active: activeCount,
      inactive: inactiveCount,
      lowStock: lowStockCount,
    };
  }, [products, stockByProductId]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId]
  );

  const handleOpenCreate = (sku?: string) => {
    setFormMode('create');
    setEditingProduct(null);
    setPrefilledSku(sku);
    setFormOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setFormMode('edit');
    setEditingProduct(product);
    setPrefilledSku(undefined);
    setFormOpen(true);
  };

  const handleSaveProduct = (
    data: Omit<Product, 'id' | 'createdDate'>,
    id?: string
  ) => {
    if (id) {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...data } : p))
      );
      onNotify(`Product "${data.name}" updated successfully.`);
    } else {
      const newProduct: Product = {
        ...data,
        id: `prod-${Date.now()}`,
        createdDate: new Date().toISOString().slice(0, 10),
      };
      setProducts((prev) => [newProduct, ...prev]);
      onNotify(`Product "${data.name}" added to catalogue.`);
    }
    setFormOpen(false);
  };

  const handleCopySku = (sku: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(sku).catch(() => {});
    }
    onNotify(`Copied SKU ${sku} to clipboard.`);
  };

  // Safe delete check against warehouse inventory and orders
  const deleteBlockedReason = useMemo(() => {
    if (!confirmTarget || confirmTarget.type !== 'delete') return null;
    const target = confirmTarget.product;
    const hasStock = (stockByProductId[target.id] ?? 0) > 0;
    const hasOrder = RECENT_ORDERS.some(
      (order) => order.primarySku.toUpperCase() === target.sku.toUpperCase()
    );

    if (hasStock && hasOrder) {
      return `Cannot delete "${target.name}" because it has ${stockByProductId[
        target.id
      ].toLocaleString()} units in warehouse inventory and associated order records. Deactivate it instead to preserve audit integrity.`;
    }
    if (hasStock) {
      return `Cannot delete "${target.name}" because it currently holds ${stockByProductId[
        target.id
      ].toLocaleString()} units across warehouse locations. Deactivate it instead.`;
    }
    if (hasOrder) {
      return `Cannot delete "${target.name}" because it is referenced by existing order records. Deactivate it instead.`;
    }
    return null;
  }, [confirmTarget, stockByProductId]);

  const handleConfirmDialogAction = () => {
    if (!confirmTarget) return;
    const { type, product } = confirmTarget;

    if (type === 'toggle-status') {
      const nextStatus = product.status === 'Active' ? 'Inactive' : 'Active';
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, status: nextStatus } : p
        )
      );
      onNotify(
        `Product "${product.name}" ${
          nextStatus === 'Active' ? 'reactivated' : 'deactivated'
        }.`
      );
    } else if (type === 'delete' && !deleteBlockedReason) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      if (selectedProductId === product.id) {
        setSelectedProductId(null);
      }
      onNotify(`Product "${product.name}" deleted from catalogue.`);
    }

    setConfirmTarget(null);
  };

  const handleDeactivateInstead = () => {
    if (!confirmTarget) return;
    const { product } = confirmTarget;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, status: 'Inactive' } : p
      )
    );
    onNotify(`Product "${product.name}" deactivated safely.`);
    setConfirmTarget(null);
  };

  // Category actions
  const handleAddCategory = (
    data: Omit<ProductCategory, 'id' | 'createdDate'>
  ) => {
    const newCat: ProductCategory = {
      ...data,
      id: `cat-${Date.now()}`,
      createdDate: new Date().toISOString().slice(0, 10),
    };
    setCategories((prev) => [...prev, newCat]);
    onNotify(`Category "${data.name}" created.`);
  };

  const handleEditCategory = (
    id: string,
    data: Omit<ProductCategory, 'id' | 'createdDate'>
  ) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...data } : c))
    );
    onNotify(`Category "${data.name}" updated.`);
  };

  const handleToggleCategoryStatus = (cat: ProductCategory) => {
    const next = cat.status === 'Active' ? 'Inactive' : 'Active';
    setCategories((prev) =>
      prev.map((c) => (c.id === cat.id ? { ...c, status: next } : c))
    );
    onNotify(`Category "${cat.name}" marked as ${next}.`);
  };

  const handleViewCategoryProducts = (categoryId: string) => {
    setCategoryJumpFilter(categoryId);
    setActiveTab('catalogue');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Products &amp; SKUs
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage your product catalogue, SKU identifiers and product
            information across the inventory network.
          </p>
        </div>

        {!isReadOnly && (
          <button
            type="button"
            onClick={() => handleOpenCreate()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 self-start sm:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        )}
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Products
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Package className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summaryStats.total.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">Registered catalogue SKUs</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Active Products
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summaryStats.active.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-emerald-600 font-medium">
            Available for allocation
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Inactive Products
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <PauseCircle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summaryStats.inactive.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">Archived or paused SKUs</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Low Stock Products
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-amber-600 tabular-nums">
            {summaryStats.lowStock.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-amber-600 font-medium">
            At or below reorder level
          </p>
        </div>
      </div>

      {/* Main Content: Details View OR Tabbed Views */}
      {selectedProduct ? (
        <ProductDetailsView
          product={selectedProduct}
          category={categories.find((c) => c.id === selectedProduct.categoryId)}
          warehouseInventory={warehouseInventory}
          movements={PRODUCT_MOVEMENTS}
          onBack={() => setSelectedProductId(null)}
          onEdit={handleOpenEdit}
          onToggleStatus={(prod) =>
            setConfirmTarget({ type: 'toggle-status', product: prod })
          }
          onDelete={(prod) =>
            setConfirmTarget({ type: 'delete', product: prod })
          }
          onCopySku={handleCopySku}
        />
      ) : (
        <>
          {/* Section Navigation Tabs */}
          <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setCategoryJumpFilter('All');
                setActiveTab('catalogue');
              }}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'catalogue'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>Product Catalogue</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('sku')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'sku'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Barcode className="h-3.5 w-3.5" />
              <span>SKU Management</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'categories'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>Categories</span>
            </button>
          </div>

          {activeTab === 'catalogue' && (
            <ProductCatalogueTable
              key={categoryJumpFilter}
              products={products}
              categories={categories}
              stockByProductId={stockByProductId}
              globalSearch={globalSearch}
              initialCategoryFilter={categoryJumpFilter}
              isReadOnly={isReadOnly}
              onViewProduct={(prod) => setSelectedProductId(prod.id)}
              onEditProduct={handleOpenEdit}
              onToggleStatus={(prod) =>
                setConfirmTarget({ type: 'toggle-status', product: prod })
              }
              onDeleteProduct={(prod) =>
                setConfirmTarget({ type: 'delete', product: prod })
              }
              onCopySku={handleCopySku}
            />
          )}

          {activeTab === 'sku' && (
            <SkuManagementView
              products={products}
              categories={categories}
              warehouseInventory={warehouseInventory}
              onViewProduct={(prod) => setSelectedProductId(prod.id)}
              onCopySku={handleCopySku}
              onCreateProductWithSku={(sku) => handleOpenCreate(sku)}
            />
          )}

          {activeTab === 'categories' && (
            <CategoryManager
              categories={categories}
              products={products}
              onAddCategory={handleAddCategory}
              onEditCategory={handleEditCategory}
              onToggleCategoryStatus={handleToggleCategoryStatus}
              onViewCategoryProducts={handleViewCategoryProducts}
            />
          )}
        </>
      )}

      {/* Add / Edit Product Modal */}
      {formOpen && (
        <ProductFormModal
          open={formOpen}
          mode={formMode}
          initialProduct={editingProduct}
          initialSku={prefilledSku}
          categories={categories}
          existingProducts={products}
          onClose={() => setFormOpen(false)}
          onSave={handleSaveProduct}
        />
      )}

      {/* Reusable Confirm Dialog for Delete / Deactivate */}
      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.type === 'delete'
            ? `Delete ${confirmTarget.product.name}?`
            : confirmTarget?.product.status === 'Active'
              ? `Deactivate ${confirmTarget.product.name}?`
              : `Reactivate ${confirmTarget?.product.name}?`
        }
        description={
          confirmTarget?.type === 'delete'
            ? 'Deleting a product permanently removes it from the catalogue.'
            : confirmTarget?.product.status === 'Active'
              ? 'Deactivated products remain in historical records but cannot be allocated to new orders.'
              : 'Reactivating this product will make it available in active catalogue workflows.'
        }
        confirmLabel={
          confirmTarget?.type === 'delete'
            ? 'Delete Product'
            : confirmTarget?.product.status === 'Active'
              ? 'Deactivate Product'
              : 'Reactivate Product'
        }
        variant={confirmTarget?.type === 'delete' ? 'danger' : 'warning'}
        blockedReason={deleteBlockedReason}
        alternativeLabel={
          confirmTarget?.product.status === 'Active'
            ? 'Deactivate Product Instead'
            : undefined
        }
        onAlternativeAction={
          confirmTarget?.product.status === 'Active'
            ? handleDeactivateInstead
            : undefined
        }
        onConfirm={handleConfirmDialogAction}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
