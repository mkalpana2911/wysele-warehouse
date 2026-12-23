import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  requireSaasRoles,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import { mutateSaasState } from '../../../../lib/saasRepository';
import type { TenantWarehouse } from '../../../../types/saas';

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, [
    'SaaS Super Admin',
    'Warehouse Owner',
    'Warehouse Manager',
  ]);
  if (roleDeny) return roleDeny;

  const body = (await request.json()) as {
    tenantId: string;
    actorName: string;
    actorRole: string;
    warehouse: Omit<TenantWarehouse, 'id' | 'tenantId'>;
  };

  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;

  if (!tenantId || !body.warehouse?.name || !body.warehouse?.code) {
    return NextResponse.json(
      { error: 'tenantId and warehouse details are required.' },
      { status: 400 }
    );
  }

  const next = await mutateSaasState((current) => {
    const newWhId = `WH-${tenantId.slice(-3)}-${Date.now().toString().slice(-3)}`;
    return {
      ...current,
      warehouses: [
        ...current.warehouses,
        { ...body.warehouse, id: newWhId, tenantId },
      ],
      audits: [
        {
          id: `AUD-T-${Date.now().toString().slice(-4)}`,
          tenantId,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actorName: auth.session.name,
          actorRole: auth.session.role,
          action: 'Warehouse Created',
          module: 'Warehouse Operations',
          details: `Added warehouse ${body.warehouse.name} (${body.warehouse.code})`,
        },
        ...current.audits,
      ],
    };
  });

  const scopedWarehouses =
    auth.session.role === 'SaaS Super Admin'
      ? next.warehouses
      : next.warehouses.filter((w) => w.tenantId === tenantId);
  return NextResponse.json({ ok: true, warehouses: scopedWarehouses });
}
