'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  KeyRound,
  LogOut,
  Plus,
  Settings,
  User,
  Warehouse,
} from 'lucide-react';
import type { TenantWarehouse } from '../../types/saas';

export function ProfileMenuButton({
  userName,
  subtitle,
  onLogout,
  variant = 'icon',
  warehouses,
  selectedWarehouseId,
  allowAllWarehouses = false,
  onChangeWarehouse,
  onCreateWarehouse,
  onViewProfile,
  onOpenSettings,
  onChangePassword,
}: {
  userName: string;
  subtitle?: string;
  onLogout: () => void;
  variant?: 'icon' | 'pill';
  warehouses?: TenantWarehouse[];
  selectedWarehouseId?: string;
  allowAllWarehouses?: boolean;
  onChangeWarehouse?: (whId: string) => void;
  onCreateWarehouse?: () => void;
  onViewProfile?: () => void;
  onOpenSettings?: () => void;
  onChangePassword?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const initials =
    userName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'SA';

  const hasSwitcher = Boolean(warehouses && onChangeWarehouse);
  const activeWh =
    selectedWarehouseId && selectedWarehouseId !== 'ALL'
      ? warehouses?.find((w) => w.id === selectedWarehouseId)
      : undefined;
  const isMainAccountActive = !activeWh;
  const activeScopeLabel = activeWh
    ? activeWh.name
    : allowAllWarehouses && warehouses
      ? 'Main Account'
      : undefined;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      {variant === 'pill' ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          title={userName}
          aria-label="Profile menu"
          className="flex cursor-pointer items-center gap-2.5 rounded-full py-1 pl-1 pr-2.5 text-left transition hover:bg-[#F7EFE0]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3D2A19] to-[#23170D] text-[11px] font-bold tracking-wide text-[#F7DF9E] shadow-xs">
            {initials}
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-xs font-semibold text-[#2B1E12]">
              {userName}
            </span>
            {hasSwitcher && activeScopeLabel && (
              <span className="block max-w-[140px] truncate text-[10px] font-medium text-[#8A7055]">
                {activeScopeLabel}
              </span>
            )}
          </span>
          <ChevronDown className="hidden h-3.5 w-3.5 text-[#8A7055] sm:inline" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          title={userName}
          aria-label="Profile menu"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] text-[#493722] transition hover:bg-[#EFE2CC]"
        >
          <User className="h-4 w-4" />
        </button>
      )}

      {open && (
        <div
          className={`absolute right-0 z-50 mt-2 rounded-2xl border border-[#E5D4B8] bg-white p-2 shadow-xl ${
            hasSwitcher ? 'w-72' : 'w-52'
          }`}
        >
          {/* Main Account Header Card (unified view across all location pages) */}
          <div
            className={`rounded-xl border p-2.5 transition ${
              hasSwitcher && allowAllWarehouses && isMainAccountActive
                ? 'border-[#E5C98E] bg-[#FBF3E0]'
                : 'border-transparent bg-[#FBF6EC]'
            }`}
          >
            {hasSwitcher && allowAllWarehouses && onChangeWarehouse ? (
              <button
                type="button"
                onClick={() => {
                  onChangeWarehouse('ALL');
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-2 text-left"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3D2A19] to-[#23170D] text-xs font-bold text-[#F7DF9E]">
                    {initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#2B1E12]">
                      {userName}
                    </p>
                    <p className="truncate text-[10px] text-[#7A634A]">
                      {isMainAccountActive
                        ? subtitle ?? 'Main Account'
                        : 'Switch back to Main Account'}
                    </p>
                  </div>
                </div>
                {isMainAccountActive && (
                  <Check className="h-4 w-4 shrink-0 text-[#C89238]" />
                )}
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3D2A19] to-[#23170D] text-xs font-bold text-[#F7DF9E]">
                  {initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#2B1E12]">
                    {userName}
                  </p>
                  {subtitle && (
                    <p className="truncate text-[10px] text-[#7A634A]">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
            )}
            {(onViewProfile || onOpenSettings || onChangePassword) && (
              <div className="mt-2 space-y-1 border-t border-[#EADBC3] pt-2">
                {onViewProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onViewProfile();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] font-semibold text-[#2B1E12] transition hover:bg-[#EFE2CC]"
                  >
                    <User className="h-3.5 w-3.5 text-[#C89238]" />
                    My Profile
                  </button>
                )}
                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenSettings();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] font-semibold text-[#2B1E12] transition hover:bg-[#EFE2CC]"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#C89238]" />
                    Account Settings
                  </button>
                )}
                {onChangePassword && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onChangePassword();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] font-semibold text-[#2B1E12] transition hover:bg-[#EFE2CC]"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-[#C89238]" />
                    Change Password
                  </button>
                )}
              </div>
            )}
          </div>

          {/* FB Pages-Style Location Pages Switcher & Create */}
          {hasSwitcher && warehouses && onChangeWarehouse && (
            <div className="mt-2 border-t border-[#F0E5D3] pt-2">
              <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#8A7055]">
                Location Pages ({warehouses.length})
              </p>
              <div className="max-h-56 space-y-1 overflow-y-auto">
                {warehouses.map((w) => {
                  const isActive = selectedWarehouseId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        onChangeWarehouse(w.id);
                        setOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                        isActive
                          ? 'bg-[#FBF3E0] text-[#2B1E12]'
                          : 'text-[#4A321F] hover:bg-[#FBF6EC]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#F4D58B] to-[#C89238] text-[#22160C]">
                          <Warehouse className="h-3.5 w-3.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">
                            {w.name}
                          </span>
                          <span className="block truncate text-[10px] text-[#7A634A]">
                            {w.code} · {w.city}
                          </span>
                        </span>
                      </span>
                      {isActive && (
                        <Check className="h-4 w-4 shrink-0 text-[#C89238]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {onCreateWarehouse && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onCreateWarehouse();
                  }}
                  className="mt-1.5 flex w-full cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#D6BA8A] bg-[#FBF6EC] px-2.5 py-2 text-xs font-bold text-[#8A611E] transition hover:bg-[#F3E6CE]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create New Warehouse
                </button>
              )}
            </div>
          )}

          {/* Sign Out */}
          <div className="mt-2 border-t border-[#F0E5D3] pt-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
