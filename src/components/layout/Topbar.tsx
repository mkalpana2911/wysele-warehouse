import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  HelpCircle,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { DemoSessionUser } from '../../types/auth';
import type { TopbarNotification } from '../../types/dashboard';

interface TopbarProps {
  pageTitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenMobileNav: () => void;
  notifications: TopbarNotification[];
  onMarkAllRead: () => void;
  onNavigateSettings: () => void;
  onActionNotice: (message: string) => void;
  currentUser: DemoSessionUser;
  onLogout: () => void;
}

export function Topbar({
  pageTitle,
  searchQuery,
  onSearchChange,
  onOpenMobileNav,
  notifications,
  onMarkAllRead,
  onNavigateSettings,
  onActionNotice,
  currentUser,
  onLogout,
}: TopbarProps) {
  const initials = currentUser.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (helpRef.current && !helpRef.current.contains(target)) {
        setHelpOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
      {/* Left: Mobile toggle + Title & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Home</span>
            <span>/</span>
            <span className="font-medium text-slate-600 truncate">{pageTitle}</span>
          </div>
          <h1 className="text-base sm:text-lg font-semibold text-slate-900 leading-tight truncate">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Center/Right: Search + Actions + Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative hidden md:block w-64 lg:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products, orders, SKUs..."
            aria-label="Search products, orders, SKUs"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Notifications dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setHelpOpen(false);
              setProfileOpen(false);
            }}
            className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-semibold text-slate-900">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`px-4 py-3 text-left transition-colors ${
                      notif.unread ? 'bg-indigo-50/40' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        {notif.title}
                      </p>
                      {notif.unread && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{notif.detail}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{notif.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Help dropdown */}
        <div className="relative" ref={helpRef}>
          <button
            type="button"
            onClick={() => {
              setHelpOpen((prev) => !prev);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            aria-label="Help and documentation"
            aria-expanded={helpOpen}
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {helpOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
              <p className="text-xs font-semibold text-slate-900">
                StockFlow Quick Help
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Use the global search bar to filter orders and inventory movements by SKU, customer, or warehouse.
              </p>
              <div className="mt-3 border-t border-slate-100 pt-2 flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    onActionNotice('Keyboard shortcut: Press / to focus search.');
                  }}
                  className="text-left text-xs font-medium text-indigo-600 hover:text-indigo-700 py-1 cursor-pointer"
                >
                  View keyboard shortcuts
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    onActionNotice('System status: All 3 warehouse nodes operational.');
                  }}
                  className="text-left text-xs font-medium text-slate-700 hover:text-slate-900 py-1 cursor-pointer"
                >
                  Check cluster health
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
              setHelpOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white py-1 pl-1.5 pr-2.5 hover:bg-slate-50 cursor-pointer"
            aria-expanded={profileOpen}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-semibold text-white">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-900 leading-none">
                {currentUser.name}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 leading-none">
                {currentUser.role}
                {currentUser.assignedWarehouseCode
                  ? ` · ${currentUser.assignedWarehouseCode}`
                  : ''}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
              <div className="border-b border-slate-100 px-3.5 py-2.5">
                <p className="text-xs font-semibold text-slate-900">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {currentUser.email}
                </p>
                <p className="text-[11px] text-indigo-600 font-medium flex items-center gap-1 mt-1">
                  <ShieldCheck className="h-3 w-3 text-indigo-600" />
                  {currentUser.role}
                  {currentUser.assignedWarehouseCode
                    ? ` (${currentUser.assignedWarehouseCode})`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onActionNotice(
                    `Signed in as ${currentUser.name} (${currentUser.role}).`
                  );
                }}
                className="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <User className="h-3.5 w-3.5 text-slate-400" />
                My Profile
              </button>
              {currentUser.role === 'Admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigateSettings();
                  }}
                  className="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-400" />
                  Workspace Settings
                </button>
              )}
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
