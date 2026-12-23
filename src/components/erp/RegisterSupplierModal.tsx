'use client';

import React, { useState } from 'react';
import { Building2, Landmark, MapPin, ShieldCheck } from 'lucide-react';
import type { ErpSupplier } from '../../types/erpModules';
import { ModalOverlay } from '../common/ModalOverlay';

const CATEGORIES = [
  'Hardware & Auto-ID',
  'Packaging & Cartons',
  'Electronics & IT',
  'Raw Materials',
  'Safety & PPE',
  'Industrial Equipment',
  'FMCG & Consumables',
  'Logistics & Consumables',
];

const PAYMENT_TERMS: Array<NonNullable<ErpSupplier['paymentTerms']>> = [
  'Net 15',
  'Net 30',
  'Net 45',
  'Net 60',
  'Advance 50%',
  'Immediate / COD',
];

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none';
const LABEL_CLS = 'block text-[11px] font-semibold text-[#4A321F]';

export function RegisterSupplierModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    s: Omit<ErpSupplier, 'id' | 'onTimeRate' | 'qualityRating' | 'outstandingPayable' | 'notes'>
  ) => void;
}) {
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [alternatePhone, setAlternatePhone] = useState('');
  const [website, setWebsite] = useState('');
  const [category, setCategory] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [country, setCountry] = useState('');
  const [paymentTerms, setPaymentTerms] = useState<'' | NonNullable<ErpSupplier['paymentTerms']>>('');
  const [creditLimit, setCreditLimit] = useState('');
  const [leadTimeDays, setLeadTimeDays] = useState('');
  const [suppliedProducts, setSuppliedProducts] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [initialNote, setInitialNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setCompanyName(''); setContactPerson(''); setEmail(''); setPhone('');
    setAlternatePhone(''); setWebsite(''); setCategory(''); setGstNumber('');
    setPanNumber(''); setRegistrationNumber(''); setAddress(''); setCity('');
    setState(''); setPincode(''); setCountry(''); setPaymentTerms('');
    setCreditLimit(''); setLeadTimeDays(''); setSuppliedProducts('');
    setBankName(''); setAccountHolderName(''); setBankAccountNumber('');
    setIfscCode(''); setInitialNote(''); setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactPerson.trim() || !email.trim() || !phone.trim() || !gstNumber.trim() || !address.trim() || !city.trim() || !state.trim()) {
      setError('Please fill in all required fields marked with *.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }

    const payload: Omit<ErpSupplier, 'id' | 'onTimeRate' | 'qualityRating' | 'outstandingPayable' | 'notes'> = {
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      alternatePhone: alternatePhone.trim() || undefined,
      website: website.trim() || undefined,
      gstNumber: gstNumber.trim().toUpperCase(),
      panNumber: panNumber.trim().toUpperCase() || undefined,
      registrationNumber: registrationNumber.trim().toUpperCase() || undefined,
      category: category || 'General Supply',
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim() || undefined,
      country: country.trim() || undefined,
      paymentTerms: paymentTerms || undefined,
      creditLimit: creditLimit.trim() !== '' && Number(creditLimit) >= 0 ? Number(creditLimit) : undefined,
      leadTimeDays: Number(leadTimeDays) > 0 ? Math.round(Number(leadTimeDays)) : undefined,
      suppliedProducts: suppliedProducts.split(',').map((p) => p.trim()).filter(Boolean),
      bankName: bankName.trim() || undefined,
      accountHolderName: accountHolderName.trim() || undefined,
      bankAccountNumber: bankAccountNumber.trim() || undefined,
      ifscCode: ifscCode.trim().toUpperCase() || undefined,
      status: 'Pending Approval',
    };

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/saas/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplier: { ...payload, initialNote: initialNote.trim() || undefined } }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; supplier?: ErpSupplier };
      if (!res.ok) {
        setError(data.error ?? 'Unable to register supplier.');
        return;
      }
      onSubmit(data.supplier ?? payload);
      resetForm();
      onClose();
    } catch {
      // Fallback to client state if API is unreachable
      onSubmit(payload);
      resetForm();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      subtitle="Vendor Onboarding · Procurement"
      title={
        <>
          <Building2 className="h-4 w-4 text-[#C89238]" />
          Register New Supplier
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5 text-xs">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
            {error}
          </p>
        )}

        {/* Section 1: Business Identity & Contact */}
        <div className="space-y-3">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <Building2 className="h-3.5 w-3.5 text-[#C89238]" /> Business Identity &amp; Contact
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={LABEL_CLS}>Company Name *<input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Enter legal company name" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Contact Person *<input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="Primary account contact" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Email Address *<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="sales@supplier.com" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Primary Phone *<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98000 00000" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Alternate Phone<input value={alternatePhone} onChange={(e) => setAlternatePhone(e.target.value)} placeholder="Optional backup phone" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Website<input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://supplier.com" className={INPUT_CLS} /></label>
            <label className={`${LABEL_CLS} sm:col-span-2`}>
              Supplier Category
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={INPUT_CLS}>
                <option value="">Select supplier category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>
        </div>

        {/* Section 2: Tax & Legal */}
        <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C89238]" /> Tax &amp; Legal Registration
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className={LABEL_CLS}>GST / Tax ID *<input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} placeholder="e.g. 36AAACZ1234F1Z5" className={`${INPUT_CLS} font-mono uppercase`} /></label>
            <label className={LABEL_CLS}>PAN Number<input value={panNumber} onChange={(e) => setPanNumber(e.target.value)} placeholder="e.g. AAACZ1234F" className={`${INPUT_CLS} font-mono uppercase`} /></label>
            <label className={LABEL_CLS}>CIN / Reg. No.<input value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="Optional CIN / MSME" className={`${INPUT_CLS} font-mono uppercase`} /></label>
          </div>
        </div>

        {/* Section 3: Address & Location */}
        <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <MapPin className="h-3.5 w-3.5 text-[#C89238]" /> Address &amp; Dispatch Location
          </h4>
          <label className={LABEL_CLS}>Street Address *<input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Building, industrial estate, street" className={INPUT_CLS} /></label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className={LABEL_CLS}>City *<input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Enter city" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>State *<input value={state} onChange={(e) => setState(e.target.value)} placeholder="Enter state" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>PIN Code<input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="6-digit PIN" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Country<input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Enter country" className={INPUT_CLS} /></label>
          </div>
        </div>

        {/* Section 4: Commercial & Banking */}
        <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <Landmark className="h-3.5 w-3.5 text-[#C89238]" /> Commercial Terms &amp; Bank Details
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className={LABEL_CLS}>
              Payment Terms
              <select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value as '' | NonNullable<ErpSupplier['paymentTerms']>)} className={INPUT_CLS}>
                <option value="">Select payment terms</option>
                {PAYMENT_TERMS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className={LABEL_CLS}>Credit Limit (₹)<input type="number" min={0} value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} placeholder="Optional limit" className={`${INPUT_CLS} tabular-nums`} /></label>
            <label className={LABEL_CLS}>Lead Time (Days)<input type="number" min={1} value={leadTimeDays} onChange={(e) => setLeadTimeDays(e.target.value)} placeholder="e.g. 5" className={`${INPUT_CLS} tabular-nums`} /></label>
          </div>
          <label className={LABEL_CLS}>Supplied Products (comma-separated)<input value={suppliedProducts} onChange={(e) => setSuppliedProducts(e.target.value)} placeholder="e.g. Barcode Scanners, Thermal Printers, Labels" className={INPUT_CLS} /></label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={LABEL_CLS}>Bank Name<input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Enter bank name" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Account Holder Name<input value={accountHolderName} onChange={(e) => setAccountHolderName(e.target.value)} placeholder="Beneficiary legal name" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Bank Account Number<input value={bankAccountNumber} onChange={(e) => setBankAccountNumber(e.target.value)} placeholder="Enter account number" className={`${INPUT_CLS} font-mono`} /></label>
            <label className={LABEL_CLS}>IFSC / SWIFT Code<input value={ifscCode} onChange={(e) => setIfscCode(e.target.value)} placeholder="e.g. HDFC0001234" className={`${INPUT_CLS} font-mono uppercase`} /></label>
          </div>
          <label className={LABEL_CLS}>Onboarding Notes<textarea rows={2} value={initialNote} onChange={(e) => setInitialNote(e.target.value)} placeholder="Quality certifications, SLA terms, dispatch cutoff..." className={`${INPUT_CLS} resize-none`} /></label>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A] hover:bg-[#FBF6EC]">Cancel</button>
          <button type="submit" disabled={submitting} className="cursor-pointer rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105 disabled:opacity-60">
            {submitting ? 'Registering...' : 'Register Supplier'}
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}
