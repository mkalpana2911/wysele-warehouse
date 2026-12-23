'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { clearApiToken } from './api/stockflowApi';
import { LandingPage } from './components/landing/LandingPage';
import {
  getRoleDashboardPath,
  isPublicPath,
} from './config/roleNavigation';
import {
  clearDemoSession,
  loadDemoSession,
  saveDemoSession,
} from './data/demoAuthAccounts';
import type { DemoSessionUser } from './types/auth';
import type { SubscriptionPlan } from './types/saas';

const PageLoading = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FBF6ED] text-xs font-semibold text-[#6B5D4D]">
    Loading page...
  </div>
);

const AboutPage = dynamic(
  () => import('./components/landing/AboutPage').then((m) => m.AboutPage),
  { loading: PageLoading }
);

const ModulesPage = dynamic(
  () => import('./components/landing/ModulesPage').then((m) => m.ModulesPage),
  { loading: PageLoading }
);

const PricingPage = dynamic(
  () => import('./components/landing/PricingPage').then((m) => m.PricingPage),
  { loading: PageLoading }
);

const ComparePage = dynamic(
  () => import('./components/landing/ComparePage').then((m) => m.ComparePage),
  { loading: PageLoading }
);

const LoginPage = dynamic(
  () => import('./components/auth/LoginPage').then((m) => m.LoginPage),
  { loading: PageLoading }
);

const RegisterPage = dynamic(
  () => import('./components/auth/RegisterPage').then((m) => m.RegisterPage),
  { loading: PageLoading }
);

const ActivateInvitePage = dynamic(
  () =>
    import('./components/auth/ActivateInvitePage').then(
      (m) => m.ActivateInvitePage
    ),
  { loading: PageLoading }
);

const AuthenticatedApp = dynamic(
  () =>
    import('./components/AuthenticatedApp').then((m) => m.AuthenticatedApp),
  { loading: PageLoading }
);

function parsePlanFromUrl(fullPath: string): SubscriptionPlan {
  const queryIdx = fullPath.indexOf('?');
  if (queryIdx === -1) return 'Growth';
  const params = new URLSearchParams(fullPath.slice(queryIdx + 1));
  const raw = params.get('plan');
  if (raw === 'Starter' || raw === 'Growth' || raw === 'Enterprise') {
    return raw;
  }
  return 'Growth';
}

interface AppProps {
  initialPathname?: string;
}

export function App({ initialPathname = '/' }: AppProps) {
  const [hydrated, setHydrated] = useState(false);
  const [currentUser, setCurrentUser] = useState<DemoSessionUser | null>(null);
  const [pathname, setPathname] = useState<string>(initialPathname || '/');

  useEffect(() => {
    const rawSession = loadDemoSession();
    const session =
      rawSession && rawSession.role === 'Customer' ? null : rawSession;
    if (rawSession && rawSession.role === 'Customer') {
      clearDemoSession();
    }
    const browserPath =
      `${window.location.pathname || '/'}${window.location.search || ''}`;
    setCurrentUser(session);
    setPathname(browserPath);
    setHydrated(true);
  }, []);

  const navigateTo = (path: string) => {
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== path) {
      window.history.pushState({}, '', path);
      setPathname(path);
      window.scrollTo({ top: 0 });
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setPathname(
        `${window.location.pathname || '/'}${window.location.search || ''}`
      );
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser && !isPublicPath(pathname)) {
      window.history.replaceState({}, '', '/login');
    }
  }, [hydrated, currentUser, pathname]);

  const handleLoginSuccess = (user: DemoSessionUser, rememberMe: boolean) => {
    saveDemoSession(user, rememberMe);
    setCurrentUser(user);
    navigateTo(getRoleDashboardPath(user.role));
  };

  const handleLogout = () => {
    clearDemoSession();
    setCurrentUser(null);
    navigateTo('/login');
  };

  const clearExistingSession = () => {
    clearApiToken();
    clearDemoSession();
    setCurrentUser(null);
    void fetch('/api/saas/auth/logout', { method: 'POST' }).catch(() => {});
  };

  const cleanPath = pathname.split('?')[0];

  if (!hydrated) {
    if (cleanPath === '/activate-invite') {
      return (
        <ActivateInvitePage
          onNavigate={navigateTo}
          onClearSession={clearExistingSession}
        />
      );
    }
    if (cleanPath === '/' || cleanPath === '') {
      return <LandingPage onNavigate={navigateTo} />;
    }
    if (cleanPath === '/about') {
      return <AboutPage onNavigate={navigateTo} />;
    }
    if (cleanPath === '/modules') {
      return <ModulesPage onNavigate={navigateTo} />;
    }
    if (cleanPath === '/pricing') {
      return <PricingPage onNavigate={navigateTo} />;
    }
    if (cleanPath === '/compare') {
      return <ComparePage onNavigate={navigateTo} />;
    }
    return <PageLoading />;
  }

  // Always allow invitation activation regardless of any existing browser session
  if (cleanPath === '/activate-invite') {
    return (
      <ActivateInvitePage
        onNavigate={navigateTo}
        onClearSession={clearExistingSession}
      />
    );
  }

  if (!currentUser) {
    if (cleanPath === '/about') {
      return <AboutPage onNavigate={navigateTo} />;
    }
    if (cleanPath === '/modules') {
      return <ModulesPage onNavigate={navigateTo} />;
    }
    if (cleanPath === '/pricing') {
      return <PricingPage onNavigate={navigateTo} />;
    }
    if (cleanPath === '/compare') {
      return <ComparePage onNavigate={navigateTo} />;
    }
    if (cleanPath === '/register') {
      return (
        <RegisterPage
          initialPlan={parsePlanFromUrl(pathname)}
          onNavigate={navigateTo}
          onRegisterComplete={handleLoginSuccess}
        />
      );
    }
    if (cleanPath === '/login' || !isPublicPath(cleanPath)) {
      return (
        <LoginPage
          onNavigate={navigateTo}
          onLoginSuccess={handleLoginSuccess}
        />
      );
    }
    return <LandingPage onNavigate={navigateTo} />;
  }

  return (
    <AuthenticatedApp
      currentUser={currentUser}
      pathname={cleanPath}
      navigateTo={navigateTo}
      onUpdateCurrentUser={setCurrentUser}
      onLogoutComplete={handleLogout}
    />
  );
}

export default App;
