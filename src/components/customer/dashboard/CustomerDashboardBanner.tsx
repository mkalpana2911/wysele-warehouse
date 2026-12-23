'use client';

import React from 'react';
import {
  ArrowRight,
  Bell,
  BookmarkCheck,
  CheckCircle2,
  Package,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import type { DemoSessionUser } from '../../../types/auth';
import type {
  CustomerNavId,
  CustomerNotification,
  CustomerNotificationType,
} from '../../../types/customer';

const CURRENT_DATE_LABEL = new Date().toLocaleDateString('en-GB', {
  weekday: 'long',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

function getNotificationIcon(type: CustomerNotificationType) {
  switch (type) {
    case 'Stock Reserved':
      return { Icon: BookmarkCheck, bg: 'bg-[#FBF0D9]', color: 'text-[#8A611E]' };
    case 'Shipment Created':
    case 'Shipment Dispatched':
    case 'Shipment Status Updated':
      return { Icon: Truck, bg: 'bg-[#EFE2CC]', color: 'text-[#C99A45]' };
    case 'Order Delivered':
      return {
        Icon: CheckCircle2,
        bg: 'bg-[#E7F0E4]',
        color: 'text-[#5D7A54]',
      };
    case 'Cancellation Updated':
    case 'Return Request Updated':
      return { Icon: XCircle, bg: 'bg-rose-50', color: 'text-rose-700' };
    default:
      return { Icon: ShoppingBag, bg: 'bg-[#FBF6ED]', color: 'text-[#493722]' };
  }
}

export function CustomerWelcomeBanner({
  currentUser,
  onNavigate,
}: {
  currentUser: DemoSessionUser;
  onNavigate: (nav: CustomerNavId) => void;
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-[#E5C98E] bg-gradient-to-br from-[#FBF3E0] via-[#FAF5EC] to-[#F3E6CE] p-6 shadow-xs">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-repeat opacity-25"
        style={{
          backgroundImage: "url('/images/warehouse-pattern.svg')",
          backgroundSize: '160px 160px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(251,243,224,0.96) 0%, rgba(250,245,236,0.88) 58%, rgba(243,230,206,0.55) 100%)',
        }}
      />

      <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5C98E] bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#8A611E]">
            <span>{CURRENT_DATE_LABEL}</span>
            <span>&middot;</span>
            <span className="font-mono text-[#2B1E12]">{currentUser.id}</span>
          </div>

          <h2 className="mt-3 text-xl font-bold tracking-tight text-[#2B1E12] sm:text-2xl">
            Welcome back, {currentUser.name}
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#6B5D4D] sm:text-sm">
            Track live order fulfilment, manage stock-reserved purchases, and
            monitor multi-warehouse deliveries from one unified B2B portal.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#C99A45] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#B48534]"
            >
              <Package className="h-3.5 w-3.5" />
              <span>Browse Products</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#EDE3D4] bg-white px-4 py-2 text-xs font-semibold text-[#493722] transition-colors hover:bg-[#FBF6ED]"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#C99A45]" />
              <span>View My Orders</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shipments')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#EDE3D4] bg-white px-4 py-2 text-xs font-semibold text-[#493722] transition-colors hover:bg-[#FBF6ED]"
            >
              <Truck className="h-3.5 w-3.5 text-[#C99A45]" />
              <span>Track Shipment</span>
            </button>
          </div>
        </div>

        <div className="hidden justify-end md:flex lg:col-span-5 xl:col-span-4">
          <div className="overflow-hidden rounded-xl border border-[#E5C98E] bg-white/90 p-1.5 shadow-sm">
            <img
              src="/images/warehouse-logistics.jpg"
              alt="Smart warehouse shelving, packages, and distribution network"
              className="h-36 w-64 rounded-lg object-cover lg:h-40 lg:w-72"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function CustomerRecentNotificationsCard({
  notifications,
  unreadCount,
  onNavigate,
}: {
  notifications: CustomerNotification[];
  unreadCount: number;
  onNavigate: (nav: CustomerNavId) => void;
}) {
  return (
    <section className="rounded-xl border border-[#EDE3D4] bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-[#EDE3D4] px-5 py-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#C99A45]" />
          <h3 className="text-sm font-bold text-[#2B1E12]">
            Recent Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="rounded-full bg-[#FBF0D9] px-2 py-0.5 text-[11px] font-semibold text-[#8A611E]">
              {unreadCount} unread
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onNavigate('notifications')}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#C99A45] hover:underline"
        >
          <span>All Notifications</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {notifications.length === 0 ? (
        <p className="p-6 text-center text-xs text-[#6B5D4D]">
          No notifications yet.
        </p>
      ) : (
        <ul className="divide-y divide-[#EDE3D4]">
          {notifications.slice(0, 4).map((notif) => {
            const { Icon, bg, color } = getNotificationIcon(notif.type);
            return (
              <li
                key={notif.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${bg}`}
                  >
                    <Icon className={`h-4 w-4 ${color}`} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!notif.read && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#C99A45]" />
                      )}
                      <p className="truncate font-semibold text-[#2B1E12]">
                        {notif.title}
                      </p>
                    </div>
                    <p className="mt-0.5 truncate text-[#6B5D4D]">
                      {notif.message}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-[#6B5D4D] tabular-nums">
                  {notif.timestamp}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
