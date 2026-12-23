import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  requireSaasRoles,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import { mutateSaasState } from '../../../../lib/saasRepository';
import type {
  ModulePermissionActions,
  SaasModuleKey,
  TenantRoleDefinition,
} from '../../../../types/saas';

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, [
    'SaaS Super Admin',
    'Warehouse Owner',
  ]);
  if (roleDeny) return roleDeny;

  const body = (await request.json()) as {
    tenantId: string;
    role: Omit<TenantRoleDefinition, 'id' | 'tenantId' | 'isSystem'>;
  };
  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;

  if (!tenantId || !body.role?.name) {
    return NextResponse.json(
      { error: 'tenantId and role name are required.' },
      { status: 400 }
    );
  }

  const next = await mutateSaasState((current) => ({
    ...current,
    roles: [
      ...current.roles,
      {
        ...body.role,
        id: `${tenantId}-ROLE-${Date.now().toString().slice(-4)}`,
        tenantId,
        isSystem: false,
      },
    ],
  }));

  const scopedRoles =
    auth.session.role === 'SaaS Super Admin'
      ? next.roles
      : next.roles.filter((r) => r.tenantId === tenantId);
  return NextResponse.json({ ok: true, roles: scopedRoles });
}

export async function PATCH(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, [
    'SaaS Super Admin',
    'Warehouse Owner',
  ]);
  if (roleDeny) return roleDeny;

  const body = (await request.json()) as {
    tenantId: string;
    roleId: string;
    moduleKey: SaasModuleKey;
    action: keyof ModulePermissionActions;
    value: boolean;
  };
  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;

  const next = await mutateSaasState((current) => ({
    ...current,
    roles: current.roles.map((r) =>
      r.id === body.roleId && r.tenantId === tenantId
        ? {
            ...r,
            permissions: {
              ...r.permissions,
              [body.moduleKey]: {
                ...r.permissions[body.moduleKey],
                [body.action]: body.value,
              },
            },
          }
        : r
    ),
  }));

  const scopedRoles =
    auth.session.role === 'SaaS Super Admin'
      ? next.roles
      : next.roles.filter((r) => r.tenantId === tenantId);
  return NextResponse.json({ ok: true, roles: scopedRoles });
}
