'use client';

import { useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  Boxes,
  Calendar,
  CalendarPlus,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileBarChart,
  FileSearch,
  FolderCheck,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  User,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import type { AuditorNavId } from '../../types/auditor';
import {
  NotificationBellDropdown,
  type NotificationDropdownItem,
} from '../layout/NotificationBellDropdown';
import { ProfileMenuButton } from '../layout/ProfileMenuButton';

interface AuditorLayoutProps {
  activeNav: AuditorNavId;
  onSelectNav: (nav: AuditorNavId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  unreadNotifications: number;
  notificationItems?: NotificationDropdownItem[];
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  auditorName: string;
  organizationName: string;
  onLogout: () => void;
  children: React.ReactNode;
}

const SIDEBAR_GROUPS: Array<{
  heading: string;
  items: Array<{
    id: AuditorNavId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}> = [
  {
    heading: 'AUDITOR WORKSPACE',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    heading: 'AUDIT MANAGEMENT',
    items: [
      { id: 'sessions', label: 'All Audits', icon: ClipboardCheck },
      { id: 'schedule-audits', label: 'Schedule Audits', icon: CalendarPlus },
      { id: 'audit-calendar', label: 'Audit Calendar', icon: Calendar },
    ],
  },
  {
    heading: 'VERIFICATION',
    items: [
      { id: 'inventory-audits', label: 'Inventory Audit', icon: Boxes },
      { id: 'movement-audits', label: 'Stock Movement Audit', icon: ArrowLeftRight },
      { id: 'purchase-audits', label: 'Purchase Audit', icon: ShoppingBag },
      { id: 'order-audits', label: 'Order & Fulfilment Audit', icon: PackageCheck },
      { id: 'inspections', label: 'Warehouse Operations Audit', icon: Warehouse },
      { id: 'employee-activity', label: 'Employee Activity Audit', icon: Users },
    ],
  },
  {
    heading: 'FINDINGS & EVIDENCE',
    items: [
      { id: 'observations', label: 'Audit Findings', icon: FileSearch },
      { id: 'evidence', label: 'Evidence Management', icon: FolderCheck },
      { id: 'corrective-actions', label: 'Corrective Actions', icon: CheckSquare },
    ],
  },
  {
    heading: 'ANALYTICS',
    items: [
      { id: 'reports', label: 'Reports & Analytics', icon: FileBarChart },
      { id: 'compliance', label: 'Compliance Overview', icon: ShieldCheck },
    ],
  },
  {
    heading: 'SYSTEM',
    items: [
      { id: 'activity-logs', label: 'Activity Logs', icon: History },
      { id: 'profile', label: 'My Profile', icon: User },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function AuditorLayout({
  activeNav,
  onSelectNav,
  searchQuery,
  onSearchChange,
  unreadNotifications,
  notificationItems = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  auditorName,
  organizationName,
  onLogout,
  children,
}: AuditorLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeLabel =
    SIDEBAR_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeNav)
      ?.label ?? 'Dashboard';

  const selectAndClose = (id: AuditorNavId) => {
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
              <ShieldCheck className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-[#493722] leading-none">
                  WareFlow
                </span>
                <span className="mt-1 block truncate text-[10px] font-semibold uppercase tracking-wider text-[#C99A45]">
                  Auditor Portal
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
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.heading}>
              {!collapsed && (
                <p className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#BFA686]/80">
                  {group.heading}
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
                    title={collapsed ? item.label : undefined}
                    onClick={() => selectAndClose(item.id)}
                    className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-[13px] transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-[#EFE2CC] text-[#493722] font-semibold border-l-[3px] border-[#C99A45] shadow-2xs'
                        : 'font-medium text-[#E5D7C3]/90 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-[17px] w-[17px] shrink-0 stroke-[1.85] ${
                          active ? 'text-[#C99A45]' : 'text-[#6B5D4D]'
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
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-[#493722]">
                  {activeLabel}
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#E7F0E4] px-2.5 py-0.5 text-[10px] font-semibold text-[#5D7A54]">
                  <Activity className="h-3 w-3" /> Read-Only Operational Scope
                </span>
              </div>
              <p className="text-[11px] text-[#887A68]">{organizationName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden md:block w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#887A68]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search SKU, session, reference..."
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
              userName={auditorName}
              subtitle={`${organizationName} · Auditor`}
              onLogout={onLogout}
            />
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-6">{children}</main>
      </div>
    </div>
  );
}
