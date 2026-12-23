'use client';

import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Boxes,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FileSignature,
  Loader2,
  Shield,
  Warehouse,
} from 'lucide-react';
import { setApiToken } from '../../api/stockflowApi';
import {
  authenticateDemoAccount,
  DEMO_ACCOUNTS,
} from '../../data/demoAuthAccounts';
import { loadStoredUsers } from '../../data/mockUsersData';
import type { DemoAuthRole, DemoSessionUser } from '../../types/auth';
import type { TenantAccount } from '../../types/saas';
import type { SystemUser } from '../../types/users';
import { AgreementContractModal } from '../super-admin/AgreementContractModal';

interface LoginPageProps {
  directoryUsers?: SystemUser[];
  onNavigate: (path: string) => void;
  onLoginSuccess: (user: DemoSessionUser, rememberMe: boolean) => void;
  onLoginBlocked?: (
    email: string,
    reason: string,
    blockedUser?: SystemUser
  ) => void;
}

const ROLE_ICONS: Record<
  DemoAuthRole,
  React.ComponentType<{ className?: string }>
> = {
  'SaaS Super Admin': Shield,
  'Warehouse Owner': Building2,
  'Warehouse Manager': Briefcase,
  'Inventory Manager': Boxes,
  Admin: Shield,
  'Fulfilment Manager': Briefcase,
  'Warehouse Operator': Warehouse,
  Auditor: Eye,
  Customer: Building2,
};

const QUICK_DEMO_ACCOUNTS = DEMO_ACCOUNTS.filter(
  (acc) => acc.id === 'SAAS-001'
);

function getShortScope(acc: (typeof DEMO_ACCOUNTS)[number]): string {
  if (acc.role === 'SaaS Super Admin') return 'Super Admin · Platform control';
  return acc.tenantName ?? 'Platform control';
}

export function LoginPage({
  directoryUsers,
  onNavigate,
  onLoginSuccess,
  onLoginBlocked,
}: LoginPageProps) {
  const [storedUsers] = useState<SystemUser[]>(
    () => directoryUsers ?? loadStoredUsers()
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demoExpanded, setDemoExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingSignature, setPendingSignature] = useState<{
    token: string;
    tenant: TenantAccount;
  } | null>(null);
  const [showSignModal, setShowSignModal] = useState(false);

  const attemptSignIn = async (targetEmail: string, targetPassword: string) => {
    if (isSubmitting) return;
    setError(null);
    setPendingSignature(null);
    const trimmedEmail = targetEmail.trim();
    if (!trimmedEmail) {
      setError('Email address is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!targetPassword) {
      setError('Password is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const saasRes = await fetch('/api/saas/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password: targetPassword }),
      });
      if (saasRes.ok) {
        const data = (await saasRes.json()) as {
          ok?: boolean;
          token?: string;
          user?: DemoSessionUser;
        };
        if (data.ok && data.token && data.user) {
          setApiToken(data.token, rememberMe);
          onLoginSuccess(data.user, rememberMe);
          return;
        }
      } else {
        const errData = (await saasRes.json().catch(() => ({}))) as {
          code?: string;
          error?: string;
          signingToken?: string;
          pendingTenant?: TenantAccount;
        };
        if (
          errData.code === 'PENDING_SIGNATURE' &&
          errData.signingToken &&
          errData.pendingTenant
        ) {
          setPendingSignature({
            token: errData.signingToken,
            tenant: errData.pendingTenant,
          });
          setError(
            errData.error ||
            'Digital agreement signature is pending. Please sign the agreement to activate your account.'
          );
          return;
        }
        if (saasRes.status === 403 || saasRes.status === 429) {
          setError(
            errData.error ||
            'Access restricted. Please verify your workspace approval status.'
          );
          return;
        }
      }

      const result = authenticateDemoAccount(
        trimmedEmail,
        targetPassword,
        storedUsers
      );
      if (!result.ok) {
        setError(result.reason);
        onLoginBlocked?.(trimmedEmail, result.reason, result.blockedUser);
        return;
      }

      onLoginSuccess(result.user, rememberMe);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    attemptSignIn(email, password);
  };

  const handleQuickLogin = (accEmail: string, accPassword: string) => {
    setEmail(accEmail);
    setPassword(accPassword);
    attemptSignIn(accEmail, accPassword);
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-white text-[#493722]">
      {/* Left Full-Bleed Warehouse Visual (65% width on desktop) */}
      <div className="relative hidden lg:block lg:col-span-7 xl:col-span-8 min-h-screen overflow-hidden bg-[#1C140C]">
        <img
          src="/images/wareflow-auth-side.jpg"
          alt="Warehouse operations manager holding a tablet in a modern storage aisle"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#140E08]/75 via-[#140E08]/10 to-transparent"
        />
        <div className="absolute bottom-8 left-10 right-8 flex items-end justify-between gap-4 text-white">
          <div className="max-w-lg">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#E5C98E]">
              WareFlow Cloud SaaS
            </p>
            <p className="mt-1 text-2xl font-bold leading-snug">
              Multi-Warehouse Inventory, Packing &amp; Dispatch Control
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-[#140E08]/65 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#140E08]/85 transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#E5C98E]" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>

      {/* Right Crisp White Auth Panel (35% width on desktop) */}
      <div className="lg:col-span-5 xl:col-span-4 flex min-h-screen flex-col justify-between bg-white px-6 py-8 sm:px-10 lg:px-12">
        {/* Top Brand Header */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C99A45] text-sm font-bold text-white">
              W
            </div>
            <span className="text-base font-bold tracking-tight text-[#493722]">
              WareFlow
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/register')}
            className="text-xs font-semibold text-[#C99A45] hover:underline cursor-pointer"
          >
            New Onboarding →
          </button>
        </div>

        {/* Center Clean Log In Form */}
        <div className="mx-auto w-full max-w-sm py-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#493722]">Log In</h1>
            <p className="mt-1 text-xs text-[#6B5D4D]">
              Sign in to access your WareFlow warehouse portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="space-y-2">
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {pendingSignature && (
                  <button
                    type="button"
                    onClick={() => setShowSignModal(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#C99A45] bg-[#FAF3E6] px-3 py-2 text-xs font-bold text-[#493722] hover:bg-[#F3E6CE] cursor-pointer"
                  >
                    <FileSignature className="h-4 w-4 text-[#C99A45]" />
                    <span>Sign Digital Agreement Now</span>
                  </button>
                )}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="sr-only">
                Work Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work Email"
                className="w-full rounded-lg border border-[#D9CEBC] bg-white px-3.5 py-2.5 text-sm text-[#493722] placeholder:text-[#9B8E7E] outline-none transition focus:border-[#C99A45] focus:ring-2 focus:ring-[#C99A45]/15"
              />
            </div>

            <div className="relative">
              <label htmlFor="login-password" className="sr-only">
                Password
              </label>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-[#D9CEBC] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#493722] placeholder:text-[#9B8E7E] outline-none transition focus:border-[#C99A45] focus:ring-2 focus:ring-[#C99A45]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#887A68] hover:text-[#493722] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-[#6B5D4D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#D6B779] accent-[#C99A45]"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => setDemoExpanded((prev) => !prev)}
                className="font-semibold text-[#C99A45] hover:underline cursor-pointer"
              >
                Demo Credentials
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#C99A45] py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#B48534] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Logging In...</span>
                </>
              ) : (
                <span>Log In</span>
              )}
            </button>
          </form>

          {/* Divider + Quick Demo Portals Toggle */}
          <div className="space-y-3">
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#EDE3D4]" />
              <span className="mx-3 text-[10px] font-bold uppercase tracking-wider text-[#9B8E7E]">
                OR
              </span>
              <div className="flex-grow border-t border-[#EDE3D4]" />
            </div>

            <button
              type="button"
              onClick={() => setDemoExpanded((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-lg border border-[#EDE3D4] bg-[#FBF6ED] px-3.5 py-2.5 text-xs font-semibold text-[#493722] hover:border-[#C99A45] transition cursor-pointer"
            >
              <span>Quick Access — Super Admin</span>
              {demoExpanded ? (
                <ChevronUp className="h-4 w-4 text-[#C99A45]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#C99A45]" />
              )}
            </button>

            {demoExpanded && (
              <div className="wf-scroll grid grid-cols-1 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
                {QUICK_DEMO_ACCOUNTS.map((acc) => {
                  const Icon = ROLE_ICONS[acc.role];
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleQuickLogin(acc.email, acc.password)}
                      className="flex items-center justify-between gap-2.5 rounded-lg border border-[#EDE3D4] bg-white px-3 py-2 text-left transition hover:border-[#C99A45] hover:bg-[#FAF3E6] cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#FAF3E6] text-[#C99A45]">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#493722]">
                            {acc.role}
                          </p>
                          <p className="truncate text-[10px] text-[#6B5D4D]">
                            {getShortScope(acc)}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#C99A45]" />
                    </button>
                  );
                })}
              </div>
            )}

            <p className="pt-2 text-center text-xs text-[#6B5D4D]">
              Need a warehouse workspace?{' '}
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="font-bold text-[#C99A45] hover:underline cursor-pointer"
              >
                Company Onboarding
              </button>
            </p>
          </div>
        </div>

        {/* Bottom Subtle Copyright */}
        <div className="flex items-center justify-between text-[11px] text-[#9B8E7E]">
          <span>© 2026 WareFlow</span>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hover:text-[#493722] lg:hidden cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>

      {showSignModal && pendingSignature && (
        <AgreementContractModal
          owner={pendingSignature.tenant}
          viewerRole="owner"
          authToken={pendingSignature.token}
          onClose={() => setShowSignModal(false)}
          onAgreementUpdated={(updated) => {
            if (updated.status === 'Active') {
              setShowSignModal(false);
              setPendingSignature(null);
              setError(null);
              void attemptSignIn(email, password);
            }
          }}
        />
      )}
    </div>
  );
}
