'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Eye, EyeOff } from 'lucide-react';
import type { TenantAccount } from '../../types/saas';
import type { RegistrationStep1Values } from '../../utils/registrationValidation';

export function RegisterSubmittedCard({
  submittedTenant,
  contractYears,
  onNavigate,
}: {
  submittedTenant: TenantAccount;
  contractYears: number;
  onNavigate: (path: string) => void;
}) {
  return (
    <div className="space-y-5 rounded-2xl border border-[#E5C98E] bg-[#FAF3E6] p-6 text-center sm:p-7">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E7F0E4] text-[#5C6F54]">
        <CheckCircle2 className="h-6 w-6" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-[#493722]">
          Onboarding Request Submitted
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#6B5D4D] sm:text-sm">
          Your business{' '}
          <strong className="text-[#493722]">
            {submittedTenant.businessName}
          </strong>{' '}
          has been queued for{' '}
          <strong className="text-[#493722]">Super Admin Approval</strong>.
        </p>
      </div>
      <div className="space-y-2.5 rounded-xl border border-[#EDE3D4] bg-white p-4 text-left text-xs">
        <div className="flex justify-between">
          <span className="text-[#6B5D4D]">Tenant ID</span>
          <span className="font-mono font-bold text-[#493722]">
            {submittedTenant.id}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#6B5D4D]">Plan &amp; Term</span>
          <span className="font-semibold text-[#493722]">
            {submittedTenant.plan} ·{' '}
            {submittedTenant.contractYears ?? contractYears}{' '}
            {(submittedTenant.contractYears ?? contractYears) === 1
              ? 'Year'
              : 'Years'}{' '}
            (₹{submittedTenant.monthlyPrice.toLocaleString('en-IN')}/mo)
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#6B5D4D]">Contract End Date</span>
          <span className="font-mono font-semibold text-[#493722]">
            {submittedTenant.renewalDate}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#6B5D4D]">Status</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[11px] font-bold text-[#493722]">
            <Clock className="h-3 w-3 text-[#C99A45]" /> Pending Super Admin
            Approval
          </span>
        </div>
        {submittedTenant.registrationEmailStatus && (
          <div className="flex items-center justify-between border-t border-[#F3EDE2] pt-2">
            <span className="text-[#6B5D4D]">Confirmation Email</span>
            <span
              className={`font-semibold ${
                submittedTenant.registrationEmailStatus === 'SENT'
                  ? 'text-emerald-700'
                  : 'text-rose-700'
              }`}
              title={submittedTenant.registrationEmailError}
            >
              {submittedTenant.registrationEmailStatus === 'SENT'
                ? `Sent to ${submittedTenant.ownerEmail}`
                : `Delivery failed (${submittedTenant.registrationEmailError || 'SMTP error'})`}
            </span>
          </div>
        )}
        {submittedTenant.adminNotificationStatus && (
          <div className="flex items-center justify-between">
            <span className="text-[#6B5D4D]">Admin Notification</span>
            <span
              className={`font-semibold ${
                submittedTenant.adminNotificationStatus === 'SENT'
                  ? 'text-emerald-700'
                  : 'text-amber-700'
              }`}
            >
              {submittedTenant.adminNotificationStatus === 'SENT'
                ? 'Super Admin Notified'
                : 'Notification Pending'}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('/login')}
          className="flex-1 cursor-pointer rounded-xl bg-[#C99A45] py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#B48534]"
        >
          Go to Log In
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="flex-1 cursor-pointer rounded-xl border border-[#EDE3D4] bg-white py-2.5 text-xs font-semibold text-[#493722] transition hover:bg-[#FBF6ED]"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

interface RegisterStep1Props {
  values: RegistrationStep1Values;
  onChange: (key: keyof RegistrationStep1Values, value: string) => void;
  onNext: () => void;
}

const INPUT_CLS =
  'h-11 w-full rounded-xl border border-[#E6DAC8] bg-[#FBF6ED]/50 px-3.5 text-xs text-[#493722] placeholder:text-[#9A8B79] outline-none transition hover:border-[#D6B779] focus:border-[#C99A45] focus:bg-white focus:ring-2 focus:ring-[#C99A45]/15';

function Field({
  id,
  label,
  optional,
  required,
  className = '',
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[#493722]">
          {label}
          {required && <span className="ml-0.5 text-[#C99A45]">*</span>}
        </label>
        {optional && (
          <span className="text-[10px] font-medium text-[#887A68]">
            Optional
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function RegisterStep1({
  values,
  onChange,
  onNext,
}: RegisterStep1Props) {
  const [showPassword, setShowPassword] = useState(false);
  const gstPanMatched =
    values.registrationNumber.length >= 12 &&
    values.panNumber.length === 10 &&
    values.registrationNumber.slice(2, 12) === values.panNumber;

  return (
    <div className="space-y-5">
      {/* Business Information */}
      <div className="space-y-3.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#887A68]">
          Business Information
        </p>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field id="reg-business-name" label="Business / Company Name" required>
            <input
              id="reg-business-name"
              required
              maxLength={120}
              value={values.businessName}
              onChange={(e) => onChange('businessName', e.target.value)}
              placeholder="e.g. Wysele Logistics Pvt Ltd"
              className={INPUT_CLS}
            />
          </Field>

          <Field id="reg-owner-name" label="Owner Full Name" required>
            <input
              id="reg-owner-name"
              required
              maxLength={80}
              value={values.ownerName}
              onChange={(e) => onChange('ownerName', e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className={INPUT_CLS}
            />
          </Field>

          <Field id="reg-owner-email" label="Work Email" required>
            <input
              id="reg-owner-email"
              required
              type="email"
              maxLength={120}
              value={values.ownerEmail}
              onChange={(e) => onChange('ownerEmail', e.target.value)}
              placeholder="name@company.com"
              className={INPUT_CLS}
            />
          </Field>

          <Field id="reg-owner-phone" label="Mobile Number" required>
            <input
              id="reg-owner-phone"
              required
              type="tel"
              inputMode="tel"
              maxLength={14}
              value={values.ownerPhone}
              onChange={(e) => onChange('ownerPhone', e.target.value)}
              placeholder="9876543210"
              className={INPUT_CLS}
            />
          </Field>

          <Field
            id="reg-biz-addr"
            label="Business Address"
            required
            className="sm:col-span-2"
          >
            <input
              id="reg-biz-addr"
              required
              maxLength={150}
              value={values.businessAddress}
              onChange={(e) => onChange('businessAddress', e.target.value)}
              placeholder="Plot / Street / Industrial Area, City"
              className={INPUT_CLS}
            />
          </Field>

          <Field id="reg-owner-password" label="Password" required>
            <div className="relative">
              <input
                id="reg-owner-password"
                required
                type={showPassword ? 'text' : 'password'}
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                value={values.password}
                onChange={(e) => onChange('password', e.target.value)}
                placeholder="Min 8 characters"
                className={`${INPUT_CLS} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#887A68] hover:text-[#493722]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </Field>

          <Field id="reg-owner-confirm" label="Confirm Password" required>
            <input
              id="reg-owner-confirm"
              required
              type={showPassword ? 'text' : 'password'}
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(e) => onChange('confirmPassword', e.target.value)}
              placeholder="Re-enter password"
              className={INPUT_CLS}
            />
          </Field>
        </div>
      </div>

      {/* Business Verification (Optional) */}
      <div className="space-y-3.5 border-t border-[#EDE3D4] pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#887A68]">
            Business Verification
          </p>
          {gstPanMatched && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E4] px-2.5 py-0.5 text-[10px] font-bold text-[#5C6F54]">
              <CheckCircle2 className="h-3 w-3" /> GSTIN &amp; PAN matched
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field id="reg-gstin" label="GSTIN" optional>
            <input
              id="reg-gstin"
              maxLength={15}
              value={values.registrationNumber}
              onChange={(e) => onChange('registrationNumber', e.target.value)}
              placeholder="36ABCDE1234F1Z5"
              className={`${INPUT_CLS} font-mono uppercase`}
            />
          </Field>

          <Field id="reg-pan" label="PAN Number" optional>
            <input
              id="reg-pan"
              maxLength={10}
              value={values.panNumber}
              onChange={(e) => onChange('panNumber', e.target.value)}
              placeholder="ABCDE1234F"
              className={`${INPUT_CLS} font-mono uppercase`}
            />
          </Field>
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C99A45] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#B48534] active:scale-[0.99]"
      >
        <span>Continue</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
