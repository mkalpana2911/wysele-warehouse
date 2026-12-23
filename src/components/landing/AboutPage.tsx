'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Headphones,
  Layers,
  Lock,
  ShieldCheck,
  Users,
  Warehouse,
} from 'lucide-react';
import { PublicFooter } from './PublicFooter';
import { PublicNavHeader } from './PublicNavHeader';
import {
  AnimatedCounter,
  InteractiveCard,
  RevealSection,
  SubpageCtaBanner,
} from './SubpageMotion';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

const STAKEHOLDERS = [
  {
    id: 'owners',
    icon: Building2,
    title: 'Multi-City Warehouse Owners',
    tagline: 'Total visibility across hubs, revenue, staff & compliance.',
    image: '/images/wareflow-hero-warehouse.jpg',
    points: [
      'Add and monitor unlimited regional hubs from one workspace',
      'Control employee permissions per module with custom RBAC',
      'Track storage utilization, operational expenses & billing',
    ],
  },
  {
    id: 'managers',
    icon: Warehouse,
    title: 'Floor Managers & Inventory Teams',
    tagline: 'Real-time dock-to-bin execution with zero spreadsheet lag.',
    image: '/images/wareflow-packing-station.jpg',
    points: [
      'Zone → Rack → Shelf → Bin capacity mapping & heatmaps',
      'Guided inward GRN, putaway, packing & dispatch lines',
      'Automated low-stock, batch & FEFO expiry alerts',
    ],
  },
  {
    id: 'auditors',
    icon: Users,
    title: 'Auditors & B2B Customers',
    tagline: 'Independent verification & self-serve order transparency.',
    image: '/images/wareflow-dispatch-bay.jpg',
    points: [
      'Independent read-only audit sessions & discrepancy workflows',
      'Self-serve customer portal for live orders & dispatch tracking',
      'Immutable audit trail covering every stock movement',
    ],
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const [activeStakeholder, setActiveStakeholder] = useState(0);
  const [selectedPillar, setSelectedPillar] = useState<number>(0);
  const currentGroup = STAKEHOLDERS[activeStakeholder];

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF6ED] text-[#493722]">
      <PublicNavHeader activePage="about" onNavigate={onNavigate} />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Hero Banner */}
        <RevealSection>
          <section className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-[0_14px_40px_-18px_rgba(73,55,34,0.16)] lg:grid-cols-12 lg:p-10">
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C98E] bg-[#FAF3E6] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8A611E]">
                <Layers className="h-3.5 w-3.5 text-[#C99A45]" />
                About WareFlow SaaS
              </span>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#493722] sm:text-4xl lg:text-[40px]">
                Software Support &amp; Control Built Exclusively for{' '}
                <span className="text-[#C99A45]">Warehouse Owners</span>
              </h1>
              <p className="text-sm leading-relaxed text-[#6B5D4D] sm:text-[15px]">
                WareFlow is a pure B2B cloud SaaS product designed to help independent warehouse
                owners, regional distribution centers, and 3PL logistics operators run every rack,
                packing station, staff shift, and outbound dispatch from one unified web application.
              </p>
              <p className="text-sm leading-relaxed text-[#6B5D4D]">
                Instead of wrestling with disconnected Excel sheets or waiting 6 months for expensive
                on-premise ERP deployments, warehouse owners launch their isolated WareFlow tenant in
                under 5 minutes — backed by 24/7 cloud software support, continuous updates, and
                role-based portals for every team member.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/register')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C99A45] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-[#B48534] hover:shadow-lg"
                >
                  Register Your Workspace <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/pricing')}
                  className="cursor-pointer rounded-xl border border-[#DECBB0] bg-[#FBF6ED] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#493722] transition hover:bg-[#EFE2CC]"
                >
                  View Pricing Plans
                </button>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] shadow-sm">
                <img
                  src="/images/wareflow-hero-poster.jpg"
                  alt="WareFlow high-bay storage racks and cloud warehouse platform"
                  className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] p-3.5 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A634A]">
                    Cloud Uptime
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[#493722]">
                    <AnimatedCounter target={99.95} decimals={2} suffix="%" />
                  </p>
                </div>
                <div className="rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] p-3.5 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A634A]">
                    Onboarding
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[#C99A45]">
                    &lt; <AnimatedCounter target={5} suffix=" Mins" />
                  </p>
                </div>
                <div className="rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] p-3.5 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A634A]">
                    Data Isolation
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[#5C6F54]">
                    <AnimatedCounter target={100} suffix="%" />
                  </p>
                </div>
              </div>
            </div>
          </section>
        </RevealSection>

        {/* Core Pillars */}
        <RevealSection delay={0.05}>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Headphones,
                title: '24/7 SaaS Software Support',
                desc: 'Direct ticket support, guided rack & SKU setup, and zero-downtime cloud upgrades for every tenant.',
              },
              {
                icon: Lock,
                title: 'Multi-Tenant Isolation',
                desc: 'Each warehouse owner receives an isolated cloud workspace for stock, staff, finances, and audits.',
              },
              {
                icon: ShieldCheck,
                title: 'Atomic Ledger Accuracy',
                desc: 'Every stock reservation, putaway, picking task, and dispatch is backed by immutable audit logs.',
              },
              {
                icon: Clock,
                title: 'Zero Server Maintenance',
                desc: '100% browser-based SaaS — no local servers, IT hires, or manual database backups needed.',
              },
            ].map((pillar, idx) => {
              const Icon = pillar.icon;
              const isSelected = selectedPillar === idx;
              return (
                <InteractiveCard
                  key={pillar.title}
                  selected={isSelected}
                  onClick={() => setSelectedPillar(idx)}
                  className="group p-6"
                >
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-[#E5C98E]/60 transition ${
                      isSelected
                        ? 'bg-[#C99A45] text-white'
                        : 'bg-[#FAF3E6] text-[#C99A45] group-hover:bg-[#C99A45] group-hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-base font-bold text-[#493722]">{pillar.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B5D4D]">{pillar.desc}</p>
                </InteractiveCard>
              );
            })}
          </section>
        </RevealSection>

        {/* Interactive Stakeholder Showcase */}
        <RevealSection delay={0.08}>
          <section className="rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-xs lg:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C99A45]">
                  Designed For Every Stakeholder
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#493722]">
                  One SaaS Product Supporting Your Entire Operation
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-1 text-xs">
                {STAKEHOLDERS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStakeholder(idx)}
                    className={`cursor-pointer rounded-lg px-3.5 py-2 font-semibold transition ${
                      activeStakeholder === idx
                        ? 'bg-[#2B1E12] text-[#FCE8B3] shadow-2xs'
                        : 'text-[#6B5D4D] hover:text-[#493722]'
                    }`}
                  >
                    {s.title.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#EFE3CF] bg-[#FBF6ED] p-5 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C99A45] text-white">
                    <currentGroup.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#2B1E12]">{currentGroup.title}</h3>
                    <p className="text-xs text-[#7A634A]">{currentGroup.tagline}</p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-xs text-[#493722]">
                  {currentGroup.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 rounded-xl border border-[#EDE3D4] bg-white px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5C6F54]" />
                      <span className="font-medium">{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#EDE3D4] lg:col-span-5">
                <img
                  src={currentGroup.image}
                  alt={currentGroup.title}
                  className="h-60 w-full object-cover transition duration-500"
                />
              </div>
            </div>
          </section>
        </RevealSection>

        <SubpageCtaBanner
          title="Ready to modernize your warehouse operations?"
          subtitle="Launch your isolated warehouse owner workspace in minutes or compare WareFlow against legacy ERPs and spreadsheets."
          primaryLabel="Register Workspace"
          secondaryLabel="Compare Tools"
          secondaryPath="/compare"
          onNavigate={onNavigate}
        />
      </main>

      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}
