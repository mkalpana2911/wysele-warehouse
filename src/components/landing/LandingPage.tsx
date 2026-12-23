'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import { PARTNER_BRANDS } from './landingData';
import { LandingMidSections } from './LandingMidSections';
import { LandingLowerSections } from './LandingLowerSections';
import { LandingExtraSections } from './LandingExtraSections';
import { PublicFooter } from './PublicFooter';
import { PublicNavHeader } from './PublicNavHeader';

interface LandingPageProps {
  onNavigate?: (path: string) => void;
  onSignIn?: () => void;
}

export function LandingPage({ onNavigate, onSignIn }: LandingPageProps) {
  const navigate = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else if (path === '/login' && onSignIn) {
      onSignIn();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF6ED] text-[#493722]">
      <PublicNavHeader activePage="landing" onNavigate={navigate} />

      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[540px] w-full items-center overflow-hidden bg-[#17110B] lg:min-h-[620px]">
        <video
          src="/videos/wareflow-hero.mp4"
          poster="/images/wareflow-hero-poster.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="max-w-2xl space-y-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5C98E]/45 bg-[#1C140C]/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#E5C98E]">
              <Layers className="h-3.5 w-3.5 text-[#C99A45]" />
              Complete Warehouse SaaS Platform
            </div>

            <h1 className="max-w-2xl text-3xl font-extrabold leading-[1.08] tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.65)] sm:text-4xl lg:text-[44px]">
              Everything a Warehouse Owner Needs.
              <span className="mt-1.5 block text-[#E5C98E]">
                One Unified Cloud Workspace.
              </span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] sm:text-base">
              Real-time rack visibility, guided packing lines, role-based
              staff permissions, and 24/7 cloud support built for high-speed
              fulfillment.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="sf-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C99A45] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg hover:bg-[#B48534] hover:shadow-xl"
              >
                <span>Start Onboarding</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="sf-btn cursor-pointer rounded-xl border border-white/35 bg-[#140E08]/35 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md hover:border-[#E5C98E]/60 hover:bg-[#140E08]/55"
              >
                Sign In to Portal
              </button>
              <a
                href="#pricing"
                className="inline-flex items-center gap-1 px-2 py-2 text-xs font-bold text-[#E5C98E] transition hover:text-white"
              >
                <span>View Pricing</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. PARTNER / NETWORK BRAND STRIP */}
      <section className="border-b border-[#EDE3D4] bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-6 px-4 py-5 sm:px-6 lg:px-8">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#887A68]">
            Trusted Across Warehouse Networks
          </span>
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            {PARTNER_BRANDS.map((b) => (
              <span
                key={b}
                className="text-xs font-extrabold tracking-widest text-[#6B5D4D]/80"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div id="features">
        <LandingMidSections onNavigate={navigate} />
      </div>
      <div id="how-it-works">
        <LandingLowerSections onNavigate={navigate} />
      </div>
      <LandingExtraSections onNavigate={navigate} />
      <PublicFooter onNavigate={navigate} />
    </div>
  );
}
