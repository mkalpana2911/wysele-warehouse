import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  requireSaasRoles,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import { mutateSaasState } from '../../../../lib/saasRepository';
import type { TenantInventoryItem } from '../../../../types/saas';

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, [
    'SaaS Super Admin',
    'Warehouse Owner',
    'Warehouse Manager',
    'Inventory Manager',
  ]);
  if (roleDeny) return roleDeny;

  const body = (await request.json()) as {
    tenantId: string;
    item: Omit<TenantInventoryItem, 'id' | 'tenantId'>;
  };
  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;

  if (!tenantId || !body.item?.sku || !body.item?.name) {
    return NextResponse.json(
      { error: 'tenantId, sku, and product name are required.' },
      { status: 400 }
    );
  }

  const next = await mutateSaasState((current) => ({
    ...current,
    inventory: [
      ...current.inventory,
      {
        ...body.item,
        id: `TINV-${Date.now().toString().slice(-4)}`,
        tenantId,
      },
    ],
  }));

  const scoped =
    auth.session.role === 'SaaS Super Admin'
      ? next.inventory
      : next.inventory.filter((i) => i.tenantId === tenantId);
  return NextResponse.json({ ok: true, inventory: scoped });
}

export async function PATCH(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, [
    'SaaS Super Admin',
    'Warehouse Owner',
    'Warehouse Manager',
    'Inventory Manager',
  ]);
  if (roleDeny) return roleDeny;

  const body = (await request.json()) as {
    tenantId: string;
    actorName: string;
    actorRole: string;
    itemId: string;
    delta: number;
    reason: string;
  };
  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;

  const next = await mutateSaasState((current) => {
    const target = current.inventory.find(
      (i) => i.id === body.itemId && i.tenantId === tenantId
    );
    if (!target) return current;
    return {
      ...current,
      inventory: current.inventory.map((i) =>
        i.id === body.itemId && i.tenantId === tenantId
          ? { ...i, onHand: Math.max(i.reserved, i.onHand + body.delta) }
          : i
      ),
      audits: [
        {
          id: `AUD-T-${Date.now().toString().slice(-4)}`,
          tenantId,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actorName: auth.session.name,
          actorRole: body.actorRole,
          action: 'Stock Adjusted',
          module: 'Inventory',
          details: `${target.sku} adjusted by ${body.delta > 0 ? `+${body.delta}` : body.delta} units`,
          reason: body.reason,
        },
        ...current.audits,
      ],
    };
  });

  return NextResponse.json({ ok: true, inventory: next.inventory });
}
