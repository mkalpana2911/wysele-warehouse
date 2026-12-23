'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  PackageCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';

interface CustomerRegisterPageProps {
  onNavigate: (path: string) => void;
}

const INPUT_CLS =
  'h-11 w-full rounded-xl border border-[#E6DAC8] bg-[#FBF6ED]/50 px-3.5 text-xs text-[#493722] placeholder:text-[#9A8B79] outline-none transition hover:border-[#D6B779] focus:border-[#C99A45] focus:bg-white focus:ring-2 focus:ring-[#C99A45]/15';

const CUSTOMER_BENEFITS = [
  {
    icon: ShoppingBag,
    title: 'Browse Live Inventory',
    desc: 'Check real-time stock availability and place orders instantly.',
  },
  {
    icon: PackageCheck,
    title: 'Automated Reservations',
    desc: 'Orders reserve warehouse stock immediately with zero oversells.',
  },
  {
    icon: Truck,
    title: 'Live Shipment Tracking',
    desc: 'Follow packing, dispatch, and delivery milestones end-to-end.',
  },
];

export function CustomerRegisterPage({ onNavigate }: CustomerRegisterPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) {
      setError('Full Name is required (min 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^(?:\+91[\s-]?)?[6-9][0-9]{9}$/.test(phone.trim().replace(/\s+/g, ''))) {
      setError('Mobile Number must be a valid 10-digit number starting with 6–9.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/saas/auth/register-customer', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          companyName: companyName.trim() || undefined,
          city: city.trim() || undefined,
          password,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        customer?: { email: string };
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Customer registration failed.');
      }
      setCreatedEmail(data.customer?.email ?? email.trim().toLowerCase());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Registration failed. Try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#1C140C] text-[#493722]">
      <main className="relative flex flex-1 overflow-hidden">
        <img
          src="/images/wareflow-hero-warehouse.jpg"
          alt="WareFlow fulfillment center"
          className="absolute inset-0 h-full w-full object-cover brightness-110"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#2B1D0E]/82 via-[#2B1D0E]/48 to-[#1C140C]/35"
        />

        <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-10">
          <aside className="flex flex-col justify-between gap-8 text-white lg:col-span-5 lg:min-h-[calc(100vh-3rem)] lg:py-4">
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex cursor-pointer items-center gap-3 text-left"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C99A45] text-base font-bold text-white shadow-md">
                  W
                </div>
                <div>
                  <p className="text-lg font-bold leading-none tracking-tight text-white">
                    WareFlow
                  </p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[#E5C98E]">
                    Customer Portal
                  </p>
                </div>
              </button>

              <div className="space-y-3">
                <span className="inline-flex rounded-full border border-[#E5C98E]/35 bg-[#C99A45]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E5C98E]">
                  Customer Sign Up
                </span>
                <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
                  Order Smarter, Track Every Dispatch
                </h1>
                <p className="max-w-md text-sm leading-relaxed text-[#E7DAC7]">
                  Create your customer account to browse catalogue stock, manage
                  orders, and track warehouse shipments in real time.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {CUSTOMER_BENEFITS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-[#140E08]/45 p-3.5 backdrop-blur-sm"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C99A45]/20 text-[#E5C98E]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-white sm:text-sm">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#D6C5AB]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hidden items-center justify-between gap-4 lg:flex">
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="cursor-pointer text-xs font-semibold text-[#E5C98E] hover:underline"
              >
                Registering a Warehouse Company instead? →
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-[#140E08]/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#140E08]/80"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#E5C98E]" />
                <span>Back to Home</span>
              </button>
            </div>
          </aside>

          <div className="flex items-center justify-center lg:col-span-7">
            <motion.section
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.26, ease: 'easeOut' }}
              className="wf-scroll w-full max-w-lg rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-[0_24px_60px_-15px_rgba(20,14,8,0.45)] sm:p-8"
            >
              {createdEmail ? (
                <div className="space-y-5 rounded-2xl border border-[#E5C98E] bg-[#FAF3E6] p-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E7F0E4] text-[#5C6F54]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#493722]">
                      Customer Account Ready
                    </h2>
                    <p className="mt-1.5 text-xs text-[#6B5D4D]">
                      Your account <strong className="text-[#493722]">{createdEmail}</strong>{' '}
                      is active. Sign in through the WareFlow login page to access your Customer Portal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/login')}
                    className="w-full cursor-pointer rounded-xl bg-[#C99A45] py-3 text-xs font-bold text-white transition hover:bg-[#B48534]"
                  >
                    Go to Log In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="border-b border-[#EDE3D4] pb-4">
                    <span className="inline-flex rounded-full bg-[#FAF3E6] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#B48534] ring-1 ring-[#E5C98E]/60">
                      Customer Registration
                    </span>
                    <h2 className="mt-2 text-2xl font-bold text-[#493722]">
                      Create Customer Account
                    </h2>
                    <p className="mt-1 text-xs text-[#6B5D4D]">
                      Instant access for placing orders and tracking shipments.
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label htmlFor="cust-name" className="text-xs font-semibold text-[#493722]">
                        Full Name <span className="text-[#C99A45]">*</span>
                      </label>
                      <input
                        id="cust-name"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Priya Nair"
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="cust-phone" className="text-xs font-semibold text-[#493722]">
                        Mobile Number <span className="text-[#C99A45]">*</span>
                      </label>
                      <input
                        id="cust-phone"
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <label htmlFor="cust-email" className="text-xs font-semibold text-[#493722]">
                        Email Address <span className="text-[#C99A45]">*</span>
                      </label>
                      <input
                        id="cust-email"
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="cust-company" className="text-xs font-semibold text-[#493722]">
                        Company Name <span className="text-[10px] font-normal text-[#887A68]">(Optional)</span>
                      </label>
                      <input
                        id="cust-company"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Retail / Buyer Corp"
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="cust-city" className="text-xs font-semibold text-[#493722]">
                        Delivery City <span className="text-[10px] font-normal text-[#887A68]">(Optional)</span>
                      </label>
                      <input
                        id="cust-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Hyderabad"
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="cust-pass" className="text-xs font-semibold text-[#493722]">
                        Password <span className="text-[#C99A45]">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="cust-pass"
                          required
                          type={showPassword ? 'text' : 'password'}
                          minLength={8}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min 8 characters"
                          className={`${INPUT_CLS} pr-10`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#887A68]"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="cust-confirm" className="text-xs font-semibold text-[#493722]">
                        Confirm Password <span className="text-[#C99A45]">*</span>
                      </label>
                      <input
                        id="cust-confirm"
                        required
                        type={showPassword ? 'text' : 'password'}
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C99A45] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#B48534] disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Creating Account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Customer Account</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>

                  <p className="pt-1 text-center text-xs text-[#6B5D4D]">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('/login')}
                      className="cursor-pointer font-bold text-[#C99A45] hover:underline"
                    >
                      Log In
                    </button>
                    {' · '}
                    <button
                      type="button"
                      onClick={() => onNavigate('/register')}
                      className="cursor-pointer font-bold text-[#493722] hover:underline"
                    >
                      Company Onboarding
                    </button>
                  </p>
                </form>
              )}
            </motion.section>
          </div>
        </div>
      </main>
    </div>
  );
}
