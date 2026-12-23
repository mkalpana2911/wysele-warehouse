import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { UNIT_OF_MEASUREMENT_OPTIONS } from '../../data/mockProductsData';
import type {
  Product,
  ProductCategory,
  ProductStatus,
} from '../../types/products';
import { generateDeterministicSku } from '../../utils/skuGenerator';

interface ProductFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialProduct?: Product | null;
  initialSku?: string;
  categories: ProductCategory[];
  existingProducts: Product[];
  onClose: () => void;
  onSave: (productData: Omit<Product, 'id' | 'createdDate'>, id?: string) => void;
}

interface FormState {
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  brand: string;
  imageUrl: string;
  modelNumber: string;
  manufacturer: string;
  unitOfMeasurement: string;
  weight: string;
  dimensions: string;
  barcode: string;
  reorderLevel: string;
  minStockLevel: string;
  maxStockLevel: string;
  trackInventory: boolean;
  status: ProductStatus;
}

function buildInitialState(
  product?: Product | null,
  initialSku?: string,
  categories?: ProductCategory[]
): FormState {
  if (product) {
    return {
      name: product.name,
      sku: product.sku,
      description: product.description,
      categoryId: product.categoryId,
      brand: product.brand,
      imageUrl: product.imageUrl,
      modelNumber: product.modelNumber,
      manufacturer: product.manufacturer,
      unitOfMeasurement: product.unitOfMeasurement,
      weight: product.weight,
      dimensions: product.dimensions,
      barcode: product.barcode,
      reorderLevel: String(product.reorderLevel),
      minStockLevel: String(product.minStockLevel),
      maxStockLevel: String(product.maxStockLevel),
      trackInventory: product.trackInventory,
      status: product.status,
    };
  }

  const defaultCat =
    categories?.find((c) => c.status === 'Active')?.id ?? '';

  return {
    name: '',
    sku: initialSku ?? '',
    description: '',
    categoryId: defaultCat,
    brand: '',
    imageUrl: '',
    modelNumber: '',
    manufacturer: '',
    unitOfMeasurement: 'Piece',
    weight: '',
    dimensions: '',
    barcode: '',
    reorderLevel: '20',
    minStockLevel: '10',
    maxStockLevel: '200',
    trackInventory: true,
    status: 'Active',
  };
}

export function ProductFormModal({
  open,
  mode,
  initialProduct,
  initialSku,
  categories,
  existingProducts,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(initialProduct, initialSku, categories)
  );
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {}
  );

  if (!open) return null;

  const updateField = <K extends keyof FormState>(
    field: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleGenerateSku = () => {
    const selectedCategory = categories.find((c) => c.id === form.categoryId);
    const sku = generateDeterministicSku(
      selectedCategory,
      form.name,
      existingProducts
    );
    updateField('sku', sku);
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Product name is required.';
    }

    const normalizedSku = form.sku.trim().toUpperCase();
    if (!normalizedSku) {
      nextErrors.sku = 'SKU is required.';
    } else {
      const duplicate = existingProducts.some(
        (p) =>
          p.sku.trim().toUpperCase() === normalizedSku &&
          p.id !== initialProduct?.id
      );
      if (duplicate) {
        nextErrors.sku = 'This SKU already exists. SKU must be unique.';
      }
    }

    if (!form.categoryId) {
      nextErrors.categoryId = 'Category is required.';
    }

    if (!form.unitOfMeasurement.trim()) {
      nextErrors.unitOfMeasurement = 'Unit of measurement is required.';
    }

    const reorder = Number(form.reorderLevel);
    if (Number.isNaN(reorder) || reorder < 0) {
      nextErrors.reorderLevel = 'Reorder level cannot be negative.';
    }

    const minStock = Number(form.minStockLevel);
    if (Number.isNaN(minStock) || minStock < 0) {
      nextErrors.minStockLevel = 'Minimum stock level cannot be negative.';
    }

    const maxStock = Number(form.maxStockLevel);
    if (Number.isNaN(maxStock) || maxStock < 0) {
      nextErrors.maxStockLevel = 'Maximum stock level cannot be negative.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave(
      {
        name: form.name.trim(),
        sku: form.sku.trim().toUpperCase(),
        description: form.description.trim(),
        categoryId: form.categoryId,
        brand: form.brand.trim() || 'Generic',
        imageUrl: form.imageUrl.trim(),
        modelNumber: form.modelNumber.trim() || 'N/A',
        manufacturer: form.manufacturer.trim() || form.brand.trim() || 'N/A',
        unitOfMeasurement: form.unitOfMeasurement.trim(),
        weight: form.weight.trim() || 'N/A',
        dimensions: form.dimensions.trim() || 'N/A',
        barcode: form.barcode.trim() || 'N/A',
        reorderLevel: Number(form.reorderLevel),
        minStockLevel: Number(form.minStockLevel),
        maxStockLevel: Number(form.maxStockLevel),
        trackInventory: form.trackInventory,
        status: form.status,
      },
      initialProduct?.id
    );
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3
              id="product-form-title"
              className="text-base font-semibold text-slate-900"
            >
              {mode === 'create' ? 'Add New Product' : 'Edit Product'}
            </h3>
            <p className="text-xs text-slate-500">
              {mode === 'create'
                ? 'Create a new catalogue item with SKU and inventory thresholds.'
                : `Updating ${initialProduct?.name}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="wf-scroll flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Basic Information */}
          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5 w-full">
              Basic Information
            </legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Product Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. Dell Latitude 5540 Laptop"
                  className={inputClass}
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] text-rose-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  SKU <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => updateField('sku', e.target.value)}
                    placeholder="ELEC-LAP-0011"
                    className={`${inputClass} font-mono uppercase`}
                  />
                  <button
                    type="button"
                    onClick={handleGenerateSku}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-2 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Generate</span>
                  </button>
                </div>
                {errors.sku && (
                  <p className="mt-1 text-[11px] text-rose-600">{errors.sku}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.categoryId}
                  onChange={(e) => updateField('categoryId', e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select category...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.code})
                      {cat.status === 'Inactive' ? ' — Inactive' : ''}
                    </option>
                  ))}
                </select>
                {errors.categoryId && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.categoryId}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Brand
                </label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => updateField('brand', e.target.value)}
                  placeholder="e.g. Dell, Logitech, Samsung"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Product Image URL (optional)
                </label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => updateField('imageUrl', e.target.value)}
                  placeholder="https://example.com/product-image.png"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Product Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Short enterprise specification summary..."
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          {/* Product Specifications */}
          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5 w-full">
              Product Specifications
            </legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Model Number
                </label>
                <input
                  type="text"
                  value={form.modelNumber}
                  onChange={(e) => updateField('modelNumber', e.target.value)}
                  placeholder="e.g. LAT-5540"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Manufacturer
                </label>
                <input
                  type="text"
                  value={form.manufacturer}
                  onChange={(e) => updateField('manufacturer', e.target.value)}
                  placeholder="e.g. Dell Technologies"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Unit of Measurement <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.unitOfMeasurement}
                  onChange={(e) =>
                    updateField('unitOfMeasurement', e.target.value)
                  }
                  className={inputClass}
                >
                  {UNIT_OF_MEASUREMENT_OPTIONS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
                {errors.unitOfMeasurement && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.unitOfMeasurement}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Weight
                </label>
                <input
                  type="text"
                  value={form.weight}
                  onChange={(e) => updateField('weight', e.target.value)}
                  placeholder="e.g. 1.61 kg"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Dimensions
                </label>
                <input
                  type="text"
                  value={form.dimensions}
                  onChange={(e) => updateField('dimensions', e.target.value)}
                  placeholder="e.g. 357 x 233 x 20 mm"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Barcode (EAN / UPC)
                </label>
                <input
                  type="text"
                  value={form.barcode}
                  onChange={(e) => updateField('barcode', e.target.value)}
                  placeholder="e.g. 8901425001014"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>
          </fieldset>

          {/* Inventory Configuration */}
          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5 w-full">
              Inventory Configuration
            </legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Reorder Level
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.reorderLevel}
                  onChange={(e) => updateField('reorderLevel', e.target.value)}
                  className={inputClass}
                />
                {errors.reorderLevel && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.reorderLevel}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Minimum Stock Level
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.minStockLevel}
                  onChange={(e) => updateField('minStockLevel', e.target.value)}
                  className={inputClass}
                />
                {errors.minStockLevel && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.minStockLevel}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Maximum Stock Level
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.maxStockLevel}
                  onChange={(e) => updateField('maxStockLevel', e.target.value)}
                  className={inputClass}
                />
                {errors.maxStockLevel && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.maxStockLevel}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <div>
                <p className="text-xs font-medium text-slate-900">
                  Track Inventory
                </p>
                <p className="text-[11px] text-slate-500">
                  Monitor stock levels and reservations across warehouse nodes
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.trackInventory}
                onClick={() =>
                  updateField('trackInventory', !form.trackInventory)
                }
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  form.trackInventory ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    form.trackInventory ? 'translate-x-4.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </fieldset>

          {/* Product Status */}
          <fieldset className="space-y-2.5">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5 w-full">
              Product Status
            </legend>
            <div className="flex gap-3">
              {(['Active', 'Inactive'] as ProductStatus[]).map((statusOption) => (
                <label
                  key={statusOption}
                  className={`flex flex-1 items-center gap-2.5 rounded-lg border p-3 text-xs font-medium cursor-pointer transition-colors ${
                    form.status === statusOption
                      ? 'border-indigo-500 bg-indigo-50/50 text-indigo-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="product-status"
                    value={statusOption}
                    checked={form.status === statusOption}
                    onChange={() => updateField('status', statusOption)}
                    className="accent-indigo-600"
                  />
                  <span>{statusOption}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              {mode === 'create' ? 'Create Product' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
