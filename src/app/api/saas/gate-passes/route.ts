import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import { loadSaasState, mutateSaasState } from '../../../../lib/saasRepository';
import type {
  GatePassStatus,
  VehicleGatePass,
} from '../../../../components/super-admin/gatePassData';

export async function GET(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const scope = resolveAuthorizedTenantId(
    auth.session,
    searchParams.get('tenantId')
  );
  if (!scope.ok) return scope.response;

  const { data } = await loadSaasState();
  const list = data.gatePasses ?? [];
  const filtered = scope.tenantId
    ? list.filter((g) => g.tenantId === scope.tenantId)
    : list;

  return NextResponse.json({ ok: true, gatePasses: filtered });
}

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  let body: { gatePass?: VehicleGatePass; seedPasses?: VehicleGatePass[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }
  if (body.gatePass?.tenantId) {
    const scope = resolveAuthorizedTenantId(auth.session, body.gatePass.tenantId);
    if (!scope.ok) return scope.response;
  }

  if (Array.isArray(body.seedPasses) && body.seedPasses.length > 0) {
    const next = await mutateSaasState((current) => {
      const existingIds = new Set((current.gatePasses ?? []).map((p) => p.id));
      const toAdd = body.seedPasses!.filter((p) => !existingIds.has(p.id));
      return {
        ...current,
        gatePasses: [...toAdd, ...(current.gatePasses ?? [])],
      };
    });
    return NextResponse.json({
      ok: true,
      gatePasses: next.gatePasses ?? [],
    });
  }

  const gp = body.gatePass;
  if (!gp?.tenantId || !gp.vehicleNumber?.trim() || !gp.driverName?.trim()) {
    return NextResponse.json(
      { error: 'tenantId, vehicleNumber, and driverName are required.' },
      { status: 400 }
    );
  }

  await mutateSaasState((current) => ({
    ...current,
    gatePasses: [gp, ...(current.gatePasses ?? [])],
  }));

  return NextResponse.json({ ok: true, gatePass: gp }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  let body: {
    id?: string;
    status?: GatePassStatus;
    flagReason?: string;
    exitTime?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  if (!body.id || !body.status) {
    return NextResponse.json(
      { error: 'Gate pass id and status are required.' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  let updatedPass: VehicleGatePass | null = null;

  await mutateSaasState((current) => {
    const list = current.gatePasses ?? [];
    const nextList = list.map((p) => {
      if (p.id !== body.id) return p;
      const updated: VehicleGatePass = {
        ...p,
        status: body.status!,
        exitTime: body.status === 'Exited' ? body.exitTime ?? now : p.exitTime,
        flagReason: body.status === 'Flagged' ? body.flagReason : undefined,
        checks:
          body.status === 'Verified'
            ? {
                idVerified: true,
                sealIntact: true,
                weightLogged: true,
                cctvCaptured: true,
              }
            : p.checks,
      };
      updatedPass = updated;
      return updated;
    });
    return { ...current, gatePasses: nextList };
  });

  if (!updatedPass) {
    return NextResponse.json(
      { error: 'Gate pass not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, gatePass: updatedPass });
}
