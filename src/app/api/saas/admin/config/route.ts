import { NextResponse } from 'next/server';
import {
  INITIAL_SA_PAYMENTS,
  INITIAL_SA_PLANS,
  INITIAL_SA_ROLES,
  INITIAL_SA_SETTINGS,
} from '../../../../../data/mockSuperAdminData';
import { requireSaasAuth, requireSaasRoles } from '../../../../../lib/jwtAuth';
import { loadSaasState, mutateSaasState } from '../../../../../lib/saasRepository';

export async function GET(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const deny = requireSaasRoles(auth.session, ['SaaS Super Admin']);
  if (deny) return deny;

  const { data } = await loadSaasState();
  const config = data.adminConfig ?? {
    plans: INITIAL_SA_PLANS,
    payments: INITIAL_SA_PAYMENTS,
    roles: INITIAL_SA_ROLES,
    settings: INITIAL_SA_SETTINGS,
  };

  return NextResponse.json({ ok: true, config });
}

export async function PUT(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const deny = requireSaasRoles(auth.session, ['SaaS Super Admin']);
  if (deny) return deny;

  let body: {
    plans?: unknown[];
    payments?: unknown[];
    roles?: unknown[];
    settings?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const next = await mutateSaasState((current) => {
    const prev = current.adminConfig ?? {
      plans: INITIAL_SA_PLANS,
      payments: INITIAL_SA_PAYMENTS,
      roles: INITIAL_SA_ROLES,
      settings: INITIAL_SA_SETTINGS,
    };
    return {
      ...current,
      adminConfig: {
        plans: body.plans ?? prev.plans,
        payments: body.payments ?? prev.payments,
        roles: body.roles ?? prev.roles,
        settings: body.settings ?? prev.settings,
      },
    };
  });

  return NextResponse.json({ ok: true, config: next.adminConfig });
}
