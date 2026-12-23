'use client';

import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Barcode,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileBarChart,
  FolderTree,
  History,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  QrCode,
  Search,
  Settings,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { InvNavId } from '../../types/inventoryModule';
import {
  NotificationBellDropdown,
  type NotificationDropdownItem,
} from '../layout/NotificationBellDropdown';
import { ProfileMenuButton } from '../layout/ProfileMenuButton';

interface InventoryModuleLayoutProps {
  activeNav: InvNavId;
  onSelectNav: (nav: InvNavId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  unreadNotifications: number;
  notificationItems?: NotificationDropdownItem[];
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  userName: string;
  userRole: string;
  tenantName: string;
  onLogout: () => void;
  children: React.ReactNode;
}

const NAV_GROUPS: Array<{
  heading: string;
  items: Array<{
    id: InvNavId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}> = [
  {
    heading: 'INVENTORY OVERVIEW',
    items: [
      { id: 'dashboard', label: 'Inventory Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    heading: 'PRODUCT MANAGEMENT',
    items: [
      { id: 'products', label: 'Products', icon: Package },
      { id: 'categories', label: 'Categories', icon: FolderTree },
      { id: 'sku-barcode', label: 'SKU & Barcode', icon: Barcode },
    ],
  },
  {
    heading: 'STOCK MANAGEMENT',
    items: [
      { id: 'stock-overview', label: 'Stock Overview', icon: Boxes },
      { id: 'stock-inward', label: 'Stock Inward', icon: ArrowDownToLine },
      { id: 'stock-outward', label: 'Stock Outward', icon: ArrowUpFromLine },
      { id: 'stock-transfers', label: 'Stock Transfers', icon: ArrowLeftRight },
      { id: 'stock-adjustments', label: 'Stock Adjustments', icon: SlidersHorizontal },
    ],
  },
  {
    heading: 'WAREHOUSE STORAGE',
    items: [
      { id: 'locations', label: 'Storage Locations', icon: MapPin },
      { id: 'batches-serials', label: 'Batches & Serials', icon: QrCode },
    ],
  },
  {
    heading: 'INVENTORY CONTROL',
    items: [
      { id: 'stock-counting', label: 'Physical Stock Counting', icon: ClipboardList },
      { id: 'low-stock', label: 'Low Stock Alerts', icon: AlertTriangle },
      { id: 'damaged-expired', label: 'Damaged & Expired Stock', icon: AlertOctagon },
    ],
  },
  {
    heading: 'REPORTS & SETTINGS',
    items: [
      { id: 'reports', label: 'Inventory Reports', icon: FileBarChart },
      { id: 'movement-history', label: 'Stock Movement History', icon: History },
      { id: 'settings', label: 'Inventory Settings', icon: Settings },
    ],
  },
];

export function InventoryModuleLayout({
  activeNav,
  onSelectNav,
  searchQuery,
  onSearchChange,
  unreadNotifications,
  notificationItems = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  userName,
  userRole,
  tenantName,
  onLogout,
  children,
}: InventoryModuleLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeNav)?.label ??
    'Inventory Dashboard';

  const select = (id: InvNavId) => {
    onSelectNav(id);
    setMobileOpen(false);
  };

  return (
    <div className="h-screen overflow-hidden flex bg-[#FAF5EC] text-[#2B1E12]">
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      {/* Light Warm Ivory Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full shrink-0 flex-col overflow-hidden bg-[#1C140D] text-white transition-all duration-200 lg:static lg:translate-x-0 ${
          collapsed ? 'lg:w-[74px]' : 'lg:w-64'
        } ${mobileOpen ? 'w-64 translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C99A45] to-[#A6782E] text-white shadow-xs">
              <Layers className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-[#493722] leading-none">
                  WareFlow
                </span>
                <span className="mt-1 block truncate text-[10px] font-semibold uppercase tracking-wider text-[#C99A45]">
                  Inventory Suite
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1 text-[#C9B396] hover:bg-white/10 hover:text-white lg:block cursor-pointer"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-[#887A68] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="wf-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-2.5 py-3 space-y-4">
          {NAV_GROUPS.map((grp) => (
            <div key={grp.heading}>
              {!collapsed && (
                <p className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#BFA686]/80">
                  {grp.heading}
                </p>
              )}
              <div className="space-y-0.5">
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={collapsed ? item.label : undefined}
                      onClick={() => select(item.id)}
                      className={`w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EFE2CC] text-[#493722] font-semibold border-l-2 border-[#C99A45]'
                          : 'text-[#E5D7C3]/90 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#C99A45]' : 'text-[#887A68]'
                          }`}
                        />
                        {!collapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </span>
                      {!collapsed &&
                        item.id === 'notifications' &&
                        unreadNotifications > 0 && (
                          <span className="rounded-full bg-[#C99A45] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {unreadNotifications}
                          </span>
                        )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[#EDE3D4] p-3">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#D4A042]/20 bg-white/[0.04] py-2 text-xs font-medium text-[#E5D7C3] hover:bg-white/[0.1] hover:text-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 text-[#C99A45]" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 h-full flex flex-col min-w-0 overflow-hidden">
        <header className="z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#EDE3D4] bg-white/95 px-4 sm:px-6 backdrop-blur-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-[#EDE3D4] p-2 text-[#493722] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-[#493722]">
                {activeLabel}
              </h1>
              <p className="text-[11px] text-[#887A68]">
                {tenantName} &middot; Inventory / {activeLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden md:block w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#887A68]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search SKU, product, batch..."
                className="h-9 w-full rounded-lg border border-[#EDE3D4] bg-[#FBF6ED]/70 pl-8 pr-3 text-xs text-[#493722] focus:border-[#C99A45] focus:outline-none"
              />
            </div>

            <NotificationBellDropdown
              unreadCount={unreadNotifications}
              items={notificationItems}
              onMarkRead={onMarkNotificationRead}
              onMarkAllRead={onMarkAllNotificationsRead}
              buttonClassName="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#EDE3D4] bg-white text-[#493722] hover:bg-[#FBF6ED] cursor-pointer"
            />

            <ProfileMenuButton
              userName={userName}
              subtitle={`${userRole} · ${tenantName}`}
              onLogout={onLogout}
            />
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-6">{children}</main>
      </div>
    </div>
  );
}
