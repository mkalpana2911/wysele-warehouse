import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import { mutateSaasState } from '../../../../lib/saasRepository';
import type { TenantTask } from '../../../../types/saas';

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    tenantId: string;
    task: Omit<TenantTask, 'id' | 'tenantId'>;
  };
  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;

  const next = await mutateSaasState((current) => ({
    ...current,
    tasks: [
      {
        ...body.task,
        id: `TSK-${Date.now().toString().slice(-4)}`,
        tenantId,
      },
      ...current.tasks,
    ],
  }));

  const scopedTasks =
    auth.session.role === 'SaaS Super Admin'
      ? next.tasks
      : next.tasks.filter((t) => t.tenantId === tenantId);
  return NextResponse.json({ ok: true, tasks: scopedTasks });
}

export async function PATCH(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    tenantId: string;
    taskId: string;
    status: TenantTask['status'];
  };
  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;

  const next = await mutateSaasState((current) => ({
    ...current,
    tasks: current.tasks.map((t) =>
      t.id === body.taskId && t.tenantId === tenantId
        ? { ...t, status: body.status }
        : t
    ),
  }));

  const scopedTasks =
    auth.session.role === 'SaaS Super Admin'
      ? next.tasks
      : next.tasks.filter((t) => t.tenantId === tenantId);
  return NextResponse.json({ ok: true, tasks: scopedTasks });
}
