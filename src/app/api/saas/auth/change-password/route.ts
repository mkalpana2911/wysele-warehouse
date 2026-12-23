import { NextResponse } from 'next/server';
import { requireSaasAuth } from '../../../../../lib/jwtAuth';
import { hashPassword, verifyPassword } from '../../../../../lib/passwordHash';
import { loadSaasState, mutateSaasState } from '../../../../../lib/saasRepository';
import { enforceRateLimit } from '../../../../../lib/securityGuard';

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'change-password', 10, 60_000);
  if (limited) return limited;

  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  let body: {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const currentPassword = body.currentPassword ?? '';
  const newPassword = body.newPassword ?? '';
  const confirmPassword = body.confirmPassword ?? '';

  if (!currentPassword || newPassword.length < 8) {
    return NextResponse.json(
      { error: 'Current password and a new password (min 8 chars) are required.' },
      { status: 400 }
    );
  }
  if (confirmPassword && newPassword !== confirmPassword) {
    return NextResponse.json({ error: 'New passwords do not match.' }, { status: 400 });
  }

  const { data } = await loadSaasState();
  const nowTs = new Date().toISOString().slice(0, 16).replace('T', ' ');

  if (auth.session.role === 'Customer') {
    const cust = (data.customers ?? []).find(
      (c) => c.id === auth.session.sub || c.email.toLowerCase() === auth.session.email.toLowerCase()
    );
    if (!cust || !verifyPassword(currentPassword, cust.passwordHash)) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
    }
    const nextHash = hashPassword(newPassword);
    await mutateSaasState((current) => ({
      ...current,
      customers: (current.customers ?? []).map((c) =>
        c.id === cust.id ? { ...c, passwordHash: nextHash } : c
      ),
    }));
    return NextResponse.json({ ok: true, message: 'Password updated successfully.' });
  }

  const emp = data.employees.find(
    (e) => e.id === auth.session.sub || e.email.toLowerCase() === auth.session.email.toLowerCase()
  );
  if (!emp || !emp.passwordHash || !verifyPassword(currentPassword, emp.passwordHash)) {
    return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
  }

  const nextHash = hashPassword(newPassword);
  await mutateSaasState((current) => ({
    ...current,
    employees: current.employees.map((e) =>
      e.id === emp.id ? { ...e, passwordHash: nextHash } : e
    ),
    audits: [
      {
        id: `AUD-PWD-${Date.now().toString().slice(-4)}`,
        tenantId: emp.tenantId,
        timestamp: nowTs,
        actorName: emp.fullName,
        actorRole: emp.roleName,
        action: 'Changed Account Password',
        module: 'Profile & Settings',
        details: `${emp.email} changed account password`,
      },
      ...current.audits,
    ],
  }));

  return NextResponse.json({ ok: true, message: 'Password updated successfully.' });
}
