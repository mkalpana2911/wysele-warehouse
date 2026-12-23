'use client';

import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Headphones,
  Lock,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  COMPARISON_LEGACY,
  COMPARISON_WAREFLOW,
  HOW_IT_WORKS,
  PAIN_POINTS,
  REVIEWS,
} from './landingData';
import { InteractiveCard } from './SubpageMotion';

export function LandingLowerSections({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const showcaseVideoRef = useRef<HTMLVideoElement | null>(null);
  const [showcasePlaying, setShowcasePlaying] = useState(true);
  const [selectedStep, setSelectedStep] = useState<number>(0);
  const [selectedReview, setSelectedReview] = useState<number>(0);
  const [selectedCompare, setSelectedCompare] = useState<number>(0);

  const toggleShowcaseVideo = () => {
    const vid = showcaseVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setShowcasePlaying(true);
    } else {
      vid.pause();
      setShowcasePlaying(false);
    }
  };

  return (
    <>
      {/* 8. TRUST & COMPLIANCE BADGES */}
      <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { icon: ShieldCheck, label: 'Immutable Audit Trail' },
            { icon: Lock, label: 'Tenant Isolation' },
            { icon: Award, label: '99.95% Uptime SLA' },
            { icon: Headphones, label: '24/7 SaaS Support' },
            { icon: Sparkles, label: 'Zero Oversell Locks' },
            { icon: CheckCircle2, label: 'FEFO & Batch Ready' },
          ].map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.label}
                className="flex items-center justify-center gap-2 rounded-[3px] border border-[#EDE3D4] bg-white px-3 py-3 text-xs font-bold text-[#493722] shadow-2xs"
              >
                <Icon className="h-4 w-4 shrink-0 text-[#C99A45]" />
                <span>{badge.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. HOW IT WORKS */}
      <section className="mx-auto w-full max-w-[1440px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#493722]">
            How <span className="text-[#C99A45]">WareFlow</span> Works
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <InteractiveCard
                key={step.step}
                selected={selectedStep === idx}
                onClick={() => setSelectedStep(idx)}
                className="space-y-3 p-6 text-center"
              >
                <div className="flex items-center justify-between text-[10px] font-bold text-[#887A68]">
                  <span>STEP</span>
                  <span className="font-mono text-[#C99A45]">{step.step}</span>
                </div>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[3px] bg-[#FAF3E6] text-[#C99A45]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-[#493722]">
                  {step.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#6B5D4D]">
                  {step.desc}
                </p>
              </InteractiveCard>
            );
          })}
        </div>
      </section>

      {/* 10. WAREFLOW 360 VIDEO SHOWCASE */}
      <section className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl space-y-1.5 text-center">
          <h2 className="text-2xl font-bold text-[#493722] sm:text-3xl">
            The best part? You get total visibility with{' '}
            <span className="text-[#C99A45]">WareFlow 360</span>
          </h2>
          <p className="text-xs text-[#6B5D4D]">
            Watch racks, packing conveyors, pallet putaway, and outbound
            dispatch in motion.
          </p>
        </div>

        <div className="mx-auto max-w-4xl rounded-[3px] border border-[#E5C98E] bg-gradient-to-br from-[#E5C98E]/45 via-[#FAF3E6] to-[#C99A45]/25 p-3 shadow-md sm:p-4">
          <div className="relative aspect-video overflow-hidden rounded-[3px] bg-[#17110B]">
            <video
              ref={showcaseVideoRef}
              src="/videos/wareflow-hero.mp4"
              poster="/images/wareflow-hero-poster.jpg"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={toggleShowcaseVideo}
              aria-label={
                showcasePlaying ? 'Pause showcase video' : 'Play showcase video'
              }
              className="absolute bottom-4 right-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5C98E]/50 bg-[#17110B]/80 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#241A10]"
            >
              {showcasePlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#E5C98E]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#E5C98E]" />
                  <span>Play</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 11. PAIN POINTS */}
      <section className="border-y border-[#EDE3D4] bg-white">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-2 lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#C99A45]">
              Common Challenges
            </p>
            <h2 className="text-2xl font-bold text-[#493722]">
              Does this sound like you?
            </h2>
            <p className="text-xs leading-relaxed text-[#6B5D4D]">
              Click any operational challenge to see how WareFlow solves it out
              of the box.
            </p>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {PAIN_POINTS.map((p) => (
              <div
                key={p.question}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[3px] border border-[#EDE3D4] bg-[#FBF6ED] px-4 py-3.5 transition hover:border-[#C99A45]"
              >
                <span className="flex items-center gap-2.5 text-xs font-semibold text-[#493722] sm:text-sm">
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#C99A45]" />
                  <span>{p.question}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(p.path)}
                  className="shrink-0 cursor-pointer rounded-lg bg-[#493722] px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#352717]"
                >
                  {p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. CUSTOMER REVIEWS */}
      <section className="mx-auto w-full max-w-[1440px] space-y-8 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {REVIEWS.map((rev, idx) => (
            <InteractiveCard
              key={rev.author}
              selected={selectedReview === idx}
              onClick={() => setSelectedReview(idx)}
              className="flex flex-col justify-between space-y-4 p-6"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-[#C99A45]">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#493722]">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>
              <div className="border-t border-[#EDE3D4] pt-3">
                <p className="text-xs font-bold text-[#493722]">{rev.author}</p>
                <p className="text-[11px] text-[#6B5D4D]">{rev.company}</p>
              </div>
            </InteractiveCard>
          ))}
        </div>
      </section>

      {/* 13. COMPARISON */}
      <section className="mx-auto w-full max-w-[1440px] space-y-8 px-4 pb-16 sm:px-6 lg:px-8">
        <div className="space-y-1.5 text-center">
          <h2 className="text-2xl font-bold text-[#493722]">
            Not All Warehouse Software Is Built for Scale
          </h2>
          <p className="text-xs text-[#6B5D4D]">
            See the difference between a purpose-built SaaS platform and
            fragmented legacy tools.
          </p>
        </div>

        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          <InteractiveCard
            selected={selectedCompare === 0}
            onClick={() => setSelectedCompare(0)}
            className="space-y-4 p-6"
          >
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#C99A45]">
              WareFlow Cloud SaaS
            </p>
            <ul className="space-y-2.5 text-xs font-medium text-[#493722]">
              {COMPARISON_WAREFLOW.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E7F0E4] text-[#4E6B43]">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </InteractiveCard>

          <InteractiveCard
            selected={selectedCompare === 1}
            onClick={() => setSelectedCompare(1)}
            className="space-y-4 bg-[#FBF6ED] p-6"
          >
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#887A68]">
              Legacy ERPs &amp; Spreadsheets
            </p>
            <ul className="space-y-2.5 text-xs text-[#6B5D4D]">
              {COMPARISON_LEGACY.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <X className="h-3 w-3" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </InteractiveCard>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => onNavigate('/compare')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#C99A45] hover:underline"
          >
            <span>See Full Feature-by-Feature Comparison</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* 14. CLOSING CTA */}
      <section className="w-full bg-gradient-to-r from-[#8C6321] via-[#C99A45] to-[#A6782E] text-white">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center space-y-4 px-4 py-14 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
            READY TO SCALE WITHOUT THE CHAOS?
          </h2>
          <p className="max-w-xl text-sm text-white/90">
            Let&apos;s build a connected warehouse network that supports your
            next stage of growth.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[3px] bg-[#17110B] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#2A1E12]"
            >
              <span>Submit Onboarding Request</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="cursor-pointer rounded-[3px] border border-white/40 bg-white/15 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/25"
            >
              Sign In
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
