'use client';

import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';

interface PublicFooterProps {
  onNavigate: (path: string) => void;
}

export function PublicFooter({ onNavigate }: PublicFooterProps) {
  return (
    <footer className="border-t border-[#3E2D1B] bg-[#140E08] text-[#EFE2CC]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Brand & Trust */}
          <div className="space-y-4 lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C99A45] text-sm font-bold text-white">
                W
              </div>
              <div>
                <p className="text-base font-bold leading-none text-white">WareFlow</p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E5C98E]">
                  Warehouse SaaS
                </p>
              </div>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-[#EFE2CC]/75">
              Store smarter. Pack faster. Scale effortlessly. Multi-tenant warehouse management
              software built with 24/7 support for warehouse owners.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-4 py-2 text-xs font-bold text-white hover:bg-[#B48534] transition cursor-pointer"
              >
                <span>Submit Onboarding</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <span className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-semibold text-[#9DC18E]">
                <ShieldCheck className="h-3.5 w-3.5" /> 99.95% SLA
              </span>
            </div>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div className="space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-[#E5C98E]">Platform</p>
              <ul className="space-y-2 text-[#EFE2CC]/75">
                <li>
                  <button type="button" onClick={() => onNavigate('/')} className="hover:text-white cursor-pointer">
                    Home Overview
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/modules')} className="hover:text-white cursor-pointer">
                    Storage Racks &amp; Bins
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/modules')} className="hover:text-white cursor-pointer">
                    Packing &amp; Fulfilment
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/modules')} className="hover:text-white cursor-pointer">
                    Audit &amp; Compliance
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-[#E5C98E]">Solutions</p>
              <ul className="space-y-2 text-[#EFE2CC]/75">
                <li>
                  <button type="button" onClick={() => onNavigate('/modules')} className="hover:text-white cursor-pointer">
                    Multi-Warehouse Owners
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/modules')} className="hover:text-white cursor-pointer">
                    3PL Distribution Hubs
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/modules')} className="hover:text-white cursor-pointer">
                    Inventory Managers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/modules')} className="hover:text-white cursor-pointer">
                    Independent Auditors
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-[#E5C98E]">Resources</p>
              <ul className="space-y-2 text-[#EFE2CC]/75">
                <li>
                  <button type="button" onClick={() => onNavigate('/about')} className="hover:text-white cursor-pointer">
                    About Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/pricing')} className="hover:text-white cursor-pointer">
                    SaaS Pricing Plans
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/compare')} className="hover:text-white cursor-pointer">
                    Market Comparison
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-[#E5C98E]">Account</p>
              <ul className="space-y-2 text-[#EFE2CC]/75">
                <li>
                  <button type="button" onClick={() => onNavigate('/login')} className="hover:text-white cursor-pointer">
                    Sign In to Portal
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/register')} className="hover:text-white cursor-pointer">
                    Onboarding Request
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/login')} className="hover:text-white cursor-pointer">
                    Demo Role Accounts
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-6 text-[11px] text-[#EFE2CC]/60">
          <span>WareFlow — Multi-Tenant Warehouse Management SaaS</span>
          <span>© 2026 WareFlow Cloud Platform · 24/7 Software Support</span>
        </div>
      </div>
    </footer>
  );
}
