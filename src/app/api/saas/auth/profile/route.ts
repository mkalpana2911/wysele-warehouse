import { NextResponse } from 'next/server';
import { requireSaasAuth } from '../../../../../lib/jwtAuth';
import { loadSaasState, mutateSaasState } from '../../../../../lib/saasRepository';

export async function GET(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  const { data } = await loadSaasState();
  if (auth.session.role === 'Customer') {
    const cust = (data.customers ?? []).find(
      (c) => c.id === auth.session.sub || c.email.toLowerCase() === auth.session.email.toLowerCase()
    );
    if (!cust) {
      return NextResponse.json({ error: 'Customer profile not found.' }, { status: 404 });
    }
    const { passwordHash: _p, ...safeCust } = cust;
    return NextResponse.json({ ok: true, profile: safeCust });
  }

  const emp = data.employees.find(
    (e) => e.id === auth.session.sub || e.email.toLowerCase() === auth.session.email.toLowerCase()
  );
  if (!emp) {
    return NextResponse.json({
      ok: true,
      profile: {
        id: auth.session.sub,
        fullName: auth.session.name,
        email: auth.session.email,
        roleName: auth.session.role,
      },
    });
  }
  const { passwordHash: _p, inviteTokenHash: _t, ...safeEmp } = emp;
  return NextResponse.json({ ok: true, profile: safeEmp });
}

export async function PATCH(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  let body: {
    fullName?: string;
    phone?: string;
    address?: string;
    companyName?: string;
    city?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const fullName = body.fullName?.trim();
  const phone = body.phone?.trim();
  if (fullName !== undefined && fullName.length < 2) {
    return NextResponse.json({ error: 'Full name must be at least 2 characters.' }, { status: 400 });
  }

  const nowTs = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const next = await mutateSaasState((current) => {
    if (auth.session.role === 'Customer') {
      return {
        ...current,
        customers: (current.customers ?? []).map((c) =>
          c.id === auth.session.sub || c.email.toLowerCase() === auth.session.email.toLowerCase()
            ? {
                ...c,
                fullName: fullName ?? c.fullName,
                phone: phone ?? c.phone,
                companyName: body.companyName?.trim() ?? c.companyName,
                city: body.city?.trim() ?? c.city,
              }
            : c
        ),
      };
    }

    const updatedEmployees = current.employees.map((e) =>
      e.id === auth.session.sub || e.email.toLowerCase() === auth.session.email.toLowerCase()
        ? {
            ...e,
            fullName: fullName ?? e.fullName,
            phone: phone ?? e.phone,
            address: body.address?.trim() ?? e.address,
          }
        : e
    );

    const updatedTenants =
      auth.session.role === 'Warehouse Owner' && auth.session.tenantId
        ? current.tenants.map((t) =>
            t.id === auth.session.tenantId
              ? {
                  ...t,
                  ownerName: fullName ?? t.ownerName,
                  ownerPhone: phone ?? t.ownerPhone,
                }
              : t
          )
        : current.tenants;

    return {
      ...current,
      employees: updatedEmployees,
      tenants: updatedTenants,
      audits: auth.session.tenantId
        ? [
            {
              id: `AUD-PROF-${Date.now().toString().slice(-4)}`,
              tenantId: auth.session.tenantId,
              timestamp: nowTs,
              actorName: fullName ?? auth.session.name,
              actorRole: auth.session.role,
              action: 'Updated Profile',
              module: 'Profile & Settings',
              details: `${auth.session.email} updated profile information`,
            },
            ...current.audits,
          ]
        : current.audits,
    };
  });

  const updatedEmp = next.employees.find(
    (e) => e.id === auth.session.sub || e.email.toLowerCase() === auth.session.email.toLowerCase()
  );
  return NextResponse.json({
    ok: true,
    profile: updatedEmp
      ? {
          id: updatedEmp.id,
          fullName: updatedEmp.fullName,
          email: updatedEmp.email,
          phone: updatedEmp.phone,
          address: updatedEmp.address,
        }
      : { id: auth.session.sub, fullName: fullName ?? auth.session.name, email: auth.session.email },
  });
}
