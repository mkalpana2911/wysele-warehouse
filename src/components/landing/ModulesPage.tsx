'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Truck,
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

interface ModulesPageProps {
  onNavigate: (path: string) => void;
}

type ModuleGroup = 'All' | 'Stock & Storage' | 'Fulfilment & Dispatch' | 'Governance';

const MODULES: Array<{
  title: string;
  group: Exclude<ModuleGroup, 'All'>;
  description: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  bg: string;
}> = [
  {
    title: 'Inventory Control & Ledgers',
    group: 'Stock & Storage',
    description:
      'Track on-hand, reserved, and available stock in real time with immutable ledgers, batch/lot tracking, and FEFO expiry alerts.',
    highlights: ['Atomic stock reservations', 'SKU & barcode management', 'Cycle count adjustments'],
    icon: Boxes,
    tone: 'text-[#C99A45]',
    bg: 'bg-[#FAF3E6]',
  },
  {
    title: 'Storage Racks & Bin Mapping',
    group: 'Stock & Storage',
    description:
      'Structure every warehouse with Zone → Rack → Shelf → Bin hierarchies, pallet limits, and live capacity heatmaps.',
    highlights: ['High-bay rack allocation', 'Multi-city hub directory', 'Inter-warehouse transfers'],
    icon: Warehouse,
    tone: 'text-[#4D8B86]',
    bg: 'bg-[#E6F1F0]',
  },
  {
    title: 'Packing & Order Fulfilment',
    group: 'Fulfilment & Dispatch',
    description:
      'Convert incoming orders into guided pick lists, conveyor packing tasks, box sealing, and instant carrier handoffs.',
    highlights: ['Zero-oversell reservation', 'Pick-pack-ship workflow', 'Order timeline visibility'],
    icon: ShoppingCart,
    tone: 'text-[#5C6F54]',
    bg: 'bg-[#E7F0E4]',
  },
  {
    title: 'Procurement & Suppliers',
    group: 'Fulfilment & Dispatch',
    description:
      'Automate purchase requisitions, owner approvals, supplier POs, GRN receiving, and vendor lead-time tracking.',
    highlights: ['PO approval workflows', 'GRN dock receiving', 'Purchase returns tracking'],
    icon: PackageCheck,
    tone: 'text-[#C99A45]',
    bg: 'bg-[#FAF3E6]',
  },
  {
    title: 'Outbound Dispatch & Tracking',
    group: 'Fulfilment & Dispatch',
    description:
      'Stage wrapped pallets by dock bay, assign carriers, track 9 delivery milestones, and capture proof of delivery.',
    highlights: ['Dock bay staging', 'Carrier & manifest logs', 'Live customer tracking'],
    icon: Truck,
    tone: 'text-[#4D8B86]',
    bg: 'bg-[#E6F1F0]',
  },
  {
    title: 'Audit, RBAC & Compliance',
    group: 'Governance',
    description:
      'Enforce custom per-module role permissions while giving independent auditors read-only physical counts and evidence logs.',
    highlights: ['Custom role permission matrix', 'Physical verification counts', 'Immutable audit history'],
    icon: ShieldCheck,
    tone: 'text-[#5C6F54]',
    bg: 'bg-[#E7F0E4]',
  },
];

const WORKSPACES = [
  { role: 'Super Admin', desc: 'Multi-tenant governance, tenant approvals, subscriptions & monitoring.', icon: Layers },
  { role: 'Warehouse Owner', desc: 'Full business control across warehouses, staff, finances & analytics.', icon: Warehouse },
  { role: 'Warehouse Manager', desc: 'Inward, outward, packing lines, tasks & daily shift supervision.', icon: ClipboardCheck },
  { role: 'Inventory Manager', desc: 'SKUs, barcodes, rack/bin movements & stock reconciliation.', icon: Boxes },
  { role: 'Auditor', desc: 'Read-only inspection, physical counts, discrepancies & immutable logs.', icon: ShieldCheck },
];

const FLOW_STEPS = [
  '1. PO & Inward',
  '2. QC & Putaway',
  '3. Rack / Bin Ledger',
  '4. Picking & Packing',
  '5. Dispatch Staging',
  '6. Audit Trail',
];

export function ModulesPage({ onNavigate }: ModulesPageProps) {
  const [selectedGroup, setSelectedGroup] = useState<ModuleGroup>('All');
  const [selectedModule, setSelectedModule] = useState<string>(MODULES[0].title);
  const visibleModules =
    selectedGroup === 'All'
      ? MODULES
      : MODULES.filter((m) => m.group === selectedGroup);

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF6ED] text-[#493722]">
      <PublicNavHeader activePage="modules" onNavigate={onNavigate} />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Hero Card */}
        <RevealSection>
          <section className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-[0_14px_40px_-18px_rgba(73,55,34,0.16)] lg:grid-cols-12 lg:p-10">
            <div className="space-y-4 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C98E] bg-[#FAF3E6] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8A611E]">
                <Layers className="h-3.5 w-3.5 text-[#C99A45]" />
                WareFlow SaaS Modules
              </span>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#493722] sm:text-4xl">
                Every Module Needed to Run{' '}
                <span className="text-[#C99A45]">Modern Warehouses</span>
              </h1>
              <p className="text-sm leading-relaxed text-[#6B5D4D] sm:text-[15px]">
                All modules share one real-time ledger so receiving, racking, packing, dispatch,
                billing, and auditing stay 100% synchronized across every hub.
              </p>

              <div className="grid max-w-md grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-center">
                  <p className="text-lg font-extrabold text-[#493722]">
                    <AnimatedCounter target={6} suffix="+" />
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-[#7A634A]">Core Suites</p>
                </div>
                <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-center">
                  <p className="text-lg font-extrabold text-[#C99A45]">
                    <AnimatedCounter target={5} />
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-[#7A634A]">Role Portals</p>
                </div>
                <div className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-3 text-center">
                  <p className="text-lg font-extrabold text-[#5C6F54]">
                    <AnimatedCounter target={100} suffix="%" />
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-[#7A634A]">Synced</p>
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
                  View Pricing
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] lg:col-span-5">
              <img
                src="/images/wareflow-ecosystem-card.jpg"
                alt="WareFlow connected warehouse ecosystem"
                className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-72"
              />
            </div>
          </section>
        </RevealSection>

        {/* Interactive Module Filter + Grid */}
        <RevealSection delay={0.05}>
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#2B1E12]">Operational Capabilities</h2>
                <p className="text-xs text-[#7A634A]">
                  Filter modules by operational domain
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EDE3D4] bg-white p-1 text-xs">
                {(['All', 'Stock & Storage', 'Fulfilment & Dispatch', 'Governance'] as const).map(
                  (grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setSelectedGroup(grp)}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition ${
                        selectedGroup === grp
                          ? 'bg-[#2B1E12] text-[#FCE8B3]'
                          : 'text-[#6B5D4D] hover:text-[#493722]'
                      }`}
                    >
                      {grp}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleModules.map((m) => {
                const Icon = m.icon;
                return (
                  <InteractiveCard
                    key={m.title}
                    selected={selectedModule === m.title}
                    onClick={() => setSelectedModule(m.title)}
                    className="group flex flex-col justify-between p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${m.bg}`}>
                          <Icon className={`h-5 w-5 ${m.tone}`} />
                        </div>
                        <span className="rounded-full bg-[#FBF6ED] px-2.5 py-0.5 text-[10px] font-bold text-[#8A611E]">
                          {m.group}
                        </span>
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-[#493722]">{m.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#6B5D4D]">{m.description}</p>
                    </div>
                    <ul className="mt-4 space-y-2 border-t border-[#F3EDE2] pt-4 text-xs text-[#493722]">
                      {m.highlights.map((hl) => (
                        <li key={hl} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#5C6F54]" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </InteractiveCard>
                );
              })}
            </div>
          </section>
        </RevealSection>

        {/* Connected Pipeline Strip */}
        <RevealSection delay={0.07}>
          <section className="rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-xs lg:p-8">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#C99A45]">
              Unified Execution Pipeline
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#2B1E12]">
              One Continuous Workflow from Dock to Dispatch
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {FLOW_STEPS.map((step) => (
                <div
                  key={step}
                  className="rounded-xl border border-[#E5C98E]/60 bg-[#FAF3E6] px-3.5 py-3 text-center text-xs font-bold text-[#493722]"
                >
                  {step}
                </div>
              ))}
            </div>
          </section>
        </RevealSection>

        {/* Role-Based Portals */}
        <RevealSection delay={0.09}>
          <section className="rounded-3xl border border-[#EDE3D4] bg-white p-6 shadow-xs space-y-5 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C99A45]">
                  Role-Based Access Control
                </p>
                <h2 className="text-xl font-bold text-[#493722]">
                  Purpose-Built Portals for Every Role
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#EFE2CC] px-4 py-2 text-xs font-bold text-[#493722] transition hover:bg-[#E5C98E]"
              >
                <Users className="h-3.5 w-3.5 text-[#C99A45]" /> Try Role Portals
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {WORKSPACES.map((w) => {
                const Icon = w.icon;
                return (
                  <button
                    key={w.role}
                    type="button"
                    onClick={() => onNavigate('/login')}
                    className="group cursor-pointer rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#C99A45] hover:bg-[#FAF3E6]"
                  >
                    <div className="inline-flex rounded-xl bg-white p-2 shadow-2xs">
                      <Icon className="h-4 w-4 text-[#C99A45]" />
                    </div>
                    <p className="mt-3 text-sm font-bold text-[#493722]">{w.role}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B5D4D]">{w.desc}</p>
                  </button>
                );
              })}
            </div>
          </section>
        </RevealSection>

        <SubpageCtaBanner
          title="Launch all WareFlow modules in one unified workspace"
          subtitle="Start onboarding your company today or sign in to explore your role-scoped warehouse portal."
          secondaryLabel="Sign In"
          secondaryPath="/login"
          onNavigate={onNavigate}
        />
      </main>

      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}
