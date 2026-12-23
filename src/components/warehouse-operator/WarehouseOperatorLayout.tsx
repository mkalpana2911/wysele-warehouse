'use client';

import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Boxes,
  ClipboardCheck,
  ClipboardList,
  Clock,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PackageCheck,
  Truck,
  X,
} from 'lucide-react';
import type { OperatorNavId } from '../../types/operator';
import type { TenantWarehouse } from '../../types/saas';
import {
  NotificationBellDropdown,
  type NotificationDropdownItem,
} from '../layout/NotificationBellDropdown';

const OPERATOR_NAV_ITEMS: Array<{
  id: OperatorNavId;
  label: string;
  section: 'core' | 'operations' | 'shift';
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Operator Dashboard', section: 'core', icon: LayoutDashboard },
  { id: 'tasks', label: 'Task Management', section: 'core', icon: ClipboardList },
  { id: 'receiving', label: 'Receiving & Putaway', section: 'operations', icon: Truck },
  { id: 'picking', label: 'Picking & Packing', section: 'operations', icon: PackageCheck },
  { id: 'inventory', label: 'Warehouse Inventory', section: 'operations', icon: Boxes },
  { id: 'bins', label: 'Bin & Rack Locations', section: 'operations', icon: MapPin },
  { id: 'counting', label: 'Stock Counting', section: 'operations', icon: ClipboardCheck },
  { id: 'transfers', label: 'Stock Transfers', section: 'operations', icon: ArrowLeftRight },
  { id: 'attendance', label: 'Attendance & Shifts', section: 'shift', icon: Clock },
];

export function WarehouseOperatorLayout({
  activeNav,
  onSelectNav,
  businessName,
  warehouse,
  operatorName,
  operatorRole,
  openTasksCount,
  unreadAlerts,
  notificationItems = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onLogout,
  children,
}: {
  activeNav: OperatorNavId;
  onSelectNav: (nav: OperatorNavId) => void;
  businessName: string;
  warehouse?: TenantWarehouse;
  operatorName: string;
  operatorRole: string;
  openTasksCount: number;
  unreadAlerts: number;
  notificationItems?: NotificationDropdownItem[];
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderNav = () => (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-hidden">
      <div className="wf-scroll min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-3 py-4">
        {(['core', 'operations', 'shift'] as const).map((section) => {
          const items = OPERATOR_NAV_ITEMS.filter((i) => i.section === section);
          const heading =
            section === 'core'
              ? 'Floor Control'
              : section === 'operations'
                ? 'Execution'
                : 'Workforce';
          return (
            <div key={section}>
              <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-widest text-[#8A7055]">
                {heading}
              </p>
              <div className="space-y-1">
                {items.map((item) => {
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
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-[#2B1E12] text-[#FCE8B3] shadow-xs'
                          : 'text-[#5D4933] hover:bg-[#F3E6CE]/70 hover:text-[#2B1E12]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${
                            active ? 'text-[#E5C98E]' : 'text-[#9A7B4F]'
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'tasks' && openTasksCount > 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            active
                              ? 'bg-[#C99A45] text-white'
                              : 'bg-[#EFE2CC] text-[#6B4F28]'
                          }`}
                        >
                          {openTasksCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[#EDE3D4] p-3">
        <div className="rounded-xl border border-[#E5D4B8] bg-[#FAF3E6] p-3 text-[11px]">
          <p className="font-bold text-[#493722]">Assigned Warehouse</p>
          <p className="mt-0.5 font-semibold text-[#8A611E]">
            {warehouse ? `${warehouse.name} (${warehouse.code})` : 'Scoped Hub'}
          </p>
          <p className="mt-0.5 text-[10px] text-[#7A634A]">
            Access restricted to assigned hub &amp; floor tasks
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#FBF6ED] text-[#493722]">
      <aside className="hidden h-full w-64 shrink-0 overflow-hidden flex-col border-r border-[#EDE3D4] bg-white lg:flex">
        <div className="flex h-16 shrink-0 items-center gap-2.5 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C99A45] text-sm font-bold text-white">
            W
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#493722]">
              {businessName}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C99A45]">
              Operator Floor
            </p>
          </div>
        </div>
        {renderNav()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1C140C]/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-64 flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between px-4">
              <span className="text-sm font-bold text-[#493722]">WareFlow</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[#7A634A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNav()}
          </aside>
        </div>
      )}

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#EDE3D4] bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="cursor-pointer rounded-lg border border-[#EDE3D4] p-2 text-[#493722] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-xs font-bold text-[#493722]">
                {warehouse
                  ? `${warehouse.name} (${warehouse.code})`
                  : 'Warehouse Floor'}
              </p>
              <p className="text-[11px] text-[#7A634A]">
                {warehouse?.city ?? 'Live Execution'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <NotificationBellDropdown
              unreadCount={unreadAlerts}
              items={notificationItems}
              onMarkRead={onMarkNotificationRead}
              onMarkAllRead={onMarkAllNotificationsRead}
              buttonClassName="relative cursor-pointer rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] p-2 text-[#493722] hover:bg-[#F3E6CE]"
            />
            <div className="hidden text-right sm:block">
              <p className="font-bold text-[#493722]">{operatorName}</p>
              <p className="text-[10px] font-semibold text-[#C99A45]">
                {operatorRole}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE3D4] bg-white px-3 py-2 font-semibold text-[#493722] hover:bg-[#FAF3E6]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#8A7055]" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
