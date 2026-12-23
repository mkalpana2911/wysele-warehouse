'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

interface InvitePreview {
  kind?: 'owner' | 'employee';
  employee: {
    fullName: string;
    email: string;
    roleName: string;
    designation?: string;
    joiningDate: string;
  };
  inviteExpiresAt?: string;
  tenantName: string;
  warehouseNames: string[];
}

export function ActivateInvitePage({
  onNavigate,
  onClearSession,
}: {
  onNavigate: (path: string) => void;
  onClearSession?: () => void;
}) {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [invite, setInvite] = useState<InvitePreview | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('token')?.trim() ?? '';
    setToken(t);
    if (!t) {
      setError('Missing invitation token. Please use the link from your email.');
      setLoading(false);
      return;
    }

    fetch(`/api/saas/employees/activate?token=${encodeURIComponent(t)}`)
      .then(async (res) => {
        const data = (await res.json()) as InvitePreview & {
          ok?: boolean;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Invalid or expired invitation link.');
        }
        setInvite(data);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : 'Unable to verify invitation.'
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/saas/employees/activate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Account activation failed.');
      }
      onClearSession?.();
      setActivated(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Account activation failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!activated) return;
    const timer = window.setTimeout(() => {
      onClearSession?.();
      onNavigate('/login');
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [activated, onClearSession, onNavigate]);

  const goToLogin = () => {
    onClearSession?.();
    onNavigate('/login');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF6ED] p-4 text-[#493722]">
      <div className="w-full max-w-md rounded-3xl border border-[#EDE3D4] bg-white p-7 shadow-xl">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C99A45] text-sm font-bold text-white">
            W
          </div>
          <div>
            <p className="text-base font-bold leading-none text-[#493722]">
              WareFlow
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C99A45]">
              {invite?.kind === 'owner'
                ? 'Warehouse Owner Account Activation'
                : 'Employee Invitation Activation'}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs font-semibold text-[#6B5D4D]">
            <Loader2 className="h-4 w-4 animate-spin text-[#C99A45]" />
            <span>Verifying invitation link...</span>
          </div>
        ) : activated && invite ? (
          <div className="space-y-4 rounded-2xl border border-[#E5C98E] bg-[#FAF3E6] p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#5C6F54]" />
            <div>
              <h1 className="text-lg font-bold text-[#493722]">
                Account Activated
              </h1>
              <p className="mt-1 text-xs text-[#6B5D4D]">
                Welcome <strong>{invite.employee.fullName}</strong>! Sign in at
                the WareFlow login page with{' '}
                <strong className="text-[#493722]">{invite.employee.email}</strong>{' '}
                to open your <strong>{invite.employee.roleName}</strong> workspace.
              </p>
              <p className="mt-1.5 text-[11px] font-semibold text-[#8A7055]">
                Redirecting to login page...
              </p>
            </div>
            <button
              type="button"
              onClick={goToLogin}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C99A45] py-2.5 text-xs font-bold text-white hover:bg-[#B48534]"
            >
              <span>Proceed to Log In</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : !invite ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error || 'Invalid invitation link.'}</span>
            </div>
            <button
              type="button"
              onClick={goToLogin}
              className="w-full cursor-pointer rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] py-2.5 text-xs font-semibold text-[#493722]"
            >
              Back to Log In
            </button>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="space-y-4">
            <div>
              <h1 className="text-xl font-bold text-[#493722]">
                Set Your Account Password
              </h1>
              <p className="mt-1 text-xs text-[#6B5D4D]">
                Complete your activation for{' '}
                <strong className="text-[#493722]">{invite.tenantName}</strong>.
              </p>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-[#EDE3D4] bg-[#FBF6ED] p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6B5D4D]">
                  {invite.kind === 'owner' ? 'Warehouse Owner' : 'Employee'}
                </span>
                <span className="font-bold text-[#493722]">
                  {invite.employee.fullName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6B5D4D]">Work Email</span>
                <span className="font-medium text-[#493722]">
                  {invite.employee.email}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6B5D4D]">Assigned Role</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[11px] font-bold text-[#493722]">
                  <ShieldCheck className="h-3 w-3 text-[#C99A45]" />
                  {invite.employee.roleName}
                </span>
              </div>
              {invite.employee.designation && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6B5D4D]">Designation</span>
                  <span className="font-semibold text-[#493722]">
                    {invite.employee.designation}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6B5D4D]">Warehouse</span>
                <span className="inline-flex items-center gap-1 truncate font-semibold text-[#493722]">
                  <Building2 className="h-3 w-3 shrink-0 text-[#C99A45]" />
                  {invite.warehouseNames.join(', ') || 'Assigned Hub'}
                </span>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="act-pass" className="text-xs font-semibold text-[#493722]">
                  Create Password *
                </label>
                <div className="relative">
                  <input
                    id="act-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="h-10 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED]/60 px-3 pr-10 text-xs outline-none focus:border-[#C99A45] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#887A68]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="act-confirm" className="text-xs font-semibold text-[#493722]">
                  Confirm Password *
                </label>
                <input
                  id="act-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="h-10 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED]/60 px-3 text-xs outline-none focus:border-[#C99A45] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C99A45] py-3 text-xs font-bold text-white shadow-xs hover:bg-[#B48534] disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Activating...</span>
                </>
              ) : (
                <>
                  <span>Activate Account</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
