import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import { loadSaasState, mutateSaasState } from '../../../../lib/saasRepository';
import type { ErpSupplier } from '../../../../types/erpModules';

function getSuppliersFromState(
  suppliers: ErpSupplier[] | undefined,
  tenantId?: string | null
): ErpSupplier[] {
  const list = suppliers ?? [];
  return tenantId
    ? list.filter((s) => !s.tenantId || s.tenantId === tenantId)
    : list;
}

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
  return NextResponse.json({
    ok: true,
    suppliers: getSuppliersFromState(data.suppliers, scope.tenantId),
  });
}

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  let body: {
    tenantId?: string;
    supplier?: Omit<
      ErpSupplier,
      'id' | 'onTimeRate' | 'qualityRating' | 'outstandingPayable' | 'notes'
    > & { initialNote?: string };
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }
  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  body.tenantId = scope.tenantId ?? undefined;

  const s = body.supplier;
  if (!s?.companyName?.trim() || !s.contactPerson?.trim() || !s.email?.trim()) {
    return NextResponse.json(
      { error: 'Company name, contact person, and email are required.' },
      { status: 400 }
    );
  }
  if (!s.email.includes('@')) {
    return NextResponse.json(
      { error: 'Please provide a valid email address.' },
      { status: 400 }
    );
  }
  if (!s.phone?.trim()) {
    return NextResponse.json(
      { error: 'Primary phone number is required.' },
      { status: 400 }
    );
  }
  if (!s.gstNumber?.trim()) {
    return NextResponse.json(
      { error: 'GST / Tax ID is required.' },
      { status: 400 }
    );
  }
  if (!s.address?.trim() || !s.city?.trim() || !s.state?.trim()) {
    return NextResponse.json(
      { error: 'Street address, city, and state are required.' },
      { status: 400 }
    );
  }

  const { data } = await loadSaasState();
  const existing = getSuppliersFromState(data.suppliers);

  const emailLower = s.email.trim().toLowerCase();
  const duplicateEmail = existing.some(
    (item) =>
      item.email.toLowerCase() === emailLower &&
      (!body.tenantId || !item.tenantId || item.tenantId === body.tenantId)
  );
  if (duplicateEmail) {
    return NextResponse.json(
      { error: 'A supplier with this email address already exists.' },
      { status: 409 }
    );
  }

  const gstUpper = s.gstNumber.trim().toUpperCase();
  const duplicateGst = existing.some(
    (item) =>
      item.gstNumber.toUpperCase() === gstUpper &&
      (!body.tenantId || !item.tenantId || item.tenantId === body.tenantId)
  );
  if (duplicateGst) {
    return NextResponse.json(
      { error: 'A supplier with this GST / Tax ID is already registered.' },
      { status: 409 }
    );
  }

  const created: ErpSupplier = {
    id: `SUP-${Date.now().toString().slice(-6)}`,
    tenantId: body.tenantId,
    companyName: s.companyName.trim(),
    contactPerson: s.contactPerson.trim(),
    email: emailLower,
    phone: s.phone.trim(),
    alternatePhone: s.alternatePhone?.trim() || undefined,
    website: s.website?.trim() || undefined,
    address: s.address.trim(),
    city: s.city.trim(),
    state: s.state.trim(),
    pincode: s.pincode?.trim() || undefined,
    country: s.country?.trim() || 'India',
    gstNumber: gstUpper,
    panNumber: s.panNumber?.trim().toUpperCase() || undefined,
    registrationNumber: s.registrationNumber?.trim().toUpperCase() || undefined,
    category: s.category?.trim() || 'General Supply',
    suppliedProducts: Array.isArray(s.suppliedProducts) ? s.suppliedProducts : [],
    paymentTerms: s.paymentTerms,
    creditLimit:
      typeof s.creditLimit === 'number' && s.creditLimit >= 0
        ? s.creditLimit
        : undefined,
    leadTimeDays:
      typeof s.leadTimeDays === 'number' && s.leadTimeDays > 0
        ? Math.round(s.leadTimeDays)
        : undefined,
    bankName: s.bankName?.trim() || undefined,
    accountHolderName: s.accountHolderName?.trim() || undefined,
    bankAccountNumber: s.bankAccountNumber?.trim() || undefined,
    ifscCode: s.ifscCode?.trim().toUpperCase() || undefined,
    onTimeRate: 95,
    qualityRating: 4.5,
    outstandingPayable: 0,
    status: s.status ?? 'Pending Approval',
    notes: s.initialNote?.trim() ? [s.initialNote.trim()] : [],
    createdAt: new Date().toISOString().slice(0, 10),
  };

  await mutateSaasState((current) => ({
    ...current,
    suppliers: [created, ...getSuppliersFromState(current.suppliers)],
  }));

  return NextResponse.json({ ok: true, supplier: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  let body: {
    id?: string;
    status?: ErpSupplier['status'];
    note?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  if (!body.id) {
    return NextResponse.json(
      { error: 'Supplier id is required.' },
      { status: 400 }
    );
  }

  let updatedSupplier: ErpSupplier | null = null;

  await mutateSaasState((current) => {
    const list = getSuppliersFromState(current.suppliers);
    const nextList = list.map((s) => {
      if (s.id !== body.id) return s;
      const updated: ErpSupplier = {
        ...s,
        status: body.status ?? s.status,
        notes: body.note?.trim() ? [...s.notes, body.note.trim()] : s.notes,
      };
      updatedSupplier = updated;
      return updated;
    });
    return {
      ...current,
      suppliers: nextList,
    };
  });

  if (!updatedSupplier) {
    return NextResponse.json({ error: 'Supplier not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, supplier: updatedSupplier });
}
