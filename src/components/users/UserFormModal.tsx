import { useState } from 'react';
import { X } from 'lucide-react';
import type { AccountStatus, SystemRole, SystemUser } from '../../types/users';
import type { WarehouseRecord } from '../../types/warehouses';

interface UserFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialUser?: SystemUser | null;
  existingUsers: SystemUser[];
  warehouses: WarehouseRecord[];
  onClose: () => void;
  onSave: (
    data: {
      fullName: string;
      email: string;
      phone: string;
      department?: string;
      address?: string;
      employeeId: string;
      role: SystemRole;
      assignedWarehouseIds: string[];
      allWarehousesAccess: boolean;
      status: AccountStatus;
    },
    id?: string
  ) => void;
}

export function UserFormModal({
  open,
  mode,
  initialUser,
  existingUsers,
  warehouses,
  onClose,
  onSave,
}: UserFormModalProps) {
  const [fullName, setFullName] = useState(initialUser?.fullName ?? '');
  const [email, setEmail] = useState(initialUser?.email ?? '');
  const [phone, setPhone] = useState(initialUser?.phone ?? '');
  const [department, setDepartment] = useState(initialUser?.department ?? '');
  const [address, setAddress] = useState(initialUser?.address ?? '');
  const [tempPassword, setTempPassword] = useState('Welcome@123');
  const [employeeId, setEmployeeId] = useState(
    initialUser?.employeeId ?? `EMP-${1010 + existingUsers.length}`
  );
  const [role, setRole] = useState<SystemRole>(
    initialUser?.role ?? 'Warehouse Operator'
  );
  const [allWarehousesAccess, setAllWarehousesAccess] = useState(
    initialUser?.allWarehousesAccess ?? false
  );
  const [assignedWarehouseIds, setAssignedWarehouseIds] = useState<string[]>(
    initialUser?.assignedWarehouseIds ?? [warehouses[0]?.id ?? 'wh-01']
  );
  const [status, setStatus] = useState<AccountStatus>(
    initialUser?.status ?? 'Active'
  );
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const toggleWarehouse = (whId: string) => {
    setAssignedWarehouseIds((prev) =>
      prev.includes(whId) ? prev.filter((id) => id !== whId) : [...prev, whId]
    );
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Full Name is required.');
      return;
    }

    const emailTrimmed = email.trim().toLowerCase();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setError('A valid email address is required.');
      return;
    }

    const duplicateEmail = existingUsers.some(
      (u) =>
        u.email.trim().toLowerCase() === emailTrimmed && u.id !== initialUser?.id
    );
    if (duplicateEmail) {
      setError('Duplicate email addresses are not allowed.');
      return;
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (!phone.trim() || phoneDigits.length < 7) {
      setError('A valid phone number (at least 7 digits) is required.');
      return;
    }

    const empTrimmed = employeeId.trim().toUpperCase();
    if (role !== 'Customer') {
      if (!empTrimmed) {
        setError('Employee ID is required for internal employees.');
        return;
      }
      const dupEmp = existingUsers.some(
        (u) =>
          u.employeeId.trim().toUpperCase() === empTrimmed &&
          u.id !== initialUser?.id
      );
      if (dupEmp) {
        setError('Employee ID must be unique for internal employees.');
        return;
      }
    }

    if (role === 'Warehouse Operator' && assignedWarehouseIds.length === 0) {
      setError('Warehouse Operators must have at least one warehouse assignment.');
      return;
    }

    onSave(
      {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        department: department.trim() || undefined,
        address: address.trim() || undefined,
        employeeId:
          role === 'Customer' ? empTrimmed || 'CUST-EXT' : empTrimmed,
        role,
        assignedWarehouseIds:
          role === 'Customer'
            ? []
            : allWarehousesAccess
              ? warehouses.map((w) => w.id)
              : assignedWarehouseIds,
        allWarehousesAccess:
          role === 'Customer' || role === 'Warehouse Operator'
            ? false
            : allWarehousesAccess,
        status,
      },
      initialUser?.id
    );
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-form-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3
              id="user-form-title"
              className="text-base font-semibold text-slate-900"
            >
              {mode === 'create' ? 'Add New User' : 'Edit User'}
            </h3>
            <p className="text-xs text-slate-500">
              {mode === 'create'
                ? 'Provision a new StockFlow account and configure warehouse access.'
                : `Updating ${initialUser?.fullName}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="wf-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          {/* Personal Information */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1 w-full">
              Personal Information
            </legend>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ananya Iyer"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ananya@stockflow.in"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98400 12345"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {role === 'Customer' ? 'Customer ID' : 'Employee ID'}
                </label>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className={`${inputClass} font-mono uppercase`}
                />
              </div>

              {role !== 'Customer' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g., Fulfilment Operations"
                    className={inputClass}
                  />
                </div>
              )}

              <div className={role === 'Customer' ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Address <span className="text-slate-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City, State"
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          {/* Account Information */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1 w-full">
              Account Information
            </legend>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Role <span className="text-rose-500">*</span>
                </label>
                <select
                  value={role}
                  onChange={(e) => {
                    const nextRole = e.target.value as SystemRole;
                    setRole(nextRole);
                    if (
                      nextRole === 'Warehouse Operator' ||
                      nextRole === 'Customer'
                    ) {
                      setAllWarehousesAccess(false);
                    }
                    if (nextRole === 'Customer') {
                      setAssignedWarehouseIds([]);
                    }
                  }}
                  className={inputClass}
                >
                  <option value="Admin">Admin</option>
                  <option value="Fulfilment Manager">Fulfilment Manager</option>
                  <option value="Warehouse Operator">Warehouse Operator</option>
                  <option value="Auditor">Auditor</option>
                  <option value="Customer">Customer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Account Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AccountStatus)}
                  className={inputClass}
                >
                  <option value="Active">Active</option>
                  <option value="Pending Invitation">Pending Invitation</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              {mode === 'create' && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Temporary Password <span className="text-slate-400">(demo only)</span>
                  </label>
                  <input
                    type="text"
                    value={tempPassword}
                    onChange={(e) => setTempPassword(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
              )}
            </div>
          </fieldset>

          {/* Warehouse Assignment */}
          {role !== 'Customer' ? (
            <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">
                  Warehouse Assignment
                </span>
                {role !== 'Warehouse Operator' && (
                  <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allWarehousesAccess}
                      onChange={(e) => setAllWarehousesAccess(e.target.checked)}
                      className="accent-indigo-600"
                    />
                    <span>All Warehouses</span>
                  </label>
                )}
              </div>

              {!allWarehousesAccess && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-1">
                  {warehouses.map((wh) => (
                    <label
                      key={wh.id}
                      className="inline-flex items-center gap-2 text-slate-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={assignedWarehouseIds.includes(wh.id)}
                        onChange={() => toggleWarehouse(wh.id)}
                        className="accent-indigo-600"
                      />
                      <span className="truncate">
                        {wh.code} – {wh.city}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              Customer accounts do not receive internal warehouse permissions.
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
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
              {mode === 'create' ? 'Create User' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
