'use client';

import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Boxes,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  Receipt,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  User,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import type { TenantWarehouse } from '../../types/saas';
import type { OwnerNavId } from '../../types/ownerPortal';
import { ProfileMenuButton } from '../layout/ProfileMenuButton';
import {
  NotificationBellDropdown,
  type NotificationDropdownItem,
} from '../layout/NotificationBellDropdown';

interface NavGroup {
  label: string;
  items: Array<{ id: OwnerNavId; label: string; icon: React.ComponentType<{ className?: string }> }>;
}

const OWNER_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Business Management',
    items: [
      { id: 'warehouses', label: 'Warehouses', icon: Warehouse },
      { id: 'employees-roles', label: 'Employees & Roles', icon: Users },
    ],
  },
  {
    label: 'Operations',
    items: [
      { id: 'inventory', label: 'Inventory Overview', icon: Boxes },
      { id: 'purchases', label: 'Purchase Management', icon: PackageCheck },
      { id: 'suppliers', label: 'Supplier Management', icon: Store },
      { id: 'customers', label: 'Customer Management', icon: Users },
      { id: 'orders', label: 'Order Management', icon: ShoppingCart },
      { id: 'shipments', label: 'Shipment & Dispatch', icon: Truck },
    ],
  },
  {
    label: 'Finance',
    items: [
      { id: 'finance', label: 'Financial Overview', icon: CreditCard },
      { id: 'invoices', label: 'Invoices & Payments', icon: Receipt },
    ],
  },
  {
    label: 'Governance',
    items: [{ id: 'audit-compliance', label: 'Audit & Compliance', icon: ShieldCheck }],
  },
  {
    label: 'Analytics',
    items: [{ id: 'reports', label: 'Reports & Analytics', icon: BarChart3 }],
  },
  {
    label: 'System',
    items: [
      { id: 'activity-logs', label: 'Activity Logs', icon: Activity },
      { id: 'help-support', label: 'Help & Support', icon: HelpCircle },
      { id: 'profile', label: 'My Profile', icon: User },
    ],
  },
];

const MANAGER_ALLOWED_IDS = new Set<OwnerNavId>([
  'dashboard',
  'employees-roles',
  'inventory',
  'purchases',
  'suppliers',
  'orders',
  'shipments',
  'reports',
  'notifications',
  'help-support',
  'profile',
]);

const INVENTORY_ALLOWED_IDS = new Set<OwnerNavId>([
  'dashboard',
  'inventory',
  'purchases',
  'notifications',
  'help-support',
  'profile',
]);

const OPERATOR_ALLOWED_IDS = new Set<OwnerNavId>([
  'dashboard',
  'inventory',
  'orders',
  'shipments',
  'notifications',
  'help-support',
  'profile',
]);

function getNavGroupsForRole(role: string): NavGroup[] {
  if (role === 'Warehouse Owner') return OWNER_NAV_GROUPS;
  const allowed =
    role === 'Warehouse Manager'
      ? MANAGER_ALLOWED_IDS
      : role === 'Inventory Manager'
        ? INVENTORY_ALLOWED_IDS
        : OPERATOR_ALLOWED_IDS;

  return OWNER_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => allowed.has(item.id)),
  })).filter((group) => group.items.length > 0);
}

export function WarehouseOwnerLayout({
  activeNav,
  onSelectNav,
  businessName,
  tenantId,
  warehouses,
  selectedWarehouseId,
  onChangeWarehouse,
  allowAllWarehouses,
  searchQuery,
  onSearchChange,
  unreadAlerts,
  notificationItems,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  ownerName,
  ownerRole,
  onCreateWarehouse,
  onLogout,
  children,
}: {
  activeNav: OwnerNavId;
  onSelectNav: (nav: OwnerNavId) => void;
  businessName: string;
  tenantId: string;
  warehouses: TenantWarehouse[];
  selectedWarehouseId: string;
  onChangeWarehouse: (whId: string) => void;
  allowAllWarehouses: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  unreadAlerts: number;
  notificationItems?: NotificationDropdownItem[];
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  ownerName: string;
  ownerRole: string;
  onCreateWarehouse?: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const visibleGroups = getNavGroupsForRole(ownerRole);

  const renderNav = (compact: boolean) => (
    <div className="flex min-h-0 flex-1 flex-col justify-between">
      <div className="wf-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-2.5 py-3">
        {visibleGroups.map((group) => (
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
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`h-[17px] w-[17px] shrink-0 stroke-[1.85] ${
                          active ? 'text-white' : 'text-[#D6BFA0]'
                        }`}
                      />
                      {!compact && <span className="truncate">{item.label}</span>}
                    </span>
                    {!compact && item.id === 'notifications' && unreadAlerts > 0 && (
                      <span className="rounded-full bg-[#D94F3D] px-1.5 py-0.5 text-[10px] font-bold text-white">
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

      <div className="border-t border-[#D4A042]/15 p-3">
        <button
          type="button"
          onClick={onLogout}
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
        {/* Warm Espresso Desktop Sidebar (fixed height, never scrolls page) */}
        <aside
          className={`hidden h-full shrink-0 flex-col bg-[#1C140D] text-white transition-all duration-200 md:flex ${
            collapsed ? 'w-[74px]' : 'w-[258px]'
          }`}
        >
          <div className="flex h-16 items-center justify-between px-3.5">
            {!collapsed && (
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F4D58B] to-[#C89238] text-sm font-extrabold text-[#1C140D] shadow-[0_4px_14px_-4px_rgba(200,146,56,0.55)]">
                  W
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight text-white">{businessName}</p>
                  <p className="truncate text-[10px] font-medium text-[#C9B396]">
                    {ownerRole} · {tenantId}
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
                <span className="truncate text-sm font-bold text-white">{businessName}</span>
                <button type="button" onClick={() => setMobileOpen(false)} className="p-1 text-[#C9B396]">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderNav(false)}
            </div>
            <div className="flex-1 bg-black/40" onClick={() => setMobileOpen(false)} />
          </div>
        )}

        {/* Main Workspace (only main content scrolls) */}
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <header className="z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#ECE0CD] bg-white px-4 sm:px-6">
            <div className="flex flex-1 max-w-md items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-[#ECE0CD] p-1.5 text-[#2B1E12] md:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A0896C]" />
                <input
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search SKU, order, supplier, warehouse..."
                  className="h-10 w-full rounded-full border border-[#EADEC9] bg-[#FBF6EC] pl-9 pr-3 text-xs text-[#2B1E12] placeholder:text-[#9A8265] focus:border-[#C89238] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <NotificationBellDropdown
                unreadCount={unreadAlerts}
                items={notificationItems}
                onMarkRead={onMarkNotificationRead}
                onMarkAllRead={onMarkAllNotificationsRead}
              />

              <ProfileMenuButton
                userName={ownerName}
                subtitle={`${ownerRole} · ${businessName}`}
                onLogout={onLogout}
                variant="pill"
                warehouses={ownerRole === 'Warehouse Owner' ? warehouses : undefined}
                selectedWarehouseId={ownerRole === 'Warehouse Owner' ? selectedWarehouseId : undefined}
                allowAllWarehouses={ownerRole === 'Warehouse Owner' ? allowAllWarehouses : false}
                onChangeWarehouse={ownerRole === 'Warehouse Owner' ? onChangeWarehouse : undefined}
                onCreateWarehouse={ownerRole === 'Warehouse Owner' ? onCreateWarehouse : undefined}
                onViewProfile={() => onSelectNav('profile')}
              />
            </div>
          </header>

          <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
