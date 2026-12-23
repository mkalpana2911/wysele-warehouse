'use client';

import React, { useState } from 'react';
import { CheckCircle2, Loader2, RotateCcw } from 'lucide-react';
import type { TenantAccount } from '../../types/saas';
import { ModalOverlay } from '../common/ModalOverlay';

const MISSING_DETAIL_PRESETS = [
  'Missing or unclear GST / CIN certificate',
  'Address proof document is unreadable or expired',
  'Business address is incomplete (missing city / PIN)',
  'Primary warehouse capacity or floor details missing',
  'Owner phone number or ID needs re-verification',
];

export function OwnerMissingDetailsModal({
  open,
  owner,
  onClose,
  onSent,
}: {
  open: boolean;
  owner: TenantAccount;
  onClose: () => void;
  onSent: (updated: TenantAccount) => void;
}) {
  const [message, setMessage] = useState(
    owner.missingDetailsMessage ?? ''
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const togglePreset = (preset: string) => {
    setError(null);
    setMessage((prev) => {
      if (prev.includes(preset)) {
        return prev
          .split('\n')
          .filter((l) => l.trim() !== preset)
          .join('\n')
          .trim();
      }
      return prev.trim() ? `${prev.trim()}\n${preset}` : preset;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setError(
        'Please select or type which details are missing (at least 5 characters).'
      );
      return;
    }

    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/saas/tenants/${owner.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'requestMissingDetails',
          reason: trimmed,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        tenants?: TenantAccount[];
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not send request to owner.');
      }
      const updated = data.tenants?.find((t) => t.id === owner.id);
      if (updated) onSent(updated);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to resend for missing details.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      subtitle="Keep Pending · Do Not Reject"
      title={
        <>
          <RotateCcw className="h-4 w-4 text-amber-600" />
          Resend for Missing Details
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <p className="text-[#6E5840]">
          Send <strong>{owner.businessName}</strong> back to{' '}
          <strong>{owner.ownerEmail}</strong> to update missing details or
          documents. Their application will remain{' '}
          <strong className="text-amber-800">Pending Approval</strong> (not
          rejected).
        </p>

        {error && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
            {error}
          </p>
        )}

        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-[#6E5840]">
            Quick-select missing items:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {MISSING_DETAIL_PRESETS.map((preset) => {
              const selected = message.includes(preset);
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => togglePreset(preset)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                    selected
                      ? 'border-amber-500 bg-amber-50 text-amber-900'
                      : 'border-[#E5D4B8] bg-[#FBF6EC] text-[#5A4632] hover:bg-[#F3E6CE]'
                  }`}
                >
                  {selected && <CheckCircle2 className="h-3 w-3 text-amber-600" />}
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        <label className="block font-medium text-[#4A321F]">
          Message to Owner *
          <textarea
            rows={4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setError(null);
            }}
            placeholder="Describe which missing details or documents the owner should upload/update..."
            className="mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] p-3 text-xs text-[#2B1E12] placeholder:text-[#9A8265] focus:border-amber-500 focus:bg-white focus:outline-none"
          />
        </label>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#E5D4B8] px-4 py-2 font-semibold text-[#7A634A]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={sending}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 font-bold text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {sending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending...
              </>
            ) : (
              <>
                <RotateCcw className="h-3.5 w-3.5" /> Resend to Owner
              </>
            )}
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}
