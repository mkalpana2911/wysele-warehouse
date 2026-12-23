import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import type { DemoAuthRole } from '../types/auth';

export const SAAS_SESSION_COOKIE = 'wf_session';
const TOKEN_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface JwtSessionPayload {
  sub: string;
  name: string;
  email: string;
  role: DemoAuthRole;
  tenantId: string | null;
  assignedWarehouseId: string | null;
  assignedWarehouseIds?: string[];
  allWarehouses: boolean;
  purpose?: 'session' | 'agreement_sign';
  iat: number;
  exp: number;
}

function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && !configured.includes('replace_with_strong')) {
    return configured;
  }
  // Stable dev-only fallback secret derived from cwd; always set JWT_SECRET in production.
  return crypto
    .createHash('sha256')
    .update(`wareflow-dev-jwt:${process.cwd()}`)
    .digest('hex');
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): Buffer {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return Buffer.from(normalized, 'base64');
}

export function signJwt(
  claims: Omit<JwtSessionPayload, 'iat' | 'exp'>,
  ttlSeconds = TOKEN_TTL_SECONDS
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: JwtSessionPayload = {
    ...claims,
    iat: now,
    exp: now + ttlSeconds,
  };
  const headerB64 = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${headerB64}.${payloadB64}`;
  const sig = crypto
    .createHmac('sha256', getJwtSecret())
    .update(signingInput)
    .digest();
  return `${signingInput}.${base64UrlEncode(sig)}`;
}

export function verifyJwt(token: string): JwtSessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;
    const signingInput = `${headerB64}.${payloadB64}`;
    const expected = crypto
      .createHmac('sha256', getJwtSecret())
      .update(signingInput)
      .digest();
    const actual = base64UrlDecode(sigB64);
    if (expected.length !== actual.length) return null;
    if (!crypto.timingSafeEqual(expected, actual)) return null;

    const payload = JSON.parse(
      base64UrlDecode(payloadB64).toString('utf8')
    ) as JwtSessionPayload;
    if (!payload.sub || !payload.email || !payload.role || !payload.exp) {
      return null;
    }
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp <= now) return null;
    return payload;
  } catch {
    return null;
  }
}

export function signAgreementToken(claims: {
  sub: string;
  name: string;
  email: string;
  tenantId: string;
}): string {
  return signJwt(
    {
      ...claims,
      role: 'Warehouse Owner',
      assignedWarehouseId: null,
      allWarehouses: true,
      purpose: 'agreement_sign',
    },
    60 * 30 // 30 minutes to complete signature
  );
}

export function verifyAgreementToken(
  request: Request,
  tenantId: string
): JwtSessionPayload | null {
  const token = extractTokenFromRequest(request);
  if (!token) return null;
  const payload = verifyJwt(token);
  if (!payload || payload.purpose !== 'agreement_sign') return null;
  if (payload.tenantId !== tenantId) return null;
  return payload;
}

export function extractTokenFromRequest(request: Request): string | null {
  const auth = request.headers.get('authorization');
  if (auth?.startsWith('Bearer ')) {
    const bearer = auth.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookieHeader = request.headers.get('cookie') ?? '';
  for (const chunk of cookieHeader.split(';')) {
    const [rawKey, ...rest] = chunk.trim().split('=');
    if (rawKey === SAAS_SESSION_COOKIE) {
      const val = rest.join('=').trim();
      if (val) return decodeURIComponent(val);
    }
  }
  return null;
}

export function requireSaasAuth(
  request: Request
):
  | { ok: true; session: JwtSessionPayload }
  | { ok: false; response: NextResponse } {
  const token = extractTokenFromRequest(request);
  if (!token) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Authentication required. Please sign in.' },
        { status: 401 }
      ),
    };
  }
  const session = verifyJwt(token);
  if (!session || session.purpose === 'agreement_sign') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Invalid or expired session token.' },
        { status: 401 }
      ),
    };
  }
  return { ok: true, session };
}

export function requireSaasRoles(
  session: JwtSessionPayload,
  allowedRoles: DemoAuthRole[]
): NextResponse | null {
  if (!allowedRoles.includes(session.role)) {
    return NextResponse.json(
      { error: `Forbidden: role ${session.role} cannot perform this action.` },
      { status: 403 }
    );
  }
  return null;
}

/**
 * Strictly enforces multi-tenant data isolation.
 * - SaaS Super Admin may access any requested tenant (or all when omitted).
 * - Every other role is ALWAYS locked to their own JWT tenantId.
 * - If a non-admin requests a different tenantId, returns 403 Forbidden.
 */
export function resolveAuthorizedTenantId(
  session: JwtSessionPayload,
  requestedTenantId?: string | null
):
  | { ok: true; tenantId: string | null }
  | { ok: false; response: NextResponse } {
  const cleanReq = requestedTenantId?.trim() || null;
  if (session.role === 'SaaS Super Admin') {
    return { ok: true, tenantId: cleanReq };
  }
  if (!session.tenantId) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Your account is not bound to an active tenant workspace.' },
        { status: 403 }
      ),
    };
  }
  if (cleanReq && cleanReq !== session.tenantId) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            'Cross-tenant access denied. You can only access your own warehouse workspace.',
        },
        { status: 403 }
      ),
    };
  }
  return { ok: true, tenantId: session.tenantId };
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(SAAS_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: TOKEN_TTL_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SAAS_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
