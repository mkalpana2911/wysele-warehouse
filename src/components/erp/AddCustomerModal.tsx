'use client';

import React, { useState } from 'react';
import { Building2, Landmark, MapPin, Plus, ShieldCheck } from 'lucide-react';
import type { ErpCustomer } from '../../types/erpModules';
import { ModalOverlay } from '../common/ModalOverlay';

const PAYMENT_TERMS: Array<NonNullable<ErpCustomer['paymentTerms']>> = [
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

export function AddCustomerModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (c: Omit<ErpCustomer, 'id' | 'outstandingBalance'>) => void;
}) {
  const [businessName, setBusinessName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [alternatePhone, setAlternatePhone] = useState('');
  const [website, setWebsite] = useState('');
  const [category, setCategory] = useState<'' | ErpCustomer['category']>('');
  const [gstNumber, setGstNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingAddress, setBillingAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [country, setCountry] = useState('');
  const [paymentTerms, setPaymentTerms] = useState<'' | NonNullable<ErpCustomer['paymentTerms']>>('');
  const [creditLimit, setCreditLimit] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<ErpCustomer['status']>('Active');
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setBusinessName(''); setName(''); setEmail(''); setPhone('');
    setAlternatePhone(''); setWebsite(''); setCategory(''); setGstNumber('');
    setPanNumber(''); setShippingAddress(''); setSameAsShipping(true);
    setBillingAddress(''); setCity(''); setState(''); setPincode('');
    setCountry(''); setPaymentTerms(''); setCreditLimit(''); setNotes('');
    setStatus('Active'); setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !name.trim() || !email.trim() || !phone.trim() || !category || !shippingAddress.trim()) {
      setError('Please fill in all required fields marked with *.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    onSubmit({
      businessName: businessName.trim(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      alternatePhone: alternatePhone.trim() || undefined,
      website: website.trim() || undefined,
      category,
      gstNumber: gstNumber.trim().toUpperCase(),
      panNumber: panNumber.trim().toUpperCase() || undefined,
      shippingAddress: shippingAddress.trim(),
      billingAddress: sameAsShipping ? shippingAddress.trim() : (billingAddress.trim() || shippingAddress.trim()),
      city: city.trim() || undefined,
      state: state.trim() || undefined,
      pincode: pincode.trim() || undefined,
      country: country.trim() || undefined,
      paymentTerms: paymentTerms || undefined,
      creditLimit: creditLimit.trim() !== '' && Number(creditLimit) >= 0 ? Number(creditLimit) : undefined,
      notes: notes.trim() || undefined,
      status,
    });
    resetForm();
    onClose();
  };

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      subtitle="Customer Management · CRM"
      title={
        <>
          <Building2 className="h-4 w-4 text-[#C89238]" />
          Add New Customer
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
            <label className={LABEL_CLS}>Business Name *<input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Enter company / store name" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Primary Contact Name *<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter contact person" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Work Email *<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="orders@customer.com" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Primary Phone *<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98000 00000" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Alternate Phone<input value={alternatePhone} onChange={(e) => setAlternatePhone(e.target.value)} placeholder="Optional backup phone" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Website<input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://customer.com" className={INPUT_CLS} /></label>
            <label className={`${LABEL_CLS} sm:col-span-2`}>
              Customer Category *
              <select value={category} onChange={(e) => setCategory(e.target.value as '' | ErpCustomer['category'])} className={INPUT_CLS}>
                <option value="">Select customer category</option>
                <option value="Enterprise">Enterprise</option>
                <option value="Wholesale">Wholesale</option>
                <option value="Retail">Retail</option>
              </select>
            </label>
          </div>
        </div>

        {/* Section 2: Tax & Legal */}
        <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C89238]" /> Tax &amp; Billing Identity
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={LABEL_CLS}>GST / Tax ID<input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} placeholder="e.g. 36AABCA1234M1Z5" className={`${INPUT_CLS} font-mono uppercase`} /></label>
            <label className={LABEL_CLS}>PAN Number<input value={panNumber} onChange={(e) => setPanNumber(e.target.value)} placeholder="e.g. AABCA1234M" className={`${INPUT_CLS} font-mono uppercase`} /></label>
          </div>
        </div>

        {/* Section 3: Addresses */}
        <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <MapPin className="h-3.5 w-3.5 text-[#C89238]" /> Shipping &amp; Billing Address
          </h4>
          <label className={LABEL_CLS}>Shipping / Delivery Address *<input value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} placeholder="Building, warehouse/store park, street" className={INPUT_CLS} /></label>
          <label className="flex cursor-pointer items-center gap-2 text-[11px] font-medium text-[#5C4A34]">
            <input type="checkbox" checked={sameAsShipping} onChange={(e) => setSameAsShipping(e.target.checked)} className="h-3.5 w-3.5 accent-[#C99A45]" />
            Billing address is same as shipping address
          </label>
          {!sameAsShipping && (
            <label className={LABEL_CLS}>Billing Address<input value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} placeholder="Registered billing street address" className={INPUT_CLS} /></label>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className={LABEL_CLS}>City<input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Enter city" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>State<input value={state} onChange={(e) => setState(e.target.value)} placeholder="Enter state" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>PIN Code<input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="6-digit PIN" className={INPUT_CLS} /></label>
            <label className={LABEL_CLS}>Country<input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Enter country" className={INPUT_CLS} /></label>
          </div>
        </div>

        {/* Section 4: Commercial Terms */}
        <div className="space-y-3 border-t border-[#EFE3CF] pt-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5439]">
            <Landmark className="h-3.5 w-3.5 text-[#C89238]" /> Commercial Terms &amp; Notes
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={LABEL_CLS}>
              Payment Terms
              <select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value as '' | NonNullable<ErpCustomer['paymentTerms']>)} className={INPUT_CLS}>
                <option value="">Select payment terms</option>
                {PAYMENT_TERMS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className={LABEL_CLS}>Credit Limit (₹)<input type="number" min={0} value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} placeholder="Optional limit" className={`${INPUT_CLS} tabular-nums`} /></label>
          </div>
          <label className={LABEL_CLS}>Delivery / Account Notes<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Receiving dock timings, preferred carrier, special instructions..." className={`${INPUT_CLS} resize-none`} /></label>
          <div className="flex items-center justify-between rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] px-3.5 py-2.5">
            <span className="font-semibold text-[#4A321F]">Account Status</span>
            <div className="inline-flex rounded-lg border border-[#DECBB0] bg-white p-0.5">
              {(['Active', 'Inactive'] as const).map((s) => (
                <button key={s} type="button" onClick={() => setStatus(s)} className={`cursor-pointer rounded-md px-3 py-1 text-[11px] font-bold ${status === s ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A] hover:bg-[#FBF6EC]">Cancel</button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105">
            <Plus className="h-3.5 w-3.5" /> Save Customer
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}
