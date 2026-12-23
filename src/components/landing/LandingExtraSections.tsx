'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  HelpCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { PLAN_PRICING } from '../../data/mockSaasData';
import type { SubscriptionPlan } from '../../types/saas';
import { LANDING_FAQS, USER_ROLES } from './landingData';

const PLAN_LIST: Array<{
  id: SubscriptionPlan;
  featured?: boolean;
  subtitle: string;
  features: string[];
}> = [
  {
    id: 'Starter',
    subtitle: 'Ideal for single-hub growing teams',
    features: [
      'Real-time Zone, Rack & Bin tracking',
      'Role-based access & audit trail',
      'Email & ticket support',
    ],
  },
  {
    id: 'Growth',
    featured: true,
    subtitle: 'Best for multi-warehouse scaling brands',
    features: [
      'Inter-warehouse stock transfers',
      'Guided pick, pack & dispatch workflows',
      'Priority 24/7 SaaS support',
    ],
  },
  {
    id: 'Enterprise',
    subtitle: 'Built for high-volume 3PL & enterprise networks',
    features: [
      'Unlimited hubs, teams & custom roles',
      'Dedicated tenant isolation & SLA',
      'Custom integrations & onboarding',
    ],
  },
];

export function LandingExtraSections({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <>
      {/* USER ROLES */}
      <section
        id="roles"
        className="border-t border-[#EDE3D4] bg-white py-16"
      >
        <div className="mx-auto w-full max-w-[1440px] space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF3E6] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#C99A45] ring-1 ring-[#E5C98E]/60">
              <Users className="h-3.5 w-3.5" /> Role-Based Portals
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#493722] sm:text-3xl">
              Tailored Workspaces for Every Warehouse Role
            </h2>
            <p className="text-xs leading-relaxed text-[#6B5D4D] sm:text-sm">
              Every team member sees only the tools, hubs, and actions their
              role permits.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {USER_ROLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="group rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED]/65 p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[#C99A45]/70 hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FAF3E6] text-[#C99A45] ring-1 ring-[#E5C98E]/50 transition group-hover:bg-[#C99A45] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8C6321] ring-1 ring-[#EDE3D4]">
                      {item.scope}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#493722]">
                    {item.role}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B5D4D]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section
        id="pricing"
        className="mx-auto w-full max-w-[1440px] space-y-10 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF3E6] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#C99A45] ring-1 ring-[#E5C98E]/60">
            <Sparkles className="h-3.5 w-3.5" /> Transparent Pricing
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-[#493722] sm:text-3xl">
            Predictable Plans That Scale With Your Hubs
          </h2>
          <p className="text-xs leading-relaxed text-[#6B5D4D] sm:text-sm">
            No hidden server fees. Start with one hub and expand seamlessly.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
          {PLAN_LIST.map((entry) => {
            const p = PLAN_PRICING[entry.id];
            return (
              <div
                key={entry.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition duration-200 hover:-translate-y-0.5 ${
                  entry.featured
                    ? 'border-[#C99A45] bg-white shadow-lg ring-2 ring-[#C99A45]/20'
                    : 'border-[#EDE3D4] bg-white shadow-xs hover:border-[#C99A45]/60 hover:shadow-md'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#493722]">
                      {entry.id}
                    </h3>
                    {entry.featured && (
                      <span className="rounded-full bg-[#FAF3E6] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B48534] ring-1 ring-[#E5C98E]">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6B5D4D]">{entry.subtitle}</p>
                  <div className="flex items-baseline gap-1 border-y border-[#EDE3D4] py-3">
                    <span className="text-2xl font-extrabold text-[#493722] tabular-nums">
                      ₹{p.monthlyPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-medium text-[#887A68]">
                      /month
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-[#493722]">
                    <li className="flex items-center gap-2 font-semibold text-[#C99A45]">
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {p.maxWarehouses} · {p.maxEmployees}
                      </span>
                    </li>
                    {entry.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#829779]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/register?plan=${entry.id}`)}
                  className={`sf-btn mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold ${
                    entry.featured
                      ? 'bg-[#C99A45] text-white shadow-sm hover:bg-[#B48534]'
                      : 'border border-[#EDE3D4] bg-[#FBF6ED] text-[#493722] hover:border-[#C99A45] hover:bg-[#FAF3E6]'
                  }`}
                >
                  <span>Choose {entry.id}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="border-t border-[#EDE3D4] bg-white py-16"
      >
        <div className="mx-auto w-full max-w-3xl space-y-8 px-4 sm:px-6">
          <div className="space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF3E6] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#C99A45] ring-1 ring-[#E5C98E]/60">
              <HelpCircle className="h-3.5 w-3.5" /> Frequently Asked Questions
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#493722] sm:text-3xl">
              Answers Before You Onboard
            </h2>
          </div>

          <div className="divide-y divide-[#EDE3D4] rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED]/50 px-5 shadow-xs">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <button
                  key={item.q}
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full cursor-pointer py-4 text-left"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`text-sm font-bold transition ${
                        isOpen ? 'text-[#C99A45]' : 'text-[#493722]'
                      }`}
                    >
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#C99A45] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                  {isOpen && (
                    <p className="mt-2 text-xs leading-relaxed text-[#6B5D4D]">
                      {item.a}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
