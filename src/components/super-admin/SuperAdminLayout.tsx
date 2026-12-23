'use client';

import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  Box,
  Building2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  FileText,
  Headphones,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { SuperAdminNavId } from '../../types/superAdmin';
import {
  NotificationBellDropdown,
  type NotificationDropdownItem,
} from '../layout/NotificationBellDropdown';
import { ProfileMenuButton } from '../layout/ProfileMenuButton';

interface NavGroup {
  label: string;
  items: Array<{ id: SuperAdminNavId; label: string; icon: React.ComponentType<{ className?: string }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Platform Management',
    items: [
      { id: 'owners', label: 'Warehouse Owners', icon: Building2 },
      { id: 'employees', label: 'Owner Accounts', icon: Users },
      { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheck },
    ],
  },
  {
    label: 'Financial Management',
    items: [
      { id: 'subscriptions', label: 'Subscription Plans', icon: Layers },
      { id: 'payments', label: 'Payments & Billing', icon: CreditCard },
    ],
  },
  {
    label: 'Monitoring',
    items: [
      { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
      { id: 'monitoring', label: 'Platform Monitoring', icon: Activity },
    ],
  },
  {
    label: 'Administration',
    items: [
      { id: 'support', label: 'Support Tickets', icon: Headphones },
      { id: 'audit', label: 'Audit Logs', icon: FileText },
      { id: 'settings', label: 'System Settings', icon: Settings },
    ],
  },
];

export function SuperAdminLayout({
  activeNav,
  onSelectNav,
  searchQuery,
  onSearchChange,
  pendingCount,
  unreadAlerts,
  notificationItems = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  userName,
  userEmail,
  onLogout,
  children,
}: {
  activeNav: SuperAdminNavId;
  onSelectNav: (nav: SuperAdminNavId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  pendingCount: number;
  unreadAlerts: number;
  notificationItems?: NotificationDropdownItem[];
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  userName: string;
  userEmail: string;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderNav = (compact: boolean) => (
    <div className="flex h-full flex-col justify-between overflow-hidden">
      <div className="wf-scroll min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-3 py-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!compact && (
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-[#BFA686]/80">
                {group.label}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectNav(item.id);
                      setMobileOpen(false);
                    }}
                    title={compact ? item.label : undefined}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#D49F3F] via-[#9E6F24] to-[#4A3318] font-semibold text-white shadow-[0_6px_18px_-6px_rgba(212,159,63,0.55)] ring-1 ring-[#F0CF82]/30'
                        : 'font-medium text-[#E5D7C3]/90 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 truncate">
                      <Icon
                        className={`h-[17px] w-[17px] shrink-0 stroke-[1.85] ${
                          active ? 'text-white' : 'text-[#D6BFA0]'
                        }`}
                      />
                      {!compact && <span className="truncate">{item.label}</span>}
                    </span>
                    {!compact && item.id === 'owners' && pendingCount > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white/25 text-white' : 'bg-[#C99A45] text-white'
                        }`}
                      >
                        {pendingCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Grow Together Promo Card + Logout */}
      <div className="space-y-2.5 p-3">
        {!compact && (
          <div className="relative overflow-hidden rounded-2xl border border-[#D4A042]/35 bg-gradient-to-br from-[#2C1F14] via-[#22170E] to-[#3A2816] p-4 text-white shadow-[inset_0_1px_0_rgba(255,244,214,0.1)]">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#D4A042]/20 blur-xl" />
            <div className="pointer-events-none absolute -bottom-8 -left-6 h-24 w-24 rounded-full bg-[#C85A32]/15 blur-xl" />
            <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-lg bg-[#D4A042]/20 text-[#F4D58B] ring-1 ring-[#F4D58B]/30">
              <Crown className="h-4 w-4" />
            </div>
            <p className="relative z-10 mt-2.5 text-[13px] font-bold tracking-tight text-white">Grow Together</p>
            <p className="relative z-10 mt-1 text-[11px] leading-snug text-[#E2D1B8]/90">
              Empower more businesses with WareFlow.
            </p>
            <button
              type="button"
              onClick={() => onSelectNav('subscriptions')}
              className="relative z-10 mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F4D58B] to-[#D69E3B] px-4 py-1.5 text-[11px] font-bold text-[#22160C] shadow-sm transition hover:brightness-105 cursor-pointer"
            >
              View Plans →
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          title="Sign out"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4A042]/20 bg-white/[0.04] py-2 text-xs font-medium text-[#E5D7C3] transition hover:bg-white/[0.1] hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5 text-[#F0CE84]" />
          {!compact && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden bg-[#FAF5EC] text-[#2B1E12]">
      <div className="flex h-full">
        {/* Warm Espresso Desktop Sidebar */}
        <aside
          className={`hidden h-full shrink-0 overflow-hidden md:flex flex-col bg-[#1C140D] text-white transition-all duration-200 ${
            collapsed ? 'w-[76px]' : 'w-[248px]'
          }`}
        >
          <div className="flex h-16 shrink-0 items-center justify-between px-4">
            {!collapsed && (
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F4D58B] to-[#C89238] text-[#1C140D] shadow-[0_4px_14px_-4px_rgba(200,146,56,0.55)]">
                  <Box className="h-5 w-5 stroke-[2.2]" />
                </div>
                <div>
                  <p className="text-[15px] font-bold leading-tight tracking-tight text-white">WareFlow</p>
                  <p className="text-[10px] font-medium text-[#C9B396]">SaaS Admin Portal</p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-lg p-1.5 text-[#C9B396] hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Toggle sidebar"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>
          {renderNav(collapsed)}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="flex w-64 flex-col bg-[#1C140D] text-white shadow-xl">
              <div className="flex h-16 items-center justify-between px-4">
                <span className="text-sm font-bold text-white">WareFlow Admin</span>
                <button type="button" onClick={() => setMobileOpen(false)} className="p-1 text-[#C9B396]">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderNav(false)}
            </div>
            <div className="flex-1 bg-black/40" onClick={() => setMobileOpen(false)} />
          </div>
        )}

        {/* Right Workspace */}
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <header className="z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#ECE0CD] bg-white px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-[#ECE0CD] p-1.5 text-[#2B1E12] md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Centered Search Bar */}
            <div className="relative mx-auto w-full max-w-xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A0896C]" />
              <input
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search owners, tenants, warehouses..."
                className="h-10 w-full rounded-full border border-[#EADEC9] bg-[#FBF6EC] pl-10 pr-4 text-xs text-[#2B1E12] placeholder:text-[#9A8265] focus:border-[#C89238] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <NotificationBellDropdown
                unreadCount={unreadAlerts}
                items={notificationItems}
                onMarkRead={onMarkNotificationRead}
                onMarkAllRead={onMarkAllNotificationsRead}
              />
              <ProfileMenuButton
                userName={userName}
                subtitle={userEmail}
                onLogout={onLogout}
                variant="pill"
              />
            </div>
          </header>

          <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
