'use client';

import React, { useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Layers, Minus } from 'lucide-react';
import { PublicFooter } from './PublicFooter';
import { PublicNavHeader } from './PublicNavHeader';
import {
  AnimatedCounter,
  InteractiveCard,
  RevealSection,
  SubpageCtaBanner,
} from './SubpageMotion';

interface ComparePageProps {
  onNavigate: (path: string) => void;
}

type CellMark = 'yes' | 'partial' | 'no' | string;
type CompareGroup = 'All' | 'Operations' | 'Security & Audit' | 'Cost & Setup';

const COMPARISON_ROWS: Array<{
  feature: string;
  group: Exclude<CompareGroup, 'All'>;
  wareflow: CellMark;
  spreadsheets: CellMark;
  legacyErp: CellMark;
  genericApps: CellMark;
}> = [
  {
    feature: 'Multi-Warehouse & Zone/Rack/Bin Mapping',
    group: 'Operations',
    wareflow: 'yes',
    spreadsheets: 'no',
    legacyErp: 'partial',
    genericApps: 'no',
  },
  {
    feature: 'Atomic Stock Reservation (Zero Overselling)',
    group: 'Operations',
    wareflow: 'yes',
    spreadsheets: 'no',
    legacyErp: 'partial',
    genericApps: 'partial',
  },
  {
    feature: 'Dedicated Role Portals (Owner, Manager, Auditor)',
    group: 'Security & Audit',
    wareflow: 'yes',
    spreadsheets: 'no',
    legacyErp: 'partial',
    genericApps: 'no',
  },
  {
    feature: 'Packing Line & Outbound Dispatch Stages',
    group: 'Operations',
    wareflow: 'yes',
    spreadsheets: 'no',
    legacyErp: 'yes',
    genericApps: 'partial',
  },
  {
    feature: '24/7 SaaS Software Support & Cloud Updates',
    group: 'Cost & Setup',
    wareflow: 'Included',
    spreadsheets: 'None',
    legacyErp: 'Paid AMC',
    genericApps: 'Limited',
  },
  {
    feature: 'Go-Live & Onboarding Time',
    group: 'Cost & Setup',
    wareflow: 'Under 5 Mins',
    spreadsheets: 'Manual Setup',
    legacyErp: '3–6 Months',
    genericApps: '1–2 Weeks',
  },
  {
    feature: 'Immutable Audit Trail & Physical Verification',
    group: 'Security & Audit',
    wareflow: 'yes',
    spreadsheets: 'no',
    legacyErp: 'yes',
    genericApps: 'no',
  },
  {
    feature: 'Multi-Tenant SaaS Data Isolation',
    group: 'Security & Audit',
    wareflow: 'yes',
    spreadsheets: 'no',
    legacyErp: 'Self-Hosted',
    genericApps: 'partial',
  },
  {
    feature: 'Predictable Monthly Pricing',
    group: 'Cost & Setup',
    wareflow: 'From ₹4,999/mo',
    spreadsheets: 'Hidden Labor Cost',
    legacyErp: 'High CapEx',
    genericApps: 'Per-Addon Fees',
  },
];

function renderComparisonCell(val: CellMark, isPrimary = false) {
  if (val === 'yes') {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full p-1 ${
          isPrimary ? 'bg-[#E7F0E4] text-[#4E6B43]' : 'bg-slate-100 text-slate-600'
        }`}
      >
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (val === 'no') {
    return (
      <span className="inline-flex items-center justify-center rounded-full bg-rose-50 p-1 text-rose-500">
        <Minus className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (val === 'partial') {
    return (
      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
        Partial
      </span>
    );
  }
  return (
    <span
      className={`text-xs font-bold ${
        isPrimary ? 'text-[#493722]' : 'text-[#6B5D4D]'
      }`}
    >
      {val}
    </span>
  );
}

export function ComparePage({ onNavigate }: ComparePageProps) {
  const [group, setGroup] = useState<CompareGroup>('All');
  const [selectedAdvantage, setSelectedAdvantage] = useState<number>(0);
  const rows =
    group === 'All'
      ? COMPARISON_ROWS
      : COMPARISON_ROWS.filter((r) => r.group === group);

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF6ED] text-[#493722]">
      <PublicNavHeader activePage="compare" onNavigate={onNavigate} />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Hero Banner */}
        <RevealSection>
          <section className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-[0_14px_40px_-18px_rgba(73,55,34,0.16)] lg:grid-cols-12 lg:p-10">
            <div className="space-y-4 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C98E] bg-[#FAF3E6] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8A611E]">
                <Layers className="h-3.5 w-3.5 text-[#C99A45]" />
                Market Comparison
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#493722] sm:text-4xl">
                Compare WareFlow SaaS Against{' '}
                <span className="text-[#C99A45]">Market Alternatives</span>
              </h1>
              <p className="text-sm leading-relaxed text-[#6B5D4D]">
                See how a purpose-built multi-tenant warehouse SaaS compares to spreadsheets, legacy
                on-premise ERPs, and generic stock apps.
              </p>

              <div className="grid max-w-md grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-center">
                  <p className="text-lg font-extrabold text-[#C99A45]">
                    &lt; <AnimatedCounter target={5} suffix="m" />
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-[#7A634A]">Setup Time</p>
                </div>
                <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-center">
                  <p className="text-lg font-extrabold text-[#5C6F54]">
                    <AnimatedCounter target={100} suffix="%" />
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-[#7A634A]">Cloud SaaS</p>
                </div>
                <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-center">
                  <p className="text-lg font-extrabold text-[#493722]">
                    <AnimatedCounter target={0} />
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-[#7A634A]">IT CapEx</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/register')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C99A45] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-[#B48534]"
                >
                  Register Workspace <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/pricing')}
                  className="cursor-pointer rounded-xl border border-[#DECBB0] bg-[#FBF6ED] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#493722] transition hover:bg-[#EFE2CC]"
                >
                  See Plans
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EDE3D4] lg:col-span-5">
              <img
                src="/images/wareflow-hero-dusk.jpg"
                alt="Modern cloud warehouse facility"
                className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72"
              />
            </div>
          </section>
        </RevealSection>

        {/* Interactive Comparison Matrix */}
        <RevealSection delay={0.05}>
          <section className="rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-xs lg:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#2B1E12]">Capability Matrix</h2>
                <p className="text-xs text-[#7A634A]">
                  Filter comparison rows by focus area
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-1 text-xs">
                {(['All', 'Operations', 'Security & Audit', 'Cost & Setup'] as const).map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setGroup(tab)}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition ${
                        group === tab
                          ? 'bg-[#2B1E12] text-[#FCE8B3]'
                          : 'text-[#6B5D4D] hover:text-[#493722]'
                      }`}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4]">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EDE3D4] bg-[#FBF6ED]">
                    <th className="px-4 py-4 font-bold text-[#493722]">Capability</th>
                    <th className="border-x border-[#E5C98E] bg-[#FAF3E6] px-4 py-4 text-center font-bold text-[#493722]">
                      WareFlow SaaS
                    </th>
                    <th className="px-4 py-4 text-center font-semibold text-[#6B5D4D]">
                      Spreadsheets &amp; Paper
                    </th>
                    <th className="px-4 py-4 text-center font-semibold text-[#6B5D4D]">
                      Legacy On-Premise ERP
                    </th>
                    <th className="px-4 py-4 text-center font-semibold text-[#6B5D4D]">
                      Generic Inventory Apps
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE3D4]">
                  {rows.map((row) => (
                    <tr key={row.feature} className="transition hover:bg-[#FBF6ED]/60">
                      <td className="px-4 py-3.5 font-semibold text-[#493722]">{row.feature}</td>
                      <td className="border-x border-[#E5C98E] bg-[#FAF3E6]/60 px-4 py-3.5 text-center">
                        {renderComparisonCell(row.wareflow, true)}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {renderComparisonCell(row.spreadsheets)}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {renderComparisonCell(row.legacyErp)}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {renderComparisonCell(row.genericApps)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </RevealSection>

        {/* Advantage Breakdown */}
        <RevealSection delay={0.08}>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                title: 'vs. Spreadsheets & Paper',
                points: [
                  'Eliminate stock mismatches and overselling across hubs',
                  'Instant rack/bin lookup instead of manual clipboards',
                  'Immutable staff action logs for every adjustment',
                ],
              },
              {
                title: 'vs. Legacy On-Premise ERPs',
                points: [
                  'Launch in minutes instead of 6-month consulting projects',
                  'Predictable monthly SaaS fee with zero server maintenance',
                  'Modern browser UI your floor operators understand immediately',
                ],
              },
              {
                title: 'vs. Generic Inventory Apps',
                points: [
                  'Built specifically for multi-warehouse owners and 3PL workflows',
                  'Includes dedicated Auditor, Manager, and Customer portals',
                  'Custom role-by-module RBAC matrix out of the box',
                ],
              },
            ].map((card, idx) => (
              <InteractiveCard
                key={card.title}
                selected={selectedAdvantage === idx}
                onClick={() => setSelectedAdvantage(idx)}
                className="space-y-3 p-6"
              >
                <h2 className="text-base font-bold text-[#493722]">{card.title}</h2>
                <ul className="space-y-2 text-xs text-[#6B5D4D]">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5C6F54]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </InteractiveCard>
            ))}
          </section>
        </RevealSection>

        <SubpageCtaBanner
          title="Switch to a purpose-built Warehouse SaaS"
          subtitle="Start your isolated WareFlow workspace in under 5 minutes with transparent monthly pricing."
          secondaryLabel="View Pricing"
          secondaryPath="/pricing"
          onNavigate={onNavigate}
        />
      </main>

      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}
