import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  requireSaasRoles,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import { loadSaasState, mutateSaasState } from '../../../../lib/saasRepository';
import type { DemoAuthRole } from '../../../../types/auth';

const ERP_WRITER_ROLES: DemoAuthRole[] = [
  'SaaS Super Admin',
  'Warehouse Owner',
  'Warehouse Manager',
  'Inventory Manager',
];

export async function GET(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const scope = resolveAuthorizedTenantId(
    auth.session,
    searchParams.get('tenantId')
  );
  if (!scope.ok) return scope.response;

  const tenantId = scope.tenantId ?? auth.session.tenantId;
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId is required.' }, { status: 400 });
  }

  const { data } = await loadSaasState();
  return NextResponse.json({
    ok: true,
    ownerErp: data.ownerErp?.[tenantId] ?? {},
    inventoryExtra: data.inventoryExtra?.[tenantId] ?? {},
    auditorExtra: data.auditorExtra?.[tenantId] ?? {},
    managerExtra: data.managerExtra?.[tenantId] ?? {},
  });
}

export async function PUT(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  let body: {
    tenantId?: string;
    namespace?: 'ownerErp' | 'inventoryExtra' | 'auditorExtra' | 'managerExtra';
    patch?: Record<string, unknown>;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? auth.session.tenantId;
  if (!tenantId || !body.namespace || !body.patch) {
    return NextResponse.json(
      { error: 'tenantId, namespace, and patch are required.' },
      { status: 400 }
    );
  }

  if (body.namespace === 'auditorExtra') {
    const deny = requireSaasRoles(auth.session, [
      'SaaS Super Admin',
      'Warehouse Owner',
      'Auditor',
    ]);
    if (deny) return deny;
  } else {
    const deny = requireSaasRoles(auth.session, ERP_WRITER_ROLES);
    if (deny) return deny;
  }

  const ns = body.namespace;
  const next = await mutateSaasState((current) => {
    const existingMap = current[ns] ?? {};
    const prevTenantData = existingMap[tenantId] ?? {};
    return {
      ...current,
      [ns]: {
        ...existingMap,
        [tenantId]: {
          ...prevTenantData,
          ...body.patch,
        },
      },
    };
  });

  return NextResponse.json({
    ok: true,
    data: next[ns]?.[tenantId] ?? {},
  });
}
