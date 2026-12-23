'use client';

import { useState } from 'react';
import { AlertTriangle, Building2, Layers, Ruler, X } from 'lucide-react';
import type { SubscriptionPlan, TenantWarehouse } from '../../types/saas';
import { PLAN_WAREHOUSE_LIMITS } from './ownerWarehouseScoping';

export interface RegisterWarehouseModalProps {
  plan: SubscriptionPlan;
  currentCount: number;
  onClose: () => void;
  onSubmit: (wh: Omit<TenantWarehouse, 'id' | 'tenantId'>) => void;
}

const WAREHOUSE_TYPES = [
  'Fulfilment Hub',
  'Regional Distribution',
  'Cold Storage',
  'Bulk / Cross-Dock',
  'Dark Store',
  'Bonded Warehouse',
];

const TEMP_CONTROLS = [
  'Ambient',
  'Climate Controlled',
  'Cold Storage (2–8°C)',
  'Deep Freeze (-18°C)',
];

const STORAGE_TYPE_OPTIONS = [
  'Pallet Racking',
  'Shelving / Bins',
  'Cold Room',
  'Hazmat Zone',
  'High-Value Cage',
  'Cross-Dock Staging',
];

const INPUT_CLS =
  'w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-2 text-xs text-[#493722] placeholder:text-[#9A8A76] focus:border-[#C99A45] focus:outline-none disabled:opacity-60';
const LABEL_CLS = 'block text-[11px] font-semibold text-[#5C4A34] mb-1';

export function RegisterWarehouseModal({
  plan,
  currentCount,
  onClose,
  onSubmit,
}: RegisterWarehouseModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [warehouseType, setWarehouseType] = useState('');
  const [status, setStatus] = useState<TenantWarehouse['status']>('Active');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [address, setAddress] = useState('');
  const [purpose, setPurpose] = useState('');
  const [capacityUnits, setCapacityUnits] = useState('');
  const [floorAreaSqFt, setFloorAreaSqFt] = useState('');
  const [temperatureControl, setTemperatureControl] = useState('');
  const [zonesCount, setZonesCount] = useState('');
  const [aislesCount, setAislesCount] = useState('');
  const [racksCount, setRacksCount] = useState('');
  const [binsCount, setBinsCount] = useState('');
  const [dockDoors, setDockDoors] = useState('');
  const [storageTypes, setStorageTypes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const maxWarehouses = PLAN_WAREHOUSE_LIMITS[plan];
  const atLimit = maxWarehouses !== null && currentCount >= maxWarehouses;
  const usagePct =
    maxWarehouses !== null ? Math.min(100, Math.round((currentCount / maxWarehouses) * 100)) : 0;

  const toggleStorageType = (option: string) => {
    setStorageTypes((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const toOptionalPositiveInt = (raw: string): number | undefined => {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : undefined;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (atLimit) return;
    if (!name.trim() || !code.trim() || !city.trim() || !state.trim() || !address.trim()) {
      setError('Please fill in all required facility identity and location fields.');
      return;
    }
    const capacity = Number(capacityUnits);
    if (!Number.isFinite(capacity) || capacity <= 0) {
      setError('Please enter a valid positive capacity (units).');
      return;
    }

    setError(null);
    onSubmit({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      city: city.trim(),
      state: state.trim(),
      address: address.trim(),
      purpose: purpose.trim() || undefined,
      warehouseType: warehouseType || undefined,
      temperatureControl: temperatureControl || undefined,
      zonesCount: toOptionalPositiveInt(zonesCount) ?? 0,
      aislesCount: toOptionalPositiveInt(aislesCount),
      racksCount: toOptionalPositiveInt(racksCount),
      binsCount: toOptionalPositiveInt(binsCount),
      dockDoors: toOptionalPositiveInt(dockDoors),
      floorAreaSqFt: toOptionalPositiveInt(floorAreaSqFt),
      storageTypes: storageTypes.length > 0 ? storageTypes : undefined,
      productCount: 0,
      employeeCount: 0,
      totalUnits: 0,
      reservedUnits: 0,
      lowStockCount: 0,
      pendingOrdersCount: 0,
      capacityUnits: Math.round(capacity),
      status,
      registeredAt: new Date().toISOString().slice(0, 10),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]">
      <form
        onSubmit={handleSubmit}
        className="wf-scroll w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#EDE3D4] bg-white p-6 shadow-2xl space-y-5 text-xs"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EFE2CC] pb-3.5">
          <div>
            <h3 className="text-base font-bold text-[#493722]">Register New Warehouse</h3>
            <p className="mt-0.5 text-[11px] text-[#6B5D4D]">
              Add complete facility specifications to create an isolated operational page.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#6B5D4D] hover:bg-[#FBF6ED] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Subscription Plan Quota Banner */}
        <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#493722]">
              <Layers className="h-3.5 w-3.5 text-[#C99A45]" />
              {plan} Plan · Warehouse Quota
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                atLimit
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {maxWarehouses === null
                ? `${currentCount} / Unlimited`
                : `${currentCount} / ${maxWarehouses} used`}
            </span>
          </div>
          {maxWarehouses !== null && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDE3D4]">
              <div
                className={`h-full rounded-full transition-all ${
                  atLimit ? 'bg-amber-500' : 'bg-[#C99A45]'
                }`}
                style={{ width: `${usagePct}%` }}
              />
            </div>
          )}
        </div>

        {atLimit && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-[11px] text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <span>
              You have reached your <strong>{plan}</strong> plan limit ({maxWarehouses} warehouses).
              Contact Super Admin to upgrade your subscription and register more facilities.
            </span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Section 1: Facility Identity & Location */}
        <div className="space-y-3">
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6B5439]">
            <Building2 className="h-3.5 w-3.5 text-[#C99A45]" />
            Facility Identity &amp; Location
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Warehouse Name *</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter warehouse name"
                disabled={atLimit}
                className={INPUT_CLS}
                required
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Warehouse Code *</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. WH-MUM-04"
                disabled={atLimit}
                className={`${INPUT_CLS} uppercase font-mono`}
                required
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Facility Type</label>
              <select
                value={warehouseType}
                onChange={(e) => setWarehouseType(e.target.value)}
                disabled={atLimit}
                className={INPUT_CLS}
              >
                <option value="">Select facility type</option>
                {WAREHOUSE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Operational Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TenantWarehouse['status'])}
                disabled={atLimit}
                className={INPUT_CLS}
              >
                <option value="Active">Active</option>
                <option value="Under Maintenance">Under Maintenance</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>City *</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city"
                disabled={atLimit}
                className={INPUT_CLS}
                required
              />
            </div>
            <div>
              <label className={LABEL_CLS}>State / Province *</label>
              <input
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Enter state"
                disabled={atLimit}
                className={INPUT_CLS}
                required
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Full Street Address *</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Plot / building, industrial park, landmark, PIN code"
              disabled={atLimit}
              className={INPUT_CLS}
              required
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Operational Purpose / Notes</label>
            <textarea
              rows={2}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Describe primary goods stored, service region, or dispatch role"
              disabled={atLimit}
              className={`${INPUT_CLS} resize-none`}
            />
          </div>
        </div>

        {/* Section 2: Capacity & Physical Layout */}
        <div className="space-y-3 border-t border-[#EFE2CC] pt-4">
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6B5439]">
            <Ruler className="h-3.5 w-3.5 text-[#C99A45]" />
            Capacity &amp; Physical Layout
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={LABEL_CLS}>Capacity (Units) *</label>
              <input
                type="number"
                min={1}
                value={capacityUnits}
                onChange={(e) => setCapacityUnits(e.target.value)}
                placeholder="Enter unit capacity"
                disabled={atLimit}
                className={INPUT_CLS}
                required
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Floor Area (Sq. Ft.)</label>
              <input
                type="number"
                min={1}
                value={floorAreaSqFt}
                onChange={(e) => setFloorAreaSqFt(e.target.value)}
                placeholder="Optional"
                disabled={atLimit}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Temperature Control</label>
              <select
                value={temperatureControl}
                onChange={(e) => setTemperatureControl(e.target.value)}
                disabled={atLimit}
                className={INPUT_CLS}
              >
                <option value="">Select environment</option>
                {TEMP_CONTROLS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div>
              <label className={LABEL_CLS}>Zones</label>
              <input
                type="number"
                min={0}
                value={zonesCount}
                onChange={(e) => setZonesCount(e.target.value)}
                placeholder="0"
                disabled={atLimit}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Aisles</label>
              <input
                type="number"
                min={0}
                value={aislesCount}
                onChange={(e) => setAislesCount(e.target.value)}
                placeholder="0"
                disabled={atLimit}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Racks</label>
              <input
                type="number"
                min={0}
                value={racksCount}
                onChange={(e) => setRacksCount(e.target.value)}
                placeholder="0"
                disabled={atLimit}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Bins</label>
              <input
                type="number"
                min={0}
                value={binsCount}
                onChange={(e) => setBinsCount(e.target.value)}
                placeholder="0"
                disabled={atLimit}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Dock Doors</label>
              <input
                type="number"
                min={0}
                value={dockDoors}
                onChange={(e) => setDockDoors(e.target.value)}
                placeholder="0"
                disabled={atLimit}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Storage Types</label>
            <div className="flex flex-wrap gap-2 pt-0.5">
              {STORAGE_TYPE_OPTIONS.map((opt) => {
                const selected = storageTypes.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={atLimit}
                    onClick={() => toggleStorageType(opt)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                      selected
                        ? 'border-[#C99A45] bg-[#C99A45]/15 text-[#493722]'
                        : 'border-[#EDE3D4] bg-white text-[#6B5D4D] hover:bg-[#FBF6ED]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#EFE2CC] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#EDE3D4] px-4 py-2 font-semibold text-[#6B5D4D] hover:bg-[#FBF6ED] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={atLimit}
            className="rounded-xl bg-[#C99A45] px-5 py-2 font-semibold text-white hover:bg-[#B48534] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            Register Warehouse
          </button>
        </div>
      </form>
    </div>
  );
}
