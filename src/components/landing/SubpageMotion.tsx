'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

export function RevealSection({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({
  target,
  decimals = 0,
  prefix = '',
  suffix = '',
}: {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let rafId = 0;
    const duration = 900;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setVal(target);
      }
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export function InteractiveCard({
  selected = false,
  onClick,
  children,
  className = '',
}: {
  selected?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      data-wf-interactive-card="true"
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      animate={{ y: selected ? -4 : 0 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`cursor-pointer rounded-2xl border transition-colors duration-200 ${
        selected
          ? 'border-[#C99A45] bg-[#FAF3E6]/70 shadow-lg ring-2 ring-[#C99A45]/25'
          : 'border-[#EDE3D4] bg-white shadow-xs hover:border-[#C99A45] hover:shadow-md'
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function SubpageCtaBanner({
  title,
  subtitle,
  primaryLabel = 'Start Onboarding',
  secondaryLabel,
  secondaryPath,
  onNavigate,
}: {
  title: string;
  subtitle: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  secondaryPath?: string;
  onNavigate: (path: string) => void;
}) {
  return (
    <RevealSection>
      <section className="relative overflow-hidden rounded-3xl border border-[#C99A45]/35 bg-gradient-to-br from-[#2B1E12] via-[#3A2817] to-[#1C140C] p-6 text-white shadow-xl sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-[#C99A45]/15 blur-2xl"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C98E]/35 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#E5C98E]">
              <Sparkles className="h-3 w-3" /> WareFlow Cloud SaaS
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {title}
            </h2>
            <p className="text-xs leading-relaxed text-[#F3E7D4]/85 sm:text-sm">
              {subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {secondaryLabel && secondaryPath && (
              <button
                type="button"
                onClick={() => onNavigate(secondaryPath)}
                className="cursor-pointer rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                {secondaryLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C99A45] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#B48534]"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </RevealSection>
  );
}
