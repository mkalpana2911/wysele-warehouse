'use client';

import { useState } from 'react';
import { Briefcase, Plus, ShieldCheck, UserCheck, Users, X } from 'lucide-react';
import type { TenantEmployee, TenantRoleDefinition, TenantWarehouse } from '../../types/saas';

export interface AddEmployeeModalProps {
  activeTenantId: string;
  suggestedEmpId: string;
  employees: TenantEmployee[];
  roles: TenantRoleDefinition[];
  warehouses: TenantWarehouse[];
  onClose: () => void;
  onAddEmployee: (
    emp: Omit<TenantEmployee, 'id' | 'tenantId' | 'createdAt' | 'lastLogin'>
  ) => Promise<unknown> | void;
}

const DEPARTMENTS = [
  'Operations',
  'Inventory Control',
  'Procurement',
  'Dispatch & Logistics',
  'Quality & Safety',
  'Finance & Billing',
  'Administration',
];

const EMPLOYMENT_TYPES: Array<NonNullable<TenantEmployee['employmentType']>> = [
  'Full-Time',
  'Part-Time',
  'Contract',
  'Intern',
];

const SHIFTS: Array<NonNullable<TenantEmployee['shiftPreference']>> = [
  'Morning Shift',
  'Afternoon Shift',
  'Night Shift',
  'Rotational',
];

const ID_PROOF_TYPES: Array<NonNullable<TenantEmployee['idProofType']>> = [
  'Aadhaar',
  'PAN',
  'Passport',
  'Driving License',
];

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none';
const LABEL_CLS = 'block text-[11px] font-semibold text-[#4A321F]';

export function AddEmployeeModal({
  activeTenantId,
  suggestedEmpId,
  employees,
  roles,
  warehouses,
  onClose,
  onAddEmployee,
}: AddEmployeeModalProps) {
  const employeeRoles = roles.filter(
    (r) =>
      r.name !== 'Warehouse Owner' &&
      r.name !== 'SaaS Super Admin' &&
      r.name !== 'Customer'
  );
  const [empIdInput, setEmpIdInput] = useState(suggestedEmpId);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleId, setRoleId] = useState(employeeRoles[0]?.id ?? roles[0]?.id ?? '');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [employmentType, setEmploymentType] = useState<NonNullable<TenantEmployee['employmentType']>>('Full-Time');
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().slice(0, 10));
  const [shiftPreference, setShiftPreference] = useState<NonNullable<TenantEmployee['shiftPreference']>>('Morning Shift');
  const [reportingManager, setReportingManager] = useState('');
  const [allWarehouses, setAllWarehouses] = useState(false);
  const [assignedIds, setAssignedIds] = useState<string[]>(warehouses[0] ? [warehouses[0].id] : []);
  const [address, setAddress] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [idProofType, setIdProofType] = useState<'' | NonNullable<TenantEmployee['idProofType']>>('');
  const [idProofNumber, setIdProofNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleWh = (whId: string) => {
    setAssignedIds((prev) =>
      prev.includes(whId) ? prev.filter((id) => id !== whId) : [...prev, whId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !joiningDate) {
      setError('Full name, work email, mobile number, and joining date are required.');
      return;
    }
    if (employees.some((emp) => emp.email.toLowerCase() === email.trim().toLowerCase())) {
      setError('An employee with this email already exists in this tenant.');
      return;
    }
    if (!allWarehouses && assignedIds.length === 0) {
      setError('Select at least one warehouse location or enable All Warehouses.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const role = employeeRoles.find((x) => x.id === roleId) ?? employeeRoles[0] ?? roles[0];
      await onAddEmployee({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        roleId: role?.id ?? 'role-op',
        roleName: role?.name ?? 'Warehouse Operator',
        assignedWarehouseIds: allWarehouses ? warehouses.map((w) => w.id) : assignedIds,
        allWarehouses,
        status: 'Invited',
        department: department || undefined,
        designation: designation.trim() || undefined,
        employmentType,
        joiningDate,
        shiftPreference,
        reportingManager: reportingManager.trim() || undefined,
        address: address.trim() || undefined,
        emergencyContactName: emergencyContactName.trim() || undefined,
        emergencyContactPhone: emergencyContactPhone.trim() || undefined,
        idProofType: idProofType || undefined,
        idProofNumber: idProofNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not invite employee.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/55 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="wf-scroll w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E5D4B8] bg-white shadow-2xl text-xs"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EFE3CF] bg-[#FBF6EC] px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-[#2B1E12]">Employee Onboarding</h3>
            <p className="text-[11px] text-[#7A634A]">
              Complete profile, role, location access, emergency contact &amp; KYC for tenant{' '}
              <strong className="font-mono text-[#2B1E12]">{activeTenantId}</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#7A634A] hover:bg-[#EFE3CF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-medium text-rose-700">
              {error}
            </p>
          )}

          {/* Section 1: Identity & Personal Details */}
          <div className="space-y-3">
            <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
              <Users className="h-3.5 w-3.5 text-[#C89238]" />
              Identity &amp; Contact Details
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={LABEL_CLS}>
                Employee ID *
                <input
                  value={empIdInput}
                  onChange={(e) => setEmpIdInput(e.target.value.toUpperCase())}
                  className={`${INPUT_CLS} font-mono font-bold text-[#8A611E]`}
                  required
                />
              </label>
              <label className={LABEL_CLS}>
                Tenant ID (Locked)
                <input
                  value={activeTenantId}
                  readOnly
                  className="mt-1 w-full rounded-xl border border-[#2B1E12]/20 bg-[#2B1E12] px-3 py-2 font-mono font-bold text-[#FCE8B3]"
                />
              </label>
              <label className={LABEL_CLS}>
                Full Name *
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full legal name"
                  className={INPUT_CLS}
                  required
                />
              </label>
              <label className={LABEL_CLS}>
                Work Email *
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className={INPUT_CLS}
                  required
                />
              </label>
              <label className={LABEL_CLS}>
                Phone Number *
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98000 00000"
                  className={INPUT_CLS}
                  required
                />
              </label>
              <label className={LABEL_CLS}>
                Residential Address
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City, street, PIN code"
                  className={INPUT_CLS}
                />
              </label>
            </div>
          </div>

          {/* Section 2: Role & Employment */}
          <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
            <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
              <Briefcase className="h-3.5 w-3.5 text-[#C89238]" />
              Role &amp; Employment Details
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className={LABEL_CLS}>
                System Role *
                <select value={roleId} onChange={(e) => setRoleId(e.target.value)} className={INPUT_CLS}>
                  {employeeRoles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </label>
              <label className={LABEL_CLS}>
                Department
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className={INPUT_CLS}>
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label className={LABEL_CLS}>
                Designation / Title
                <input
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="e.g. Shift Supervisor"
                  className={INPUT_CLS}
                />
              </label>
              <label className={LABEL_CLS}>
                Employment Type
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value as NonNullable<TenantEmployee['employmentType']>)}
                  className={INPUT_CLS}
                >
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className={LABEL_CLS}>
                Joining Date *
                <input
                  type="date"
                  required
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className={INPUT_CLS}
                />
              </label>
              <label className={LABEL_CLS}>
                Shift Preference
                <select
                  value={shiftPreference}
                  onChange={(e) => setShiftPreference(e.target.value as NonNullable<TenantEmployee['shiftPreference']>)}
                  className={INPUT_CLS}
                >
                  {SHIFTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className={LABEL_CLS}>
              Reporting Manager
              <input
                value={reportingManager}
                onChange={(e) => setReportingManager(e.target.value)}
                placeholder="Manager name or employee ID"
                className={INPUT_CLS}
              />
            </label>
          </div>

          {/* Section 3: Location Access Scope */}
          <div className="rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#2B1E12]">Warehouse Location Scope</span>
              <label className="inline-flex items-center gap-1.5 font-semibold text-[#4A321F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={allWarehouses}
                  onChange={(e) => setAllWarehouses(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#C89238]"
                />
                All Locations
              </label>
            </div>
            {!allWarehouses && (
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {warehouses.map((w) => (
                  <label
                    key={w.id}
                    className="flex items-center gap-2 rounded-lg border border-[#E5D4B8] bg-white px-2.5 py-2 text-[11px] font-medium text-[#2B1E12] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={assignedIds.includes(w.id)}
                      onChange={() => toggleWh(w.id)}
                      className="h-3.5 w-3.5 accent-[#169868]"
                    />
                    <span className="truncate">{w.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Section 4: Emergency Contact & KYC */}
          <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
            <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C89238]" />
              Emergency Contact &amp; Verification (KYC)
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={LABEL_CLS}>
                Emergency Contact Name
                <input
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  placeholder="Full name & relationship"
                  className={INPUT_CLS}
                />
              </label>
              <label className={LABEL_CLS}>
                Emergency Contact Phone
                <input
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                  placeholder="+91 98000 00000"
                  className={INPUT_CLS}
                />
              </label>
              <label className={LABEL_CLS}>
                Government ID Type
                <select
                  value={idProofType}
                  onChange={(e) => setIdProofType(e.target.value as '' | NonNullable<TenantEmployee['idProofType']>)}
                  className={INPUT_CLS}
                >
                  <option value="">Select ID proof type</option>
                  {ID_PROOF_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className={LABEL_CLS}>
                ID Proof Number
                <input
                  value={idProofNumber}
                  onChange={(e) => setIdProofNumber(e.target.value.toUpperCase())}
                  placeholder="Document number (optional)"
                  className={`${INPUT_CLS} font-mono`}
                />
              </label>
            </div>
            <label className={LABEL_CLS}>
              Onboarding Notes
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Access instructions, uniform/safety kit issued, training notes"
                className={`${INPUT_CLS} resize-none`}
              />
            </label>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#4A321F]">
              <UserCheck className="h-3.5 w-3.5 text-[#C89238]" />
              Activation Workflow
            </span>
            <span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[11px] font-bold text-[#493722]">
              Secure Email Invitation (Employee Sets Password)
            </span>
          </div>
        </div>

        <div className="sticky bottom-0 flex justify-end gap-2 border-t border-[#EFE3CF] bg-[#FBF6EC] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A] hover:bg-[#FBF6EC] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> {submitting ? 'Sending Invite...' : 'Send Invite & Onboard'}
          </button>
        </div>
      </form>
    </div>
  );
}
