import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_COOKIE = 'wf_session';

const PROTECTED_API_PREFIXES = [
  '/api/saas/bootstrap',
  '/api/saas/warehouses',
  '/api/saas/employees',
  '/api/saas/roles',
  '/api/saas/inventory',
  '/api/saas/tasks',
  '/api/saas/support',
  '/api/saas/suppliers',
  '/api/saas/gate-passes',
  '/api/saas/tenants/',
];

const PROTECTED_PAGE_PREFIXES = [
  '/saas-admin',
  '/owner',
  '/warehouse-manager',
  '/inventory',
  '/warehouse',
  '/admin',
  '/auditor',
  '/fulfilment',
  '/customer',
];

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com")'
  );
  response.headers.set(
    'Content-Security-Policy',
    "base-uri 'self'; object-src 'none'; frame-ancestors 'none';"
  );
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    );
  }
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasBearer = request.headers
    .get('authorization')
    ?.startsWith('Bearer ');
  const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const hasSession = hasBearer || hasCookie;

  // Allow public invitation activation endpoint without an existing session
  if (pathname === '/api/saas/employees/activate') {
    return applySecurityHeaders(NextResponse.next());
  }

  // Enforce optimistic session presence on protected SaaS API routes.
  // Full cryptographic JWT verification + RBAC + tenant isolation runs in each route handler.
  if (PROTECTED_API_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    if (!hasSession) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: 'Authentication required. Please sign in.' },
          { status: 401 }
        )
      );
    }
    return applySecurityHeaders(NextResponse.next());
  }

  // Allow public SaaS endpoints (auth login/logout, registration POST, Razorpay webhook)
  if (pathname === '/api/saas/tenants' && request.method === 'GET') {
    if (!hasSession) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: 'Authentication required.' },
          { status: 401 }
        )
      );
    }
  }

  // Redirect unauthenticated browser navigations away from private portals
  if (
    PROTECTED_PAGE_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    if (!hasCookie) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    '/api/saas/:path*',
    '/api/payments/:path*',
    '/saas-admin/:path*',
    '/owner/:path*',
    '/warehouse/:path*',
    '/admin/:path*',
    '/auditor/:path*',
    '/fulfilment/:path*',
  ],
};
