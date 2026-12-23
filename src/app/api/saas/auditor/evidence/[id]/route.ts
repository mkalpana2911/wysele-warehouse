import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../../../lib/jwtAuth';
import {
  getAllowedWarehouseIds,
  nowTimestamp,
} from '../../../../../../lib/operatorWorkspace';
import {
  loadSaasState,
  mutateSaasState,
} from '../../../../../../lib/saasRepository';

const EVIDENCE_DELETE_ROLES = new Set([
  'SaaS Super Admin',
  'Warehouse Owner',
  'Auditor',
]);

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const scope = resolveAuthorizedTenantId(
    auth.session,
    searchParams.get('tenantId')
  );
  if (!scope.ok) return scope.response;

  const { data } = await loadSaasState();
  const record = (data.auditEvidence ?? []).find((e) => e.id === id);
  if (!record) {
    return NextResponse.json({ error: 'Evidence not found.' }, { status: 404 });
  }

  const tenantId = scope.tenantId ?? record.tenantId;
  if (record.tenantId !== tenantId) {
    return NextResponse.json({ error: 'Access denied.' }, { status: 403 });
  }
  const allowedWhIds = getAllowedWarehouseIds(auth.session, data, tenantId);
  if (!allowedWhIds.includes(record.warehouseId)) {
    return NextResponse.json(
      { error: 'Access denied: Warehouse outside your assigned scope.' },
      { status: 403 }
    );
  }

  const isInline = searchParams.get('inline') === '1';
  const disposition = isInline ? 'inline' : 'attachment';

  if (record.storedFileName) {
    const filePath = path.join(
      process.cwd(),
      'storage',
      'auditor-evidence',
      record.tenantId,
      path.basename(record.storedFileName)
    );
    try {
      const bytes = await fs.readFile(filePath);
      return new NextResponse(new Uint8Array(bytes), {
        status: 200,
        headers: {
          'Content-Type': record.mimeType || 'application/octet-stream',
          'Content-Disposition': `${disposition}; filename="${record.fileName}"`,
          'Cache-Control': 'private, no-store',
        },
      });
    } catch {
      // Fall through to metadata summary if file was not on disk
    }
  }

  const summaryText = [
    `WareFlow Audit Evidence Record`,
    `==============================`,
    `Evidence ID   : ${record.id}`,
    `File Name     : ${record.fileName}`,
    `Category      : ${record.category}`,
    `Audit Session : ${record.linkedAuditId}`,
    `Finding ID    : ${record.linkedFindingId ?? 'N/A'}`,
    `Tx Reference  : ${record.transactionRef}`,
    `Uploaded By   : ${record.uploadedBy} (${record.uploadedAt})`,
    `Description   : ${record.description}`,
  ].join('\n');

  return new NextResponse(summaryText, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `${disposition}; filename="${record.fileName}.txt"`,
      'Cache-Control': 'private, no-store',
    },
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  if (!EVIDENCE_DELETE_ROLES.has(auth.session.role)) {
    return NextResponse.json(
      { error: 'Only Auditors, Owners, or Super Admins can delete evidence.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const scope = resolveAuthorizedTenantId(
    auth.session,
    searchParams.get('tenantId')
  );
  if (!scope.ok) return scope.response;

  const { data } = await loadSaasState();
  const record = (data.auditEvidence ?? []).find((e) => e.id === id);
  if (!record) {
    return NextResponse.json({ error: 'Evidence not found.' }, { status: 404 });
  }

  const tenantId = scope.tenantId ?? record.tenantId;
  if (record.tenantId !== tenantId) {
    return NextResponse.json({ error: 'Access denied.' }, { status: 403 });
  }
  const allowedWhIds = getAllowedWarehouseIds(auth.session, data, tenantId);
  if (!allowedWhIds.includes(record.warehouseId)) {
    return NextResponse.json(
      { error: 'Access denied: Warehouse outside your assigned scope.' },
      { status: 403 }
    );
  }

  if (record.storedFileName) {
    const filePath = path.join(
      process.cwd(),
      'storage',
      'auditor-evidence',
      record.tenantId,
      path.basename(record.storedFileName)
    );
    await fs.unlink(filePath).catch(() => undefined);
  }

  const ts = nowTimestamp();
  await mutateSaasState((current) => ({
    ...current,
    auditEvidence: (current.auditEvidence ?? []).filter((e) => e.id !== id),
    audits: [
      {
        id: `AUD-${Date.now().toString().slice(-5)}`,
        tenantId,
        timestamp: ts,
        actorName: auth.session.name,
        actorRole: auth.session.role,
        action: 'Audit Evidence Deleted',
        module: 'Evidence Management',
        details: `Deleted ${record.id} (${record.fileName})`,
      },
      ...current.audits,
    ],
  }));

  return NextResponse.json({ ok: true, deletedId: id });
}
