import { useMemo, useState } from 'react';
import { LayoutGrid, List, Package, Search, X } from 'lucide-react';
import {
  getCustomerAvailability,
  getCustomerAvailableQuantity,
} from '../../data/mockCustomerData';
import { PRODUCT_UNIT_PRICES } from '../../data/mockOrdersData';
import { INITIAL_CATEGORIES } from '../../data/mockProductsData';
import type { CustomerAvailabilityLabel } from '../../types/customer';
import type { Product, ProductWarehouseInventory } from '../../types/products';
import type { WarehouseRecord } from '../../types/warehouses';
import {
  CustomerCatalogueGrid,
  CustomerCatalogueTable,
} from './CustomerCatalogueViews';

interface CustomerCatalogueProps {
  products: Product[];
  inventory: ProductWarehouseInventory[];
  warehouses: WarehouseRecord[];
  globalSearch: string;
  wishlistIds?: string[];
  onToggleWishlist?: (productId: string) => void;
  onViewDetails: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

const PAGE_SIZE = 6;

export function CustomerCatalogue({
  products,
  inventory,
  warehouses,
  globalSearch,
  wishlistIds = [],
  onToggleWishlist,
  onViewDetails,
  onAddToCart,
}: CustomerCatalogueProps) {
  const [search, setSearch] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'All' | CustomerAvailabilityLabel
  >('All');
  const [sortBy, setSortBy] = useState<'name-asc' | 'price-asc' | 'price-desc'>(
    'name-asc'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of INITIAL_CATEGORIES) map[c.id] = c.name;
    return map;
  }, []);

  const totalActiveCount = useMemo(
    () => products.filter((p) => p.status === 'Active').length,
    [products]
  );

  const activeProducts = useMemo(() => {
    const effectiveSearch = (search || globalSearch).trim().toLowerCase();

    return products
      .filter((p) => p.status === 'Active')
      .map((p) => {
        const availableQty = getCustomerAvailableQuantity(
          p.id,
          inventory,
          warehouses
        );
        return {
          product: p,
          availableQty,
          availability: getCustomerAvailability(availableQty),
          price: PRODUCT_UNIT_PRICES[p.id],
          categoryName: categoryMap[p.categoryId] ?? 'General',
        };
      })
      .filter((item) => {
        if (
          categoryFilter !== 'All' &&
          item.product.categoryId !== categoryFilter
        ) {
          return false;
        }
        if (
          availabilityFilter !== 'All' &&
          item.availability !== availabilityFilter
        ) {
          return false;
        }
        if (!effectiveSearch) return true;
        return (
          item.product.name.toLowerCase().includes(effectiveSearch) ||
          item.product.sku.toLowerCase().includes(effectiveSearch) ||
          item.categoryName.toLowerCase().includes(effectiveSearch)
        );
      })
      .sort((a, b) => {
        const priceA = a.price ?? 0;
        const priceB = b.price ?? 0;
        if (sortBy === 'price-asc') return priceA - priceB;
        if (sortBy === 'price-desc') return priceB - priceA;
        return a.product.name.localeCompare(b.product.name);
      });
  }, [
    products,
    inventory,
    warehouses,
    search,
    globalSearch,
    categoryFilter,
    availabilityFilter,
    sortBy,
    categoryMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(activeProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = activeProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setAvailabilityFilter('All');
    setSortBy('name-asc');
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== 'All' ||
    availabilityFilter !== 'All' ||
    sortBy !== 'name-asc';

  const handleAdd = (product: Product) => {
    onAddToCart(product);
    setJustAddedId(product.id);
    window.setTimeout(() => setJustAddedId(null), 1100);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#2B1E12]">
            Product Catalogue
          </h2>
          <p className="text-xs text-[#6B5D4D]">
            Browse active StockFlow products and check real-time availability.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-[#EDE3D4] bg-white px-3 py-1 text-xs font-semibold text-[#493722] shadow-2xs">
          {activeProducts.length} of {totalActiveCount} products
        </span>
      </div>

      <section className="space-y-3 rounded-xl border border-[#EDE3D4] bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by product name or SKU..."
              className="h-9 w-full rounded-lg border border-[#EDE3D4] pl-9 pr-3 text-xs text-[#493722] focus:border-[#C99A45] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3 text-xs text-[#493722]"
          >
            <option value="All">All Categories</option>
            {INITIAL_CATEGORIES.filter((c) => c.status === 'Active').map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => {
              setAvailabilityFilter(
                e.target.value as 'All' | CustomerAvailabilityLabel
              );
              setPage(1);
            }}
            aria-label="Filter by availability"
            className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3 text-xs text-[#493722]"
          >
            <option value="All">All Availability</option>
            <option value="In Stock">In Stock</option>
            <option value="Limited Availability">Limited Availability</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as 'name-asc' | 'price-asc' | 'price-desc'
              )
            }
            aria-label="Sort products"
            className="h-9 rounded-lg border border-[#EDE3D4] bg-white px-3 text-xs text-[#493722]"
          >
            <option value="name-asc">Sort: Name (A–Z)</option>
            <option value="price-asc">Sort: Price (Low–High)</option>
            <option value="price-desc">Sort: Price (High–Low)</option>
          </select>

          <div className="inline-flex rounded-lg border border-[#EDE3D4] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`cursor-pointer rounded-md p-1.5 ${
                viewMode === 'grid'
                  ? 'bg-[#C99A45] text-white'
                  : 'text-slate-500 hover:text-[#2B1E12]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`cursor-pointer rounded-md p-1.5 ${
                viewMode === 'list'
                  ? 'bg-[#C99A45] text-white'
                  : 'text-slate-500 hover:text-[#2B1E12]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#EDE3D4] px-3 py-2 text-xs font-medium text-[#6B5D4D] hover:bg-slate-50 hover:text-[#2B1E12]"
            >
              <X className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-[#EDE3D4] pt-2.5">
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setPage(1);
            }}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
              categoryFilter === 'All'
                ? 'bg-[#2B1E12] text-white'
                : 'bg-[#FAF5EC] text-[#6B5D4D] hover:text-[#2B1E12]'
            }`}
          >
            All
          </button>
          {INITIAL_CATEGORIES.filter((c) => c.status === 'Active').map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategoryFilter(c.id);
                setPage(1);
              }}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                categoryFilter === c.id
                  ? 'bg-[#C99A45] text-white'
                  : 'bg-[#FAF5EC] text-[#6B5D4D] hover:text-[#2B1E12]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </section>

      {paginated.length === 0 ? (
        <div className="rounded-xl border border-[#EDE3D4] bg-white p-12 text-center shadow-2xs">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-[#2B1E12]">
            No matching products found
          </p>
          <p className="mt-1 text-xs text-[#6B5D4D]">
            Try clearing your search or category filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 cursor-pointer rounded-lg bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B48534]"
          >
            Clear Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <CustomerCatalogueGrid
          items={paginated}
          wishlistIds={wishlistIds}
          justAddedId={justAddedId}
          onToggleWishlist={onToggleWishlist}
          onViewDetails={onViewDetails}
          onAddToCart={handleAdd}
        />
      ) : (
        <CustomerCatalogueTable
          items={paginated}
          onViewDetails={onViewDetails}
          onAddToCart={onAddToCart}
        />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#6B5D4D]">
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, activeProducts.length)} of{' '}
            {activeProducts.length} products
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-lg border border-[#EDE3D4] bg-white px-3 py-1.5 font-medium text-[#493722] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="cursor-pointer rounded-lg border border-[#EDE3D4] bg-white px-3 py-1.5 font-medium text-[#493722] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
