'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Layers,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';

export interface TopNavLink {
  id: string;
  label: string;
  description?: string;
  badge?: string | number;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface TopNavGroup {
  id: string;
  label: string;
  items: TopNavLink[];
}

interface TopNavShellProps {
  brandTitle: string;
  brandSubtitle: string;
  accentMode?: 'wareflow' | 'indigo';
  primaryLinks: TopNavLink[];
  dropdownGroups: TopNavGroup[];
  activeId: string;
  onSelect: (id: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  searchPlaceholder?: string;
  rightSlot?: React.ReactNode;
  userName: string;
  userRoleLabel: string;
  onLogout: () => void;
  children: React.ReactNode;
}

export function TopNavShell({
  brandTitle,
  brandSubtitle,
  accentMode = 'wareflow',
  primaryLinks,
  dropdownGroups,
  activeId,
  onSelect,
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search...',
  rightSlot,
  userName,
  userRoleLabel,
  onLogout,
  children,
}: TopNavShellProps) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isWareflow = accentMode === 'wareflow';
  const activeStyle = isWareflow
    ? 'bg-gradient-to-r from-[#C89B4B] to-[#A6782E] text-white shadow-xs'
    : 'bg-teal-50 text-teal-700';
  const badgeBg = isWareflow
    ? 'bg-[#F7EEDB] text-[#8C6321] border border-[#E5D3AF]'
    : 'bg-teal-600 text-white';

  const navigate = (id: string) => {
    setOpenGroup(null);
    setProfileOpen(false);
    setMobileOpen(false);
    onSelect(id);
  };

  const initials = userName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`min-h-screen ${
        isWareflow ? 'bg-[#FAF8F4] text-[#1A202C]' : 'bg-[#F5F7FA] text-slate-900'
      }`}
    >
      <header className="sticky top-0 z-30 border-b border-[#EAE2D3] bg-[#FDFBF7]/95 backdrop-blur-sm shadow-2xs">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* LEFT: Brand */}
          <button
            type="button"
            onClick={() => navigate(primaryLinks[0]?.id ?? activeId)}
            className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer"
          >
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-xs ${
                isWareflow
                  ? 'bg-gradient-to-br from-[#C89B4B] to-[#A6782E] text-white'
                  : 'bg-teal-600 text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-[#101B2D] leading-none">
                {brandTitle}
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {brandSubtitle}
              </span>
            </div>
          </button>

          {/* CENTER: Horizontal Nav + Dropdown Groups */}
          <nav
            ref={navRef}
            className="hidden lg:flex items-center gap-1"
            aria-label="Primary Navigation"
          >
            {primaryLinks.map((link) => {
              const active = activeId === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? activeStyle
                      : 'text-[#172B45] hover:bg-slate-100'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${badgeBg}`}
                    >
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {dropdownGroups
              .filter((g) => g.items.length > 0)
              .map((group) => {
                const groupActive = group.items.some((i) => i.id === activeId);
                const isOpen = openGroup === group.id;
                return (
                  <div key={group.id} className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenGroup(isOpen ? null : group.id)
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        groupActive
                          ? activeStyle
                          : 'text-[#172B45] hover:bg-slate-100'
                      }`}
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-40">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const itemActive = activeId === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => navigate(item.id)}
                              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                                itemActive
                                  ? activeStyle
                                  : 'text-[#172B45] hover:bg-slate-50'
                              }`}
                            >
                              {Icon && (
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                    itemActive
                                      ? 'bg-white/15'
                                      : 'bg-slate-100 text-[#101B2D]'
                                  }`}
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold">
                                  {item.label}
                                </p>
                                {item.description && (
                                  <p
                                    className={`text-[10px] truncate ${
                                      itemActive
                                        ? 'opacity-80'
                                        : 'text-slate-500'
                                    }`}
                                  >
                                    {item.description}
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
          </nav>

          {/* RIGHT: Search, Slot, Profile Dropdown */}
          <div className="flex items-center gap-2">
            {onSearchChange && (
              <div className="relative hidden md:block w-52">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery ?? ''}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs focus:border-[#101B2D] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {rightSlot}

            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                aria-label="User Profile Menu"
                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold shadow-xs hover:opacity-90 cursor-pointer ${
                  isWareflow
                    ? 'bg-gradient-to-br from-[#C89B4B] to-[#A6782E] text-white'
                    : 'bg-[#101B2D] text-[#D6B779]'
                }`}
              >
                {initials}
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-40">
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-xs font-bold text-[#101B2D]">
                      {userName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {userRoleLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#101B2D] lg:hidden"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 space-y-2 lg:hidden">
            {[
              ...primaryLinks,
              ...dropdownGroups.flatMap((g) => g.items),
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-semibold ${
                  activeId === item.id
                    ? activeStyle
                    : 'text-[#172B45] hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {children}
      </main>
    </div>
  );
}
