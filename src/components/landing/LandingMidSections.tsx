'use client';

import React, { useState } from 'react';
import { Activity, ArrowRight, ChevronDown } from 'lucide-react';
import {
  DIFFERENTIATORS,
  INDUSTRIES,
  MINI_BARS,
  SOLUTIONS,
} from './landingData';
import { InteractiveCard } from './SubpageMotion';

export function LandingMidSections({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const [openDiff, setOpenDiff] = useState(0);
  const [selectedBento, setSelectedBento] = useState<number>(0);
  const [selectedIndustry, setSelectedIndustry] = useState<number>(2);
  const [selectedDiffCard, setSelectedDiffCard] = useState<boolean>(false);
  const [selectedSolution, setSelectedSolution] = useState<number>(0);

  return (
    <>
      {/* 3. BENTO GRID */}
      <section className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl space-y-2 text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C99A45]">
            Built For Growth
          </p>
          <h2 className="text-2xl font-bold text-[#493722]">
            The Warehouse SaaS Geared for Growth
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <InteractiveCard
            selected={selectedBento === 0}
            onClick={() => setSelectedBento(0)}
            className="flex flex-col justify-between p-6 md:col-span-4"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#887A68]">
                Real-Time Ledger Sync
              </p>
              <p className="mt-3 text-2xl font-extrabold text-[#493722] tabular-nums">
                1.3
                <span className="text-lg font-semibold text-[#C99A45]">
                  /sec
                </span>
              </p>
              <p className="mt-1 text-xs text-[#6B5D4D]">
                Average stock reservation &amp; packing update speed across hubs
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 rounded-[3px] bg-[#FBF6ED] px-3 py-2 text-[11px] font-semibold text-[#493722]">
              <Activity className="h-3.5 w-3.5 text-[#829779]" />
              <span>Live SSE event stream active</span>
            </div>
          </InteractiveCard>

          <InteractiveCard
            selected={selectedBento === 1}
            onClick={() => setSelectedBento(1)}
            className="min-h-[210px] overflow-hidden md:col-span-4"
          >
            <img
              src="/images/wareflow-packing-station.jpg"
              alt="Warehouse packing goods conveyor"
              className="h-full w-full object-cover"
            />
          </InteractiveCard>

          <InteractiveCard
            selected={selectedBento === 2}
            onClick={() => setSelectedBento(2)}
            className="flex flex-col items-center justify-center p-6 text-center md:col-span-4"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#887A68]">
              Order &amp; Stock Accuracy
            </p>
            <div className="relative mt-3 flex h-28 w-28 items-center justify-center">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#EFE2CC"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#C99A45"
                  strokeWidth="8"
                  strokeDasharray="264"
                  strokeDashoffset="4"
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-2xl font-extrabold text-[#493722] tabular-nums">
                99.9%
              </span>
            </div>
            <p className="mt-2 text-xs text-[#6B5D4D]">
              Atomic bin locks prevent overselling
            </p>
          </InteractiveCard>

          <InteractiveCard
            selected={selectedBento === 3}
            onClick={() => setSelectedBento(3)}
            className="flex flex-col justify-between bg-gradient-to-br from-[#C99A45] to-[#8C6321] p-6 text-white md:col-span-4"
          >
            <p className="text-lg font-bold leading-snug">
              &ldquo;WareFlow has saved us hours every single shift across all
              our regional warehouses.&rdquo;
            </p>
            <div className="mt-5 border-t border-white/20 pt-3 text-xs">
              <p className="font-bold">Rohan Malhotra</p>
              <p className="text-white/80">Managing Director · ABC Logistics</p>
            </div>
          </InteractiveCard>

          <InteractiveCard
            selected={selectedBento === 4}
            onClick={() => setSelectedBento(4)}
            className="flex flex-col justify-between p-6 md:col-span-4"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#887A68]">
                Monthly Volume
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#493722] tabular-nums">
                1.4M+
              </p>
              <p className="mt-1 text-xs text-[#6B5D4D]">
                Units received, racked, packed &amp; dispatched monthly
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between gap-1">
              {[1, 2, 3, 4, 5, 6, 7].map((dot) => (
                <span
                  key={dot}
                  className={`h-2.5 flex-1 rounded-full ${
                    dot >= 5 ? 'bg-[#C99A45]' : 'bg-[#EFE2CC]'
                  }`}
                />
              ))}
            </div>
          </InteractiveCard>

          <InteractiveCard
            selected={selectedBento === 5}
            onClick={() => setSelectedBento(5)}
            className="flex flex-col justify-between p-6 md:col-span-4"
          >
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#887A68]">
                  On-Time Dispatch SLA
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#493722] tabular-nums">
                  99.8%
                </p>
              </div>
              <span className="rounded-full bg-[#E7F0E4] px-2.5 py-0.5 text-[10px] font-bold text-[#4E6B43]">
                Verified
              </span>
            </div>
            <div className="mt-5 flex h-12 items-end gap-1">
              {MINI_BARS.map((h, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-t-sm ${
                    i % 3 === 0 ? 'bg-[#829779]' : 'bg-[#C99A45]'
                  }`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </InteractiveCard>
        </div>
      </section>

      {/* 4. INDUSTRIES ROW */}
      <section className="border-y border-[#EDE3D4] bg-white">
        <div className="mx-auto w-full max-w-[1440px] space-y-8 px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#C99A45]">
                Industry Coverage
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#493722] sm:text-3xl">
                Built for fast-growing brands shipping{' '}
                <span className="text-[#C99A45]">2,000+ orders per month</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/modules')}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#C99A45] hover:underline"
            >
              <span>All Industry Workflows</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {INDUSTRIES.map((ind, idx) => {
              const Icon = ind.icon;
              return (
                <InteractiveCard
                  key={ind.name}
                  selected={selectedIndustry === idx}
                  onClick={() => setSelectedIndustry(idx)}
                  className="flex flex-col justify-between bg-[#FBF6ED] p-5 text-left"
                >
                  <div>
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-[3px] ${ind.bg}`}
                    >
                      <Icon className={`h-5 w-5 ${ind.tone}`} />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#493722]">
                      {ind.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6B5D4D]">
                      {ind.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate('/modules');
                    }}
                    className="mt-4 inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#C99A45] hover:underline"
                  >
                    Learn more <ArrowRight className="h-3 w-3" />
                  </button>
                </InteractiveCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. MULTI-CITY WAREHOUSE NETWORK MAP */}
      <section className="w-full bg-[#1C140C] text-white">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="space-y-6 lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#E5C98E]">
              Multi-Hub Network
            </p>
            <h2 className="text-2xl font-bold leading-tight text-white">
              A Warehouse Network Built for Speed and Savings
            </h2>
            <p className="text-sm leading-relaxed text-[#EFE2CC]/80">
              Connect regional warehouses, optimize inter-hub stock transfers,
              and route every order to the nearest hub with available stock.
            </p>

            <div className="grid grid-cols-2 gap-5 pt-2">
              {[
                { val: '1.4M+', sub: 'Units managed monthly' },
                { val: '99.9%', sub: 'Inventory accuracy rate' },
                { val: '32%', sub: 'Rack space saved' },
                { val: '3.2x', sub: 'Faster dispatch speed' },
              ].map((m) => (
                <div key={m.sub} className="border-l-2 border-[#C99A45] pl-3.5">
                  <p className="text-2xl font-extrabold text-white tabular-nums">
                    {m.val}
                  </p>
                  <p className="text-xs text-[#EFE2CC]/75">{m.sub}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[3px] bg-[#C99A45] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#B48534]"
            >
              <span>Connect Your Warehouses</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="rounded-[3px] border border-white/10 bg-[#241A10] p-6 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-[#E5C98E]">
                Active WareFlow Regional Hubs
              </span>
              <span className="rounded-full border border-[#9DC18E]/40 bg-[#829779]/25 px-2.5 py-0.5 text-[10px] font-semibold text-[#C5E0B9]">
                Live Inter-Hub Sync
              </span>
            </div>
            <svg viewBox="0 0 600 300" className="h-auto w-full">
              <g stroke="#E5C98E" strokeOpacity="0.08" strokeWidth="1">
                <line x1="0" y1="75" x2="600" y2="75" />
                <line x1="0" y1="150" x2="600" y2="150" />
                <line x1="0" y1="225" x2="600" y2="225" />
                <line x1="150" y1="0" x2="150" y2="300" />
                <line x1="300" y1="0" x2="300" y2="300" />
                <line x1="450" y1="0" x2="450" y2="300" />
              </g>
              <g
                stroke="#C99A45"
                strokeOpacity="0.55"
                strokeWidth="2"
                strokeDasharray="5 5"
                fill="none"
              >
                <path d="M135 165 Q230 110 295 170" />
                <path d="M295 170 Q360 190 420 225" />
                <path d="M295 170 Q285 215 265 245" />
                <path d="M135 165 Q210 85 280 65" />
                <path d="M280 65 Q400 95 475 135" />
              </g>
              {[
                { x: 280, y: 65, code: 'WH-DEL-05', city: 'Delhi NCR' },
                { x: 135, y: 165, code: 'WH-BOM-04', city: 'Mumbai West' },
                { x: 295, y: 170, code: 'WH-HYD-01', city: 'Hyderabad Central' },
                { x: 475, y: 135, code: 'WH-CCU-06', city: 'Kolkata East' },
                { x: 265, y: 245, code: 'WH-BLR-03', city: 'Bangalore Hub' },
                { x: 420, y: 225, code: 'WH-CHE-02', city: 'Chennai Depot' },
              ].map((hub) => (
                <g key={hub.code}>
                  <circle cx={hub.x} cy={hub.y} r="14" fill="#C99A45" fillOpacity="0.22" />
                  <circle cx={hub.x} cy={hub.y} r="6" fill="#E5C98E" stroke="#1C140C" strokeWidth="2" />
                  <rect
                    x={hub.x - 42}
                    y={hub.y + 12}
                    width="84"
                    height="22"
                    rx="6"
                    fill="#17110B"
                    stroke="#E5C98E"
                    strokeOpacity="0.35"
                  />
                  <text
                    x={hub.x}
                    y={hub.y + 26}
                    textAnchor="middle"
                    fill="#FBF6ED"
                    fontSize="9"
                    fontWeight="bold"
                  >
                    {hub.city}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      {/* 6. DIFFERENTIATORS ACCORDION */}
      <section className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C99A45]">
            Platform Advantage
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#493722]">
            What Makes WareFlow Different?
          </h2>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="divide-y divide-[#EDE3D4] rounded-[3px] border border-[#EDE3D4] bg-white px-5 shadow-xs lg:col-span-5">
            {DIFFERENTIATORS.map((diff, idx) => {
              const isOpen = openDiff === idx;
              return (
                <button
                  key={diff.title}
                  type="button"
                  onClick={() => setOpenDiff(idx)}
                  className="w-full cursor-pointer py-4 text-left"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`text-sm font-bold ${
                        isOpen ? 'text-[#C99A45]' : 'text-[#493722]'
                      }`}
                    >
                      {diff.title}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#C99A45] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                  {isOpen && (
                    <p className="mt-2 text-xs leading-relaxed text-[#6B5D4D]">
                      {diff.body}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <InteractiveCard
              selected={selectedDiffCard}
              onClick={() => setSelectedDiffCard((prev) => !prev)}
              className="bg-gradient-to-br from-[#FAF3E6] to-[#EFE2CC] p-5"
            >
              <div className="relative overflow-hidden rounded-[3px] border border-[#EDE3D4] bg-white">
                <img
                  src="/images/wareflow-hero-poster.jpg"
                  alt="WareFlow smart storage racks"
                  className="h-64 w-full object-cover"
                />
                <div className="grid grid-cols-6 items-end gap-2 border-t border-[#EDE3D4] bg-white p-4">
                  {[52, 74, 62, 88, 79, 96].map((h, i) => (
                    <div key={i} className="space-y-1 text-center">
                      <div className="flex h-16 items-end justify-center">
                        <div
                          className={`w-6 rounded-t-md ${
                            i % 2 === 0 ? 'bg-[#C99A45]' : 'bg-[#829779]'
                          }`}
                          style={{ height: `${h}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-[#6B5D4D]">
                        Hub {i + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </InteractiveCard>
          </div>
        </div>
      </section>

      {/* 7. SOLUTIONS */}
      <section className="border-y border-[#EDE3D4] bg-white">
        <div className="mx-auto w-full max-w-[1440px] space-y-8 px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#C99A45]">
              Operational Solutions
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#493722]">
              Solutions Built Around How You Operate
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SOLUTIONS.map((s, idx) => {
              const Icon = s.icon;
              return (
                <InteractiveCard
                  key={s.title}
                  selected={selectedSolution === idx}
                  onClick={() => setSelectedSolution(idx)}
                  className="space-y-3 bg-[#FBF6ED] p-6"
                >
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-[3px] ${s.bg}`}
                  >
                    <Icon className={`h-5 w-5 ${s.tone}`} />
                  </div>
                  <h3 className="text-lg font-bold text-[#493722]">
                    {s.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#6B5D4D]">
                    {s.desc}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate('/modules');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 pt-1 text-xs font-bold text-[#C99A45] hover:underline"
                  >
                    Learn more <ArrowRight className="h-3 w-3" />
                  </button>
                </InteractiveCard>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
