'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Boxes,
  ShieldCheck,
  Warehouse,
} from 'lucide-react';
import { calculateContractBilling } from '../../utils/billingCalculator';
import {
  sanitizeRegistrationField,
  validateRegistrationStep1,
  type RegistrationStep1Values,
} from '../../utils/registrationValidation';
import type { SubscriptionPlan, TenantAccount } from '../../types/saas';
import { RegisterStep1, RegisterSubmittedCard } from './RegisterStep1';
import {
  AGREEMENT_VERSION,
  RegisterAgreementModal,
  RegisterStep2,
} from './RegisterStep2';

interface RegisterPageProps {
  initialPlan?: SubscriptionPlan;
  onNavigate: (path: string) => void;
  onRegisterComplete?: (user: never, rememberMe: boolean) => void;
}

const PROMO_BENEFITS = [
  {
    icon: Boxes,
    title: 'Real-Time Stock & Order Control',
    desc: 'Track inventory, reservations, and dispatches across every hub.',
  },
  {
    icon: ShieldCheck,
    title: 'Strict Multi-Tenant Isolation',
    desc: 'Dedicated workspace with role-based permissions and audit logs.',
  },
  {
    icon: Warehouse,
    title: 'Fast Onboarding & Smart Billing',
    desc: 'Launch zones, racks, and teams in minutes with transparent plans.',
  },
];

const DEFAULT_ATTESTATION_PROOF =
  'data:text/plain;base64,V2FyZUZsb3cgT25ib2FyZGluZyBBdHRlc3RhdGlvbg==';

export function RegisterPage({
  initialPlan = 'Growth',
  onNavigate,
}: RegisterPageProps) {
  const [step, setStep] = React.useState<1 | 2>(1);
  const [form1, setForm1] = React.useState<RegistrationStep1Values>({
    businessName: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    businessAddress: '',
    password: '',
    confirmPassword: '',
    registrationNumber: '',
    panNumber: '',
  });

  const [plan, setPlan] = React.useState<SubscriptionPlan>(initialPlan);
  const [contractMonths, setContractMonths] = React.useState<number>(12);
  const [agreementAccepted, setAgreementAccepted] = React.useState(false);
  const [showAgreementModal, setShowAgreementModal] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submittedTenant, setSubmittedTenant] =
    React.useState<TenantAccount | null>(null);

  const billing = calculateContractBilling(plan, 1, undefined, contractMonths);
  const step1Valid = validateRegistrationStep1(form1) === null;

  const handleGoStep2 = () => {
    setError(null);
    const validationError = validateRegistrationStep1(form1);
    if (validationError) {
      setError(validationError);
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!agreementAccepted) {
      setError(
        'Please accept the WareFlow Terms & Conditions before submitting.'
      );
      return;
    }
    setIsSubmitting(true);
    try {
      const bizName = form1.businessName.trim();
      const res = await fetch('/api/saas/tenants', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          businessName: bizName,
          ownerName: form1.ownerName.trim(),
          ownerEmail: form1.ownerEmail.trim().toLowerCase(),
          ownerPhone: form1.ownerPhone.trim(),
          password: form1.password,
          panNumber: form1.panNumber.trim() || undefined,
          registrationNumber: form1.registrationNumber.trim() || undefined,
          businessAddress: form1.businessAddress.trim() || undefined,
          warehouseName: `${bizName} Primary Hub`,
          warehouseCity: 'Hyderabad',
          warehouseState: 'Telangana',
          country: 'India',
          capacityUnits: 5000,
          plan,
          contractYears: billing.contractYears,
          contractMonths,
          autoApprove: false,
          isPublicRegistration: true,
          agreementAccepted: true,
          agreementVersion: AGREEMENT_VERSION,
          addressProofType: 'Self-Attested Registration',
          addressProofFileName: 'self-attested-registration.txt',
          addressProofDataUrl: DEFAULT_ATTESTATION_PROOF,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        tenants?: TenantAccount[];
      };
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error || 'Could not submit warehouse onboarding request.'
        );
      }
      setSubmittedTenant(data.tenants?.[0] ?? null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Submission failed. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#1C140C] text-[#493722]">
      <main className="relative flex flex-1 overflow-hidden">
        {/* Full-Height Bright Warehouse Background & Warm Gradient Overlay */}
        <img
          src="/images/wareflow-hero-warehouse.jpg"
          alt="Modern WareFlow warehouse operations"
          className="absolute inset-0 h-full w-full object-cover brightness-110 contrast-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#2B1D0E]/78 via-[#2B1D0E]/44 to-[#1C140C]/28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#1C140C]/12 backdrop-blur-[1.5px]"
        />

        <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-6">
          {/* Left-Side Full-Height Promotional Section */}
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
                    Warehouse SaaS Platform
                  </p>
                </div>
              </button>

              <div className="space-y-3">
                <span className="inline-flex rounded-full border border-[#E5C98E]/35 bg-[#C99A45]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E5C98E]">
                  Workspace Onboarding
                </span>
                <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
                  Manage Your Warehouse Smarter
                </h1>
                <p className="max-w-md text-sm leading-relaxed text-[#E7DAC7]">
                  Unify multi-warehouse inventory, order fulfillment, and team
                  operations in one secure cloud workspace built for scale.
                </p>
              </div>

              <div className="space-y-3.5 pt-2">
                {PROMO_BENEFITS.map((item) => {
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
              <p className="text-xs text-[#C8B8A2]">
                Trusted by growing fulfillment hubs and enterprise logistics teams.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-[#140E08]/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-[#140E08]/80"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#E5C98E]" />
                <span>Back to Home</span>
              </button>
            </div>
          </aside>

          {/* Centered Registration Popup Card */}
          <div className="flex items-center justify-center lg:col-span-7">
            <motion.section
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              aria-label="Workspace registration form"
              className="wf-scroll w-full max-w-xl rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-[0_24px_60px_-15px_rgba(20,14,8,0.45)] sm:p-7 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto"
            >
              {submittedTenant ? (
                <RegisterSubmittedCard
                  submittedTenant={submittedTenant}
                  contractYears={billing.contractYears}
                  onNavigate={onNavigate}
                />
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Card Header & Progress Indicator */}
                  <div className="space-y-3.5 border-b border-[#EDE3D4] pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex rounded-full bg-[#FAF3E6] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B48534] ring-1 ring-[#E5C98E]/60">
                        Step {step} of 2
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setStep(1);
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                            step === 1
                              ? 'bg-[#C99A45] text-white'
                              : 'bg-[#E7F0E4] text-[#5C6F54]'
                          }`}
                        >
                          <span>{step === 1 ? '1' : '✓'}</span>
                          <span>Business</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (step1Valid) handleGoStep2();
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                            step === 2
                              ? 'bg-[#C99A45] text-white'
                              : 'bg-[#FBF6ED] text-[#887A68]'
                          }`}
                        >
                          <span>2</span>
                          <span>Plan &amp; Terms</span>
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F3EAD9]">
                      <div
                        className="h-full rounded-full bg-[#C99A45] transition-all duration-300"
                        style={{ width: step === 1 ? '50%' : '100%' }}
                      />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold tracking-tight text-[#493722] sm:text-2xl">
                        {step === 1
                          ? 'Create Your Warehouse Workspace'
                          : 'Select Your Plan & Confirm'}
                      </h2>
                      <p className="mt-1 text-xs text-[#6B5D4D] sm:text-sm">
                        {step === 1
                          ? 'Enter your business and owner details to get started.'
                          : 'Choose a subscription plan and accept the terms to finish.'}
                      </p>
                    </div>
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

                  {step === 1 ? (
                    <RegisterStep1
                      values={form1}
                      onChange={(key, value) => {
                        const clean = sanitizeRegistrationField(key, value);
                        setForm1((prev) => ({ ...prev, [key]: clean }));
                        if (error) setError(null);
                      }}
                      onNext={handleGoStep2}
                    />
                  ) : (
                    <RegisterStep2
                      plan={plan}
                      onPlanChange={setPlan}
                      contractMonths={contractMonths}
                      onContractMonthsChange={setContractMonths}
                      billing={billing}
                      agreementAccepted={agreementAccepted}
                      onAgreementAcceptedChange={setAgreementAccepted}
                      onOpenAgreementModal={() => setShowAgreementModal(true)}
                      isSubmitting={isSubmitting}
                      onBack={() => {
                        setError(null);
                        setStep(1);
                      }}
                    />
                  )}

                  <p className="pt-1 text-center text-xs text-[#6B5D4D]">
                    Already have a workspace?{' '}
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
                      onClick={() => onNavigate('/register/customer')}
                      className="cursor-pointer font-bold text-[#493722] hover:underline"
                    >
                      Customer Registration
                    </button>
                  </p>
                </form>
              )}
            </motion.section>
          </div>
        </div>
      </main>

      <RegisterAgreementModal
        open={showAgreementModal}
        onClose={() => setShowAgreementModal(false)}
        onAccept={() => {
          setAgreementAccepted(true);
          setShowAgreementModal(false);
        }}
        plan={plan}
        billing={billing}
      />
    </div>
  );
}
