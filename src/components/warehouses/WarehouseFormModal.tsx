import { useState } from 'react';
import { X } from 'lucide-react';
import type {
  WarehouseRecord,
  WarehouseStatus,
  WarehouseType,
} from '../../types/warehouses';

interface WarehouseFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialWarehouse?: WarehouseRecord | null;
  existingWarehouses: WarehouseRecord[];
  onClose: () => void;
  onSave: (
    data: Omit<
      WarehouseRecord,
      | 'id'
      | 'totalUnits'
      | 'availableUnits'
      | 'reservedUnits'
      | 'activeOrders'
      | 'pendingShipments'
      | 'lastSync'
    >,
    id?: string
  ) => void;
}

interface FormState {
  name: string;
  code: string;
  type: WarehouseType;
  description: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  manager: string;
  contactNumber: string;
  email: string;
  capacityUnits: string;
  operatingHours: string;
  status: WarehouseStatus;
}

function buildInitialState(wh?: WarehouseRecord | null): FormState {
  if (wh) {
    return {
      name: wh.name,
      code: wh.code,
      type: wh.type,
      description: wh.description,
      addressLine1: wh.addressLine1,
      addressLine2: wh.addressLine2,
      city: wh.city,
      state: wh.state,
      country: wh.country,
      postalCode: wh.postalCode,
      manager: wh.manager,
      contactNumber: wh.contactNumber,
      email: wh.email,
      capacityUnits: String(wh.capacityUnits),
      operatingHours: wh.operatingHours,
      status: wh.status,
    };
  }
  return {
    name: '',
    code: '',
    type: 'Fulfilment Center',
    description: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    manager: '',
    contactNumber: '',
    email: '',
    capacityUnits: '5000',
    operatingHours: '08:00 – 20:00 IST',
    status: 'Operational',
  };
}

export function WarehouseFormModal({
  open,
  mode,
  initialWarehouse,
  existingWarehouses,
  onClose,
  onSave,
}: WarehouseFormModalProps) {
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(initialWarehouse)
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

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Warehouse name is required.';
    }

    const normalizedCode = form.code.trim().toUpperCase();
    if (!normalizedCode) {
      nextErrors.code = 'Warehouse code is required.';
    } else {
      const duplicate = existingWarehouses.some(
        (w) =>
          w.code.trim().toUpperCase() === normalizedCode &&
          w.id !== initialWarehouse?.id
      );
      if (duplicate) {
        nextErrors.code = 'Warehouse code must be unique.';
      }
    }

    if (!form.addressLine1.trim()) {
      nextErrors.addressLine1 = 'Address Line 1 is required.';
    }
    if (!form.city.trim()) {
      nextErrors.city = 'City is required.';
    }

    if (!form.manager.trim()) {
      nextErrors.manager = 'Warehouse manager name is required.';
    }

    const phoneDigits = form.contactNumber.replace(/\D/g, '');
    if (!form.contactNumber.trim() || phoneDigits.length < 10) {
      nextErrors.contactNumber =
        'Enter a valid contact number (at least 10 digits).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim() || !emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    const capacity = Number(form.capacityUnits);
    if (Number.isNaN(capacity) || capacity <= 0) {
      nextErrors.capacityUnits = 'Storage capacity must be a positive number.';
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
        code: form.code.trim().toUpperCase(),
        type: form.type,
        description: form.description.trim(),
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2.trim(),
        city: form.city.trim(),
        state: form.state.trim() || 'N/A',
        country: form.country.trim() || 'India',
        postalCode: form.postalCode.trim() || 'N/A',
        manager: form.manager.trim(),
        contactPerson: form.manager.trim(),
        contactNumber: form.contactNumber.trim(),
        email: form.email.trim(),
        capacityUnits: Number(form.capacityUnits),
        capacityUnit: 'Units',
        createdDate: new Date().toISOString().slice(0, 10),
        operatingHours: form.operatingHours.trim() || '09:00 – 18:00 IST',
        status: form.status,
      },
      initialWarehouse?.id
    );
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="warehouse-form-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3
              id="warehouse-form-title"
              className="text-base font-semibold text-slate-900"
            >
              {mode === 'create' ? 'Add New Warehouse' : 'Edit Warehouse'}
            </h3>
            <p className="text-xs text-slate-500">
              {mode === 'create'
                ? 'Register a new fulfilment facility in the StockFlow network.'
                : `Updating ${initialWarehouse?.name}`}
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

        <form
          onSubmit={handleSubmit}
          className="wf-scroll flex-1 overflow-y-auto px-6 py-5 space-y-6"
        >
          {/* Basic Information */}
          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5 w-full">
              Basic Information
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Warehouse Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. Warehouse 04 – Pune"
                  className={inputClass}
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] text-rose-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Warehouse Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => updateField('code', e.target.value)}
                  placeholder="e.g. WH-PUN-004"
                  className={`${inputClass} font-mono uppercase`}
                />
                {errors.code && (
                  <p className="mt-1 text-[11px] text-rose-600">{errors.code}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Warehouse Type
                </label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    updateField('type', e.target.value as WarehouseType)
                  }
                  className={inputClass}
                >
                  <option value="Fulfilment Center">Fulfilment Center</option>
                  <option value="Distribution Hub">Distribution Hub</option>
                  <option value="Regional Depot">Regional Depot</option>
                  <option value="Cold Storage">Cold Storage</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Facility role and coverage..."
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          {/* Location Information */}
          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5 w-full">
              Location Information
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Address Line 1 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.addressLine1}
                  onChange={(e) => updateField('addressLine1', e.target.value)}
                  placeholder="Street / Industrial Park"
                  className={inputClass}
                />
                {errors.addressLine1 && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.addressLine1}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Address Line 2
                </label>
                <input
                  type="text"
                  value={form.addressLine2}
                  onChange={(e) => updateField('addressLine2', e.target.value)}
                  placeholder="Phase / Zone / Landmark"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  City <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="e.g. Pune"
                  className={inputClass}
                />
                {errors.city && (
                  <p className="mt-1 text-[11px] text-rose-600">{errors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  placeholder="e.g. Maharashtra"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => updateField('country', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => updateField('postalCode', e.target.value)}
                  placeholder="e.g. 411018"
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          {/* Contact Information */}
          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5 w-full">
              Contact Information
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Warehouse Manager <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.manager}
                  onChange={(e) => updateField('manager', e.target.value)}
                  placeholder="e.g. Vikram Mehta"
                  className={inputClass}
                />
                {errors.manager && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.manager}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Contact Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={form.contactNumber}
                  onChange={(e) => updateField('contactNumber', e.target.value)}
                  placeholder="+91 98200 11223"
                  className={inputClass}
                />
                {errors.contactNumber && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.contactNumber}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="manager@stockflow.in"
                  className={inputClass}
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>
          </fieldset>

          {/* Operational Information */}
          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5 w-full">
              Operational Information
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Storage Capacity (Units){' '}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.capacityUnits}
                  onChange={(e) => updateField('capacityUnits', e.target.value)}
                  className={inputClass}
                />
                {errors.capacityUnits && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.capacityUnits}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Operating Hours
                </label>
                <input
                  type="text"
                  value={form.operatingHours}
                  onChange={(e) => updateField('operatingHours', e.target.value)}
                  placeholder="e.g. 08:00 – 20:00 IST"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Warehouse Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    updateField('status', e.target.value as WarehouseStatus)
                  }
                  className={inputClass}
                >
                  <option value="Operational">Operational</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </fieldset>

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
              {mode === 'create' ? 'Create Warehouse' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
