'use client';

import React, { useState } from 'react';
import { ArrowRight, LogIn, Menu, UserPlus, X } from 'lucide-react';

export type PublicPageId =
  | 'landing'
  | 'about'
  | 'modules'
  | 'pricing'
  | 'compare'
  | 'login'
  | 'register';

interface PublicNavHeaderProps {
  activePage: PublicPageId;
  onNavigate: (path: string) => void;
}

const NAV_LINKS: Array<{ id: PublicPageId; label: string; path: string }> = [
  { id: 'landing', label: 'Home', path: '/' },
  { id: 'about', label: 'About Us', path: '/about' },
  { id: 'modules', label: 'Modules', path: '/modules' },
  { id: 'pricing', label: 'Pricing', path: '/pricing' },
  { id: 'compare', label: 'Compare', path: '/compare' },
];

export function PublicNavHeader({
  activePage,
  onNavigate,
}: PublicNavHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EDE3D4]/90 bg-white/90 shadow-[0_2px_16px_rgba(73,55,34,0.04)] backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => go('/')}
          className="group flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C99A45] text-sm font-bold text-white shadow-xs transition group-hover:scale-105 group-hover:bg-[#B48534]">
            W
          </div>
          <div>
            <p className="text-base font-bold leading-none text-[#493722]">WareFlow</p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C99A45]">
              Warehouse SaaS
            </p>
          </div>
        </button>

        <nav className="hidden items-center gap-1.5 md:flex">
          {NAV_LINKS.map((link) => {
            const active = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => go(link.path)}
                className={`rounded-lg px-3.5 py-2 text-[13px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#FAF3E6] text-[#493722] ring-1 ring-[#E5C98E]'
                    : 'text-[#6B5D4D] hover:bg-[#FBF6ED] hover:text-[#493722]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => go('/login')}
            className={`sf-btn inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              activePage === 'login'
                ? 'border-[#C99A45] bg-[#FAF3E6] text-[#493722]'
                : 'border-[#EDE3D4] bg-white text-[#493722] hover:border-[#C99A45]/70 hover:bg-[#FBF6ED]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5 text-[#C99A45]" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => go('/register')}
            className={`sf-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shadow-xs cursor-pointer ${
              activePage === 'register'
                ? 'bg-[#493722] text-white'
                : 'bg-[#C99A45] text-white hover:bg-[#B48534] hover:shadow-md'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Register</span>
            <ArrowRight className="h-3.5 w-3.5 hidden sm:inline" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#EDE3D4] text-[#493722] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#EDE3D4] bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = activePage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.path)}
                  className={`rounded-lg px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#FAF3E6] text-[#493722]'
                      : 'text-[#6B5D4D] hover:bg-[#FBF6ED]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
