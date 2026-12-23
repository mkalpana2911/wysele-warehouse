'use client';

import React, { useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import type { DemoSessionUser } from '../../types/auth';
import type { CustomerNavId, CustomerNotification } from '../../types/customer';
import { ProfileMenuButton } from '../layout/ProfileMenuButton';

interface CustomerLayoutProps {
  currentUser: DemoSessionUser;
  activeNav: CustomerNavId;
  cartCount: number;
  unreadNotifications: number;
  notifications: CustomerNotification[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectNav: (nav: CustomerNavId) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const CUSTOMER_NAV_ITEMS: Array<{
  id: CustomerNavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'cart', label: 'Shopping Cart', icon: ShoppingCart },
  { id: 'orders', label: 'My Orders', icon: ShoppingBag },
  { id: 'shipments', label: 'Shipments', icon: Truck },
  { id: 'billing', label: 'Payments & Billing', icon: CreditCard },
  { id: 'returns', label: 'Returns & Refunds', icon: RotateCcw },
  { id: 'support', label: 'Support Center', icon: Headphones },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function CustomerLayout({
  currentUser,
  activeNav,
  cartCount,
  unreadNotifications,
  searchQuery,
  onSearchChange,
  onSelectNav,
  onLogout,
  children,
}: CustomerLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderSidebarContent = (compact: boolean) => (
    <div className="flex min-h-0 flex-1 flex-col justify-between">
      <nav className="wf-scroll min-h-0 flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-2.5 py-3">
        {CUSTOMER_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          const badge =
            item.id === 'cart'
              ? cartCount
              : item.id === 'notifications'
                ? unreadNotifications
                : 0;
          return (
            <button
              key={item.id}
              type="button"
              title={compact ? item.label : undefined}
              onClick={() => {
                onSelectNav(item.id);
                setMobileOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] transition-all duration-150 cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#D49F3F] via-[#9E6F24] to-[#4A3318] font-semibold text-white shadow-[0_6px_18px_-6px_rgba(212,159,63,0.55)] ring-1 ring-[#F0CF82]/30'
                  : 'font-medium text-[#E5D7C3]/90 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 stroke-[1.85] ${
                    active ? 'text-white' : 'text-[#D6BFA0]'
                  }`}
                />
                {!compact && <span className="truncate">{item.label}</span>}
              </span>
              {!compact && badge > 0 && (
                <span className="rounded-full bg-[#C99A45] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-[#EDE3D4] p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4A042]/20 bg-white/[0.04] py-2 text-xs font-medium text-[#E5D7C3] transition hover:bg-white/[0.1] hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5 text-[#C99A45]" />
          {!compact && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden bg-[#FAF5EC] text-[#2B1E12]">
      <div className="flex h-full">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`hidden h-full shrink-0 overflow-hidden md:flex flex-col bg-[#1C140D] text-white transition-all duration-200 ${
            collapsed ? 'w-[74px]' : 'w-[258px]'
          }`}
        >
          <div className="flex h-16 shrink-0 items-center justify-between px-3.5">
            {!collapsed && (
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C99A45] text-sm font-bold text-white shadow-xs">
                  W
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight text-white">
                    WareFlow
                  </p>
                  <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[#C99A45]">
                    Customer Portal
                  </p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-lg p-1.5 text-[#C9B396] hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Toggle sidebar"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>
          {renderSidebarContent(collapsed)}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="flex w-64 flex-col bg-[#1C140D] text-white shadow-xl">
              <div className="flex h-16 items-center justify-between px-4">
                <span className="text-sm font-bold text-white">
                  WareFlow Customer
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1 text-[#6B5D4D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderSidebarContent(false)}
            </div>
            <div
              className="flex-1 bg-black/25"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}

        {/* Main Area */}
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <header className="z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#EDE3D4] bg-white/95 px-4 sm:px-6 backdrop-blur">
            <div className="flex max-w-md flex-1 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] md:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B5D4D]" />
                <input
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search products, SKUs, or orders..."
                  className="h-9 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] pl-8 pr-3 text-xs text-[#493722] placeholder:text-[#887A68] focus:border-[#C99A45] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSelectNav('cart')}
                aria-label="Shopping cart"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#EDE3D4] bg-[#FAF5EC] text-[#2B1E12] transition hover:bg-[#EFE2CC] cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C99A45] text-[9px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelectNav('notifications')}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#EDE3D4] bg-[#FAF5EC] text-[#2B1E12] transition hover:bg-[#EFE2CC] cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C99A45] text-[9px] font-bold text-white">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              <ProfileMenuButton
                userName={currentUser.name}
                subtitle={currentUser.email}
                onLogout={onLogout}
                variant="pill"
                onViewProfile={() => onSelectNav('profile')}
                onOpenSettings={() => onSelectNav('settings')}
                onChangePassword={() => onSelectNav('profile')}
              />
            </div>
          </header>

          <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
