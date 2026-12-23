'use client';

import React from 'react';
import { X } from 'lucide-react';

interface ModalOverlayProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function ModalOverlay({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  children,
}: ModalOverlayProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`flex max-h-[90vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-2xl border border-[#E5D4B8] bg-white shadow-2xl`}
      >
        {(title || subtitle) && (
          <div className="shrink-0 flex items-start justify-between gap-2 border-b border-[#EFE3CF] bg-[#FBF6EC] px-5 py-3.5">
            <div>
              {subtitle && (
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#C89238]">
                  {subtitle}
                </p>
              )}
              {title && (
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#2B1E12]">
                  {title}
                </h3>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-1 text-[#7A634A] hover:bg-[#EFE3CF] hover:text-[#2B1E12]"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="wf-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {children}
        </div>
      </div>
    </div>
  );
}
