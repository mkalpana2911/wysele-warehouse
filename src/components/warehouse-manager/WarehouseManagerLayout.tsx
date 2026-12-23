'use client';

import React, { useState } from 'react';
import {
  Activity,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BarChart3,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Search,
  ShieldAlert,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import type { TenantWarehouse } from '../../types/saas';
import type { WmNavId } from '../../types/warehouseManager';
import {
  NotificationBellDropdown,
  type NotificationDropdownItem,
} from '../layout/NotificationBellDropdown';
import { ProfileMenuButton } from '../layout/ProfileMenuButton';

interface WmNavGroup {
  label: string;
  items: Array<{ id: WmNavId; label: string; icon: React.ComponentType<{ className?: string }> }>;
}

const WM_NAV_GROUPS: WmNavGroup[] = [
  {
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Warehouse Operations',
    items: [
      { id: 'warehouse-overview', label: 'Warehouse Overview', icon: Warehouse },
      { id: 'inventory-monitoring', label: 'Inventory Monitoring', icon: Boxes },
      { id: 'inward-management', label: 'Inward Management', icon: ArrowDownToLine },
      { id: 'outward-management', label: 'Outward Management', icon: ArrowUpFromLine },
      { id: 'stock-transfers', label: 'Stock Transfers', icon: ArrowLeftRight },
      { id: 'storage-locations', label: 'Storage Locations', icon: MapPin },
    ],
  },
  {
    label: 'Workforce Management',
    items: [
      { id: 'employees', label: 'Employees', icon: Users },
      { id: 'task-management', label: 'Task Management', icon: ClipboardList },
    ],
  },
  {
    label: 'Inventory Control',
    items: [
      { id: 'stock-verification', label: 'Stock Verification', icon: ClipboardCheck },
      { id: 'quality-damage', label: 'Quality & Damage', icon: ShieldAlert },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { id: 'reports-analytics', label: 'Reports & Analytics', icon: BarChart3 },
      { id: 'activity-logs', label: 'Activity Logs', icon: Activity },
    ],
  },
];

export function WarehouseManagerLayout({
  activeNav,
  onSelectNav,
  warehouses,
  activeWarehouseId,
  onChangeWarehouse,
  searchQuery,
  onSearchChange,
  unreadAlerts,
  notificationItems = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  userName,
  userRole,
  tenantName,
  onLogout,
  children,
}: {
  activeNav: WmNavId;
  onSelectNav: (nav: WmNavId) => void;
  warehouses: TenantWarehouse[];
  activeWarehouseId: string;
  onChangeWarehouse: (whId: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  unreadAlerts: number;
  notificationItems?: NotificationDropdownItem[];
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  userName: string;
  userRole: string;
  tenantName: string;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderNav = (compact: boolean) => (
    <div className="flex min-h-0 flex-1 flex-col justify-between">
      <div className="wf-scroll min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-2.5 py-3">
        {WM_NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!compact && (
              <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-[#BFA686]/80">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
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
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-[#D49F3F] via-[#9E6F24] to-[#4A3318] font-semibold text-white shadow-[0_6px_18px_-6px_rgba(212,159,63,0.55)] ring-1 ring-[#F0CF82]/30'
                        : 'text-[#E5D7C3]/90 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#C99A45]' : 'text-[#887A68]'}`} />
                      {!compact && <span className="truncate">{item.label}</span>}
                    </span>
                    {!compact && item.id === 'notifications' && unreadAlerts > 0 && (
                      <span className="rounded-full bg-[#C99A45] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {unreadAlerts}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-[#EDE3D4] p-3">
        <div className={`flex items-center ${compact ? 'justify-center' : 'justify-between'} gap-2`}>
          {!compact && (
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#493722]">{userName}</p>
              <p className="truncate text-[10px] text-[#887A68]">{userRole} · {tenantName}</p>
            </div>
          )}
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            className="rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] p-2 text-[#887A68] hover:bg-[#EFE2CC] hover:text-[#493722]"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden bg-[#FAF5EC] text-[#2B1E12]">
      <div className="flex h-full">
        <aside className={`hidden h-full shrink-0 overflow-hidden md:flex flex-col bg-[#1C140D] text-white transition-all duration-200 ${collapsed ? 'w-[70px]' : 'w-[252px]'}`}>
          <div className="flex h-14 shrink-0 items-center justify-between px-3">
            {!collapsed && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C99A45] text-white font-bold text-sm">W</div>
                <div>
                  <p className="text-sm font-bold leading-tight text-[#493722]">WareFlow</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#C99A45]">Manager Ops</p>
                </div>
              </div>
            )}
            <button type="button" onClick={() => setCollapsed((c) => !c)} className="rounded-lg p-1.5 text-[#C9B396] hover:bg-white/10 hover:text-white">
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>
          {renderNav(collapsed)}
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="w-64 bg-[#1C140D] text-white shadow-xl flex flex-col">
              <div className="flex h-14 items-center justify-between px-3">
                <span className="text-sm font-bold text-[#493722]">Warehouse Manager</span>
                <button type="button" onClick={() => setMobileOpen(false)} className="p-1 text-[#887A68]"><X className="h-4 w-4" /></button>
              </div>
              {renderNav(false)}
            </div>
            <div className="flex-1 bg-black/25" onClick={() => setMobileOpen(false)} />
          </div>
        )}

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#EDE3D4] bg-white/95 px-4 backdrop-blur">
            <div className="flex items-center gap-2.5 flex-1 max-w-lg">
              <button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg p-1.5 text-[#887A68] md:hidden"><Menu className="h-5 w-5" /></button>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#887A68]" />
                <input
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search SKU, PO, order, bin, employee..."
                  className="w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] py-1.5 pl-8 pr-3 text-xs text-[#493722] placeholder:text-[#887A68] focus:border-[#C99A45] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <select
                value={activeWarehouseId}
                onChange={(e) => onChangeWarehouse(e.target.value)}
                className="rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-2.5 py-1.5 text-xs font-semibold text-[#493722]"
              >
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
              <NotificationBellDropdown
                unreadCount={unreadAlerts}
                items={notificationItems}
                onMarkRead={onMarkNotificationRead}
                onMarkAllRead={onMarkAllNotificationsRead}
              />
              <ProfileMenuButton
                userName={userName}
                subtitle={`${userRole} · ${tenantName}`}
                onLogout={onLogout}
                variant="pill"
              />
            </div>
          </header>
          <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
