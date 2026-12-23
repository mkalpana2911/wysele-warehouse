'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';

export interface NotificationDropdownItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority?: 'High' | 'Normal';
}

export function NotificationBellDropdown({
  unreadCount,
  items = [],
  onMarkRead,
  onMarkAllRead,
  buttonClassName,
}: {
  unreadCount?: number;
  items?: NotificationDropdownItem[];
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  onViewAll?: () => void;
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'all' | 'unread'>('all');
  const ref = useRef<HTMLDivElement>(null);

  const computedUnread =
    unreadCount ?? items.filter((item) => !item.read).length;

  const visibleItems = useMemo(
    () => (tab === 'unread' ? items.filter((item) => !item.read) : items),
    [items, tab]
  );

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={
          buttonClassName ??
          'relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#FBF6EC] text-[#2B1E12] transition hover:bg-[#F3E6CE]'
        }
        aria-label="Notifications"
        aria-expanded={open}
        title="Notifications"
      >
        <Bell className="h-[18px] w-[18px]" />
        {computedUnread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#D94F3D] px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
            {computedUnread > 9 ? '9+' : computedUnread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 z-50 mt-2 w-[360px] max-w-[calc(100vw-2rem)] sm:w-[420px] overflow-hidden rounded-2xl border border-[#E5D4B8] bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#EFE3CF] bg-[#FBF6EC] px-4 py-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#C99A45]" />
              <span className="text-xs font-bold text-[#2B1E12]">
                Notifications ({items.length})
              </span>
              {computedUnread > 0 && (
                <span className="rounded-full bg-[#EFE2CC] px-2 py-0.5 text-[10px] font-bold text-[#8A611E]">
                  {computedUnread} unread
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {computedUnread > 0 && onMarkAllRead && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-bold text-[#C89238] hover:underline"
                >
                  <CheckCheck className="h-3 w-3" />
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="cursor-pointer rounded-md p-1 text-[#7A634A] hover:bg-[#EFE2CC] hover:text-[#2B1E12]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 border-b border-[#F3EDE2] bg-[#FAF5EC] px-4 py-2 text-[11px]">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 font-semibold transition ${
                tab === 'all'
                  ? 'bg-[#C99A45] text-white'
                  : 'text-[#6B5D4D] hover:bg-[#EFE2CC]'
              }`}
            >
              All ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('unread')}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 font-semibold transition ${
                tab === 'unread'
                  ? 'bg-[#C99A45] text-white'
                  : 'text-[#6B5D4D] hover:bg-[#EFE2CC]'
              }`}
            >
              Unread ({computedUnread})
            </button>
          </div>

          <div className="wf-scroll max-h-[420px] divide-y divide-[#F3EDE2] overflow-y-auto">
            {visibleItems.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-[#7A634A]">
                {tab === 'unread'
                  ? 'No unread notifications.'
                  : "You're all caught up!"}
              </p>
            ) : (
              visibleItems.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-start gap-2.5 px-4 py-3 text-xs transition hover:bg-[#FBF6EC]/70 ${
                    item.read ? 'bg-white' : 'bg-[#FFF9ED]'
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      item.read ? 'bg-transparent' : 'bg-[#D94F3D]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#2B1E12]">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[10px] text-[#9A8265]">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#6E5840]">
                      {item.message}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      {item.priority === 'High' && (
                        <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-700">
                          High
                        </span>
                      )}
                      {!item.read && onMarkRead && (
                        <button
                          type="button"
                          onClick={() => onMarkRead(item.id)}
                          className="cursor-pointer text-[10px] font-bold text-[#C89238] hover:underline"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
