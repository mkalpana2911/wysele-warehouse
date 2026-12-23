'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Headphones,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PLAN_PRICING } from '../../data/mockSaasData';
import type { SubscriptionPlan } from '../../types/saas';
import { PublicFooter } from './PublicFooter';
import { PublicNavHeader } from './PublicNavHeader';
import { InteractiveCard, RevealSection, SubpageCtaBanner } from './SubpageMotion';

interface PricingPageProps {
  onNavigate: (path: string) => void;
}

const PRICING_PLANS: Array<{
  id: SubscriptionPlan;
  name: string;
  tagline: string;
  popular?: boolean;
  features: string[];
}> = [
  {
    id: 'Starter',
    name: 'Starter Hub',
    tagline: 'Ideal for single-city warehouse owners digitizing racks & packing.',
    features: [
      PLAN_PRICING.Starter.maxWarehouses,
      PLAN_PRICING.Starter.maxEmployees,
      'Zone → Rack → Shelf → Bin storage mapping',
      'Inward GRN, packing & dispatch tracking',
      'Email & ticket SaaS software support',
    ],
  },
  {
    id: 'Growth',
    name: 'Growth Network',
    tagline: 'Built for multi-hub warehouse operators scaling daily order volume.',
    popular: true,
    features: [
      PLAN_PRICING.Growth.maxWarehouses,
      PLAN_PRICING.Growth.maxEmployees,
      'Custom RBAC permission matrix per role',
      'Atomic stock reservations & inter-hub transfers',
      '24/7 priority SaaS software support',
    ],
  },
  {
    id: 'Enterprise',
    name: 'Enterprise 3PL',
    tagline: 'Complete multi-tenant suite for regional 3PL & logistics networks.',
    features: [
      PLAN_PRICING.Enterprise.maxWarehouses,
      PLAN_PRICING.Enterprise.maxEmployees,
      'Dedicated Auditor portal & compliance logs',
      'Real-time SSE event stream & API access',
      'Dedicated onboarding engineer & 99.95% SLA',
    ],
  },
];

const FAQS = [
  {
    q: 'Is server hosting and software support included in the monthly price?',
    a: 'Yes. WareFlow is a 100% cloud-hosted SaaS product. Hosting, automatic updates, backups, and 24/7 software support are all included.',
  },
  {
    q: 'Can I add more warehouses or staff later?',
    a: 'Yes, you can upgrade between Starter, Growth, and Enterprise at any time without losing inventory, order history, or audit logs.',
  },
  {
    q: 'How fast can our warehouse team go live?',
    a: 'You can register your workspace and create your first warehouse hub in under 5 minutes using the Register page.',
  },
];

export function PricingPage({ onNavigate }: PricingPageProps) {
  const [annual, setAnnual] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('Growth');
  const [hubCount, setHubCount] = useState(2);
  const [staffCount, setStaffCount] = useState(18);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const recommendedPlan: SubscriptionPlan =
    hubCount > 5 || staffCount > 50
      ? 'Enterprise'
      : hubCount > 1 || staffCount > 15
        ? 'Growth'
        : 'Starter';

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF6ED] text-[#493722]">
      <PublicNavHeader activePage="pricing" onNavigate={onNavigate} />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Header + Billing Switch */}
        <RevealSection>
          <section className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-[0_14px_40px_-18px_rgba(73,55,34,0.16)] lg:p-10">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C98E] bg-[#FAF3E6] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8A611E]">
                <Sparkles className="h-3.5 w-3.5 text-[#C99A45]" />
                Transparent SaaS Pricing
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#493722] sm:text-4xl">
                Predictable Plans for{' '}
                <span className="text-[#C99A45]">Warehouse Owners</span>
              </h1>
              <p className="text-sm leading-relaxed text-[#6B5D4D]">
                Choose the plan that fits your warehouse network today and scale seamlessly as you
                add hubs, racks, and staff.
              </p>
            </div>

            <div className="inline-flex items-center rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] p-1.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`cursor-pointer rounded-xl px-4 py-2 transition ${
                  !annual ? 'bg-[#2B1E12] text-[#FCE8B3] shadow-xs' : 'text-[#6B5D4D]'
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 transition ${
                  annual ? 'bg-[#2B1E12] text-[#FCE8B3] shadow-xs' : 'text-[#6B5D4D]'
                }`}
              >
                <span>Annual</span>
                <span className="rounded-full bg-[#C99A45] px-2 py-0.5 text-[10px] text-white">
                  Save 15%
                </span>
              </button>
            </div>
          </section>
        </RevealSection>

        {/* Plan Cards */}
        <RevealSection delay={0.05}>
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PRICING_PLANS.map((plan) => {
              const meta = PLAN_PRICING[plan.id];
              const monthly = annual
                ? Math.round(meta.monthlyPrice * 0.85)
                : meta.monthlyPrice;
              return (
                <InteractiveCard
                  key={plan.id}
                  selected={selectedPlan === plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className="flex flex-col justify-between rounded-3xl p-7"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#EFE2CC] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#493722]">
                        {meta.badge}
                      </span>
                      {plan.popular && (
                        <span className="rounded-full bg-[#C99A45] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                          Most Popular
                        </span>
                      )}
                    </div>

                    <div>
                      <h2 className="text-xl font-bold text-[#493722]">{plan.name}</h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#6B5D4D]">{plan.tagline}</p>
                    </div>

                    <div className="border-y border-[#EDE3D4] py-4">
                      <span className="text-4xl font-extrabold tabular-nums text-[#493722]">
                        ₹{monthly.toLocaleString()}
                      </span>
                      <span className="text-xs font-medium text-[#6B5D4D]">
                        {' '}
                        / month {annual ? '(billed annually)' : ''}
                      </span>
                    </div>

                    <ul className="space-y-2.5">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs text-[#493722]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5C6F54]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate(`/register?plan=${plan.id}`);
                    }}
                    className={`mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold uppercase tracking-wider transition ${
                      selectedPlan === plan.id || plan.popular
                        ? 'bg-[#C99A45] text-white shadow-md hover:bg-[#B48534]'
                        : 'border border-[#DECBB0] bg-[#FBF6ED] text-[#493722] hover:bg-[#EFE2CC]'
                    }`}
                  >
                    <span>Start with {plan.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </InteractiveCard>
              );
            })}
          </section>
        </RevealSection>

        {/* Interactive Plan Sizing Helper */}
        <RevealSection delay={0.07}>
          <section className="grid grid-cols-1 items-center gap-6 rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-xs lg:grid-cols-12 lg:p-8">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#C99A45]">
                Interactive Plan Sizing
              </p>
              <h2 className="text-xl font-bold text-[#493722]">
                Estimate the Right Plan for Your Network
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] p-4">
                  <div className="flex justify-between text-xs font-bold text-[#493722]">
                    <span>Warehouses</span>
                    <span className="text-[#C99A45]">{hubCount} Hubs</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={hubCount}
                    onChange={(e) => setHubCount(Number(e.target.value))}
                    className="mt-3 w-full accent-[#C99A45]"
                  />
                </div>
                <div className="rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] p-4">
                  <div className="flex justify-between text-xs font-bold text-[#493722]">
                    <span>Warehouse Staff</span>
                    <span className="text-[#C99A45]">{staffCount} Users</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    value={staffCount}
                    onChange={(e) => setStaffCount(Number(e.target.value))}
                    className="mt-3 w-full accent-[#C99A45]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5C98E] bg-[#FAF3E6] p-5 lg:col-span-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A611E]">
                  Recommended Plan
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#2B1E12]">
                  {recommendedPlan} Plan
                </p>
                <p className="mt-1 text-xs text-[#6B5D4D]">
                  Sized for {hubCount} warehouse{hubCount > 1 ? 's' : ''} and {staffCount} team members.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(`/register?plan=${recommendedPlan}`)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2B1E12] px-4 py-2.5 text-xs font-bold text-[#FCE8B3] transition hover:brightness-110"
              >
                <span>Onboard with {recommendedPlan}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>
        </RevealSection>

        {/* Included Support & Accordion FAQ */}
        <RevealSection delay={0.09}>
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-xs lg:col-span-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF3E6] text-[#C99A45]">
                  <Headphones className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-[#493722]">Included in Every SaaS Plan</h2>
              </div>
              <ul className="space-y-3 text-xs text-[#6B5D4D]">
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#5C6F54]" />
                  <span>Isolated tenant workspace &amp; encrypted session security</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5C6F54]" />
                  <span>Dedicated SaaS software support &amp; onboarding assistance</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5C6F54]" />
                  <span>Continuous feature releases with zero downtime</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => onNavigate('/compare')}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#C99A45] hover:underline"
              >
                Compare WareFlow vs. Market Alternatives <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-4 rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-xs lg:col-span-7">
              <h2 className="text-lg font-bold text-[#493722]">Frequently Asked Questions</h2>
              <div className="space-y-2.5">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] transition"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left text-xs font-bold text-[#493722]"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#C99A45] transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="border-t border-[#EDE3D4] px-4 py-3 text-xs leading-relaxed text-[#6B5D4D]">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </RevealSection>

        <SubpageCtaBanner
          title="Get started with zero server setup"
          subtitle="Pick any plan during onboarding and upgrade seamlessly as your warehouse volume grows."
          secondaryLabel="Explore Modules"
          secondaryPath="/modules"
          onNavigate={onNavigate}
        />
      </main>

      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}
