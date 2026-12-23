import { useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import type {
  CapacityUnit,
  WarehouseRecord,
  WarehouseStatus,
  WarehouseType,
} from '../../types/warehouses';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface WarehouseFormViewProps {
  mode: 'create' | 'edit';
  initialWarehouse?: WarehouseRecord | null;
  existingWarehouses: WarehouseRecord[];
  onCancel: () => void;
  onSave: (
    data: Omit<
      WarehouseRecord,
      | 'id'
      | 'totalUnits'
      | 'availableUnits'
      | 'reservedUnits'
      | 'activeOrders'
      | 'pendingShipments'
      | 'createdDate'
      | 'lastSync'
    >,
    id?: string
  ) => void;
}

export function WarehouseFormView({
  mode,
  initialWarehouse,
  existingWarehouses,
  onCancel,
  onSave,
}: WarehouseFormViewProps) {
  const [name, setName] = useState(initialWarehouse?.name ?? '');
  const [code, setCode] = useState(initialWarehouse?.code ?? '');
  const [type, setType] = useState<WarehouseType>(
    initialWarehouse?.type ?? 'Fulfilment Center'
  );
  const [description, setDescription] = useState(
    initialWarehouse?.description ?? ''
  );
  const [addressLine1, setAddressLine1] = useState(
    initialWarehouse?.addressLine1 ?? ''
  );
  const [addressLine2, setAddressLine2] = useState(
    initialWarehouse?.addressLine2 ?? ''
  );
  const [city, setCity] = useState(initialWarehouse?.city ?? '');
  const [state, setState] = useState(initialWarehouse?.state ?? '');
  const [postalCode, setPostalCode] = useState(
    initialWarehouse?.postalCode ?? ''
  );
  const [country, setCountry] = useState(initialWarehouse?.country ?? 'India');
  const [contactPerson, setContactPerson] = useState(
    initialWarehouse?.contactPerson ?? ''
  );
  const [email, setEmail] = useState(initialWarehouse?.email ?? '');
  const [contactNumber, setContactNumber] = useState(
    initialWarehouse?.contactNumber ?? ''
  );
  const [capacityUnits, setCapacityUnits] = useState(
    String(initialWarehouse?.capacityUnits ?? '5000')
  );
  const [capacityUnit, setCapacityUnit] = useState<CapacityUnit>(
    initialWarehouse?.capacityUnit ?? 'Units'
  );
  const [operatingHours, setOperatingHours] = useState(
    initialWarehouse?.operatingHours ?? '08:00 – 20:00 IST'
  );
  const [status, setStatus] = useState<WarehouseStatus>(
    initialWarehouse?.status ?? 'Active'
  );

  const [isDirty, setIsDirty] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
  };

  const handleLeaveAttempt = () => {
    if (isDirty) {
      setConfirmLeaveOpen(true);
    } else {
      onCancel();
    }
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Warehouse name is required.';
    const normCode = code.trim().toUpperCase();
    if (!normCode) {
      next.code = 'Warehouse code is required.';
    } else if (
      existingWarehouses.some(
        (w) =>
          w.code.trim().toUpperCase() === normCode &&
          w.id !== initialWarehouse?.id
      )
    ) {
      next.code = 'Warehouse code must be unique.';
    }
    if (!addressLine1.trim()) next.addressLine1 = 'Address Line 1 is required.';
    if (!city.trim()) next.city = 'City is required.';
    if (!state.trim()) next.state = 'State is required.';
    if (!contactPerson.trim())
      next.contactPerson = 'Contact person is required.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Valid contact email is required.';
    }
    if (contactNumber.replace(/\D/g, '').length < 10) {
      next.contactNumber = 'Valid contact phone (min 10 digits) is required.';
    }
    const cap = Number(capacityUnits);
    if (Number.isNaN(cap) || cap <= 0) {
      next.capacityUnits = 'Storage capacity must be a positive number.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave(
      {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        type,
        description: description.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim() || 'N/A',
        country: country.trim() || 'India',
        manager: contactPerson.trim(),
        contactPerson: contactPerson.trim(),
        email: email.trim(),
        contactNumber: contactNumber.trim(),
        capacityUnits: Number(capacityUnits),
        capacityUnit,
        operatingHours: operatingHours.trim() || '08:00 – 20:00 IST',
        status,
      },
      initialWarehouse?.id
    );
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleLeaveAttempt}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Warehouse Directory</span>
        </button>
        <span className="text-xs font-medium text-slate-500">
          {mode === 'create'
            ? 'New Warehouse Registration'
            : `Editing ${initialWarehouse?.code}`}
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-6"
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
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  markDirty();
                }}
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
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  markDirty();
                }}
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
                value={type}
                onChange={(e) => {
                  setType(e.target.value as WarehouseType);
                  markDirty();
                }}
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
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  markDirty();
                }}
                placeholder="Facility coverage and operational role..."
                className={inputClass}
              />
            </div>
          </div>
        </fieldset>

        {/* Location Details */}
        <fieldset className="space-y-4">
          <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5 w-full">
            Location Details
          </legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Address Line 1 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={addressLine1}
                onChange={(e) => {
                  setAddressLine1(e.target.value);
                  markDirty();
                }}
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
                value={addressLine2}
                onChange={(e) => {
                  setAddressLine2(e.target.value);
                  markDirty();
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                City <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  markDirty();
                }}
                className={inputClass}
              />
              {errors.city && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.city}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                State <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  markDirty();
                }}
                className={inputClass}
              />
              {errors.state && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.state}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Postal Code
              </label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => {
                  setPostalCode(e.target.value);
                  markDirty();
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  markDirty();
                }}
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
                Contact Person <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => {
                  setContactPerson(e.target.value);
                  markDirty();
                }}
                className={inputClass}
              />
              {errors.contactPerson && (
                <p className="mt-1 text-[11px] text-rose-600">
                  {errors.contactPerson}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contact Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  markDirty();
                }}
                className={inputClass}
              />
              {errors.email && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contact Phone <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                value={contactNumber}
                onChange={(e) => {
                  setContactNumber(e.target.value);
                  markDirty();
                }}
                className={inputClass}
              />
              {errors.contactNumber && (
                <p className="mt-1 text-[11px] text-rose-600">
                  {errors.contactNumber}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Storage Capacity <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                value={capacityUnits}
                onChange={(e) => {
                  setCapacityUnits(e.target.value);
                  markDirty();
                }}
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
                Capacity Unit
              </label>
              <select
                value={capacityUnit}
                onChange={(e) => {
                  setCapacityUnit(e.target.value as CapacityUnit);
                  markDirty();
                }}
                className={inputClass}
              >
                <option value="Units">Units</option>
                <option value="Pallets">Pallets</option>
                <option value="Sq. Ft">Sq. Ft</option>
                <option value="Cubic Meters">Cubic Meters</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Operating Hours
              </label>
              <input
                type="text"
                value={operatingHours}
                onChange={(e) => {
                  setOperatingHours(e.target.value);
                  markDirty();
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Warehouse Status
              </label>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as WarehouseStatus);
                  markDirty();
                }}
                className={inputClass}
              >
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </fieldset>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={handleLeaveAttempt}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {mode === 'create' ? 'Save Warehouse' : 'Update Warehouse'}
            </span>
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmLeaveOpen}
        title="Discard unsaved changes?"
        description="You have unsaved changes in this warehouse form. Leaving now will discard them."
        confirmLabel="Discard Changes"
        variant="warning"
        onConfirm={() => {
          setConfirmLeaveOpen(false);
          onCancel();
        }}
        onCancel={() => setConfirmLeaveOpen(false)}
      />
    </div>
  );
}
