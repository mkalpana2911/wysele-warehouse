import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Eye,
  Package,
  PackageOpen,
  Power,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Product,
  ProductCategory,
  ProductStatus,
  SortDirection,
  SortField,
} from '../../types/products';

interface ProductCatalogueTableProps {
  products: Product[];
  categories: ProductCategory[];
  stockByProductId: Record<string, number>;
  globalSearch: string;
  initialCategoryFilter?: string;
  isReadOnly?: boolean;
  onViewProduct: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onToggleStatus: (product: Product) => void;
  onDeleteProduct: (product: Product) => void;
  onCopySku: (sku: string) => void;
}

const PAGE_SIZE = 6;

export function ProductCatalogueTable({
  products,
  categories,
  stockByProductId,
  globalSearch,
  initialCategoryFilter = 'All',
  isReadOnly = false,
  onViewProduct,
  onEditProduct,
  onToggleStatus,
  onDeleteProduct,
  onCopySku,
}: ProductCatalogueTableProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>(
    initialCategoryFilter
  );
  const [brandFilter, setBrandFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ProductStatus>('All');
  const [sortField, setSortField] = useState<SortField>('createdDate');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const categoryNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const cat of categories) {
      map[cat.id] = cat.name;
    }
    return map;
  }, [categories]);

  const brands = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.brand))).sort();
    return ['All', ...unique];
  }, [products]);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = products.filter((product) => {
      if (categoryFilter !== 'All' && product.categoryId !== categoryFilter) {
        return false;
      }
      if (brandFilter !== 'All' && product.brand !== brandFilter) {
        return false;
      }
      if (statusFilter !== 'All' && product.status !== statusFilter) {
        return false;
      }
      if (!effectiveQuery) return true;
      return (
        product.name.toLowerCase().includes(effectiveQuery) ||
        product.sku.toLowerCase().includes(effectiveQuery) ||
        product.brand.toLowerCase().includes(effectiveQuery)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortField === 'sku') {
        cmp = a.sku.localeCompare(b.sku);
      } else if (sortField === 'totalStock') {
        const stockA = stockByProductId[a.id] ?? 0;
        const stockB = stockByProductId[b.id] ?? 0;
        cmp = stockA - stockB;
      } else {
        cmp = a.createdDate.localeCompare(b.createdDate);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    products,
    categoryFilter,
    brandFilter,
    statusFilter,
    effectiveQuery,
    sortField,
    sortDir,
    stockByProductId,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setBrandFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Filter Controls */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by product name or SKU..."
            aria-label="Search products by name or SKU"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCurrentPage(1);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear product search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={brandFilter}
            onChange={(e) => {
              setBrandFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by brand"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand === 'All' ? 'All Brands' : brand}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'All' | ProductStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter by product status"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('name')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Product Name</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('sku')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>SKU</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">UoM</th>
              <th className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('totalStock')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Total Stock</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('createdDate')}
                  className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                >
                  <span>Created Date</span>
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedProducts.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-5 py-12 text-center">
                  <div className="mx-auto flex max-w-xs flex-col items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <PackageOpen className="h-5 w-5" />
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-900">
                      No products match your filters
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Adjust your search query, category, brand, or status filter.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedProducts.map((product) => {
                const totalStock = stockByProductId[product.id] ?? 0;
                const isLowStock =
                  product.trackInventory && totalStock <= product.reorderLevel;

                return (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-9 w-9 rounded-lg border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                          <Package className="h-4 w-4" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onViewProduct(product)}
                        className="text-left font-semibold text-slate-900 hover:text-indigo-600 cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <p className="text-[11px] text-slate-400">
                        {product.modelNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                        <span>{product.sku}</span>
                        <button
                          type="button"
                          onClick={() => onCopySku(product.sku)}
                          className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                          title="Copy SKU"
                          aria-label={`Copy SKU ${product.sku}`}
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {categoryNameById[product.categoryId] ?? 'Uncategorized'}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {product.brand}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {product.unitOfMeasurement}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                      <span
                        className={`font-semibold ${
                          isLowStock ? 'text-amber-600' : 'text-slate-900'
                        }`}
                      >
                        {totalStock.toLocaleString()}
                      </span>
                      {isLowStock && (
                        <span className="ml-1.5 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                          Low
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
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
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                      {product.createdDate}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onViewProduct(product)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                          title="View details"
                          aria-label={`View ${product.name}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {!isReadOnly && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditProduct(product)}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                              title="Edit product"
                              aria-label={`Edit ${product.name}`}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleStatus(product)}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600 cursor-pointer"
                              title={
                                product.status === 'Active'
                                  ? 'Deactivate product'
                                  : 'Reactivate product'
                              }
                              aria-label={
                                product.status === 'Active'
                                  ? `Deactivate ${product.name}`
                                  : `Reactivate ${product.name}`
                              }
                            >
                              <Power className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteProduct(product)}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              title="Delete product"
                              aria-label={`Delete ${product.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500 tabular-nums">
          Showing{' '}
          <span className="font-medium text-slate-900">
            {filteredAndSorted.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
          </span>{' '}
          to{' '}
          <span className="font-medium text-slate-900">
            {Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)}
          </span>{' '}
          of{' '}
          <span className="font-medium text-slate-900">
            {filteredAndSorted.length}
          </span>{' '}
          products
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setCurrentPage(page)}
              className={`h-7 w-7 rounded-md text-xs font-medium tabular-nums cursor-pointer ${
                safePage === page
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
