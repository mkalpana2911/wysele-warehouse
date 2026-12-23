import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../../lib/jwtAuth';
import {
  getAllowedWarehouseIds,
  nowTimestamp,
} from '../../../../../lib/operatorWorkspace';
import {
  loadSaasState,
  mutateSaasState,
} from '../../../../../lib/saasRepository';
import type { TenantAuditEvidenceRecord } from '../../../../../types/saas';

const EVIDENCE_UPLOAD_ROLES = new Set([
  'SaaS Super Admin',
  'Warehouse Owner',
  'Auditor',
  'Warehouse Manager',
  'Inventory Manager',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.xlsx',
  '.xls',
  '.csv',
  '.doc',
  '.docx',
]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

function detectFileType(
  fileName: string
): TenantAuditEvidenceRecord['fileType'] {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'PDF';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'JPG';
  if (lower.endsWith('.png')) return 'PNG';
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls') || lower.endsWith('.csv')) {
    return 'XLSX';
  }
  return 'DOC';
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'evidence.pdf';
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
  const tenantId = scope.tenantId ?? searchParams.get('tenantId');
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId is required.' }, { status: 400 });
  }

  const { data } = await loadSaasState();
  const allowedWhIds = new Set(
    getAllowedWarehouseIds(auth.session, data, tenantId)
  );
  const evidence = (data.auditEvidence ?? []).filter(
    (e) => e.tenantId === tenantId && allowedWhIds.has(e.warehouseId)
  );
  return NextResponse.json({ ok: true, evidence });
}

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  if (!EVIDENCE_UPLOAD_ROLES.has(auth.session.role)) {
    return NextResponse.json(
      { error: 'Access denied: Insufficient role permissions to upload evidence.' },
      { status: 403 }
    );
  }

  const contentType = request.headers.get('content-type') ?? '';
  let tenantIdInput: string | undefined;
  let warehouseIdInput: string | undefined;
  let linkedAuditId = '';
  let linkedFindingId: string | undefined;
  let linkedActionId: string | undefined;
  let transactionRef = '';
  let description = '';
  let category: TenantAuditEvidenceRecord['category'] = 'Other';
  let fileName = '';
  let mimeType = 'application/pdf';
  let fileSizeKb = 1;
  let fileBuffer: Buffer | null = null;

  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData();
    tenantIdInput = String(form.get('tenantId') ?? '') || undefined;
    warehouseIdInput = String(form.get('warehouseId') ?? '') || undefined;
    linkedAuditId = String(form.get('linkedAuditId') ?? '');
    linkedFindingId = String(form.get('linkedFindingId') ?? '') || undefined;
    linkedActionId = String(form.get('linkedActionId') ?? '') || undefined;
    transactionRef = String(form.get('transactionRef') ?? '');
    description = String(form.get('description') ?? '');
    category =
      (String(form.get('category') ?? 'Other') as TenantAuditEvidenceRecord['category']) ||
      'Other';
    const fileEntry = form.get('file');
    if (fileEntry && typeof fileEntry === 'object' && 'arrayBuffer' in fileEntry) {
      const f = fileEntry as File;
      if (f.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: 'File exceeds maximum allowed size of 10 MB.' },
          { status: 400 }
        );
      }
      fileName = f.name || 'evidence.pdf';
      mimeType = f.type || 'application/octet-stream';
      fileSizeKb = Math.max(1, Math.round(f.size / 1024));
      fileBuffer = Buffer.from(await f.arrayBuffer());
    } else {
      fileName = String(form.get('fileName') ?? '').trim();
    }
  } else {
    const body = (await request.json()) as Record<string, unknown>;
    tenantIdInput =
      typeof body.tenantId === 'string' ? body.tenantId : undefined;
    warehouseIdInput =
      typeof body.warehouseId === 'string' ? body.warehouseId : undefined;
    linkedAuditId = String(body.linkedAuditId ?? '');
    linkedFindingId =
      typeof body.linkedFindingId === 'string' && body.linkedFindingId
        ? body.linkedFindingId
        : undefined;
    linkedActionId =
      typeof body.linkedActionId === 'string' && body.linkedActionId
        ? body.linkedActionId
        : undefined;
    transactionRef = String(body.transactionRef ?? '');
    description = String(body.description ?? '');
    category =
      (body.category as TenantAuditEvidenceRecord['category']) ?? 'Other';
    fileName = String(body.fileName ?? '').trim();
    fileSizeKb = Math.max(1, Number(body.fileSizeKb ?? 120));
    mimeType = String(body.mimeType ?? 'application/pdf');
  }

  const scope = resolveAuthorizedTenantId(auth.session, tenantIdInput);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? tenantIdInput;
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId is required.' }, { status: 400 });
  }

  if (!fileName) {
    return NextResponse.json(
      { error: 'Please select or provide a valid evidence file.' },
      { status: 400 }
    );
  }

  const ext = path.extname(fileName).toLowerCase();
  if (ext && !ALLOWED_EXTENSIONS.has(ext)) {
    return NextResponse.json(
      {
        error:
          'Unsupported file format. Allowed: PDF, JPG, PNG, XLSX, XLS, CSV, DOC, DOCX.',
      },
      { status: 400 }
    );
  }

  const { data: snapshot } = await loadSaasState();
  const allowedWhIds = getAllowedWarehouseIds(auth.session, snapshot, tenantId);
  if (warehouseIdInput && !allowedWhIds.includes(warehouseIdInput)) {
    return NextResponse.json(
      { error: 'Access denied: Warehouse outside your assigned scope.' },
      { status: 403 }
    );
  }
  const targetWhId = warehouseIdInput ?? allowedWhIds[0] ?? '';

  const evidenceId = `EVD-${Date.now().toString().slice(-4)}`;
  const safeName = sanitizeFileName(fileName);
  let storedFileName: string | undefined;

  if (fileBuffer) {
    const dir = path.join(
      process.cwd(),
      'storage',
      'auditor-evidence',
      tenantId
    );
    await fs.mkdir(dir, { recursive: true });
    storedFileName = `${evidenceId}-${randomUUID().slice(0, 8)}-${safeName}`;
    await fs.writeFile(path.join(dir, storedFileName), fileBuffer);
  }

  const ts = nowTimestamp();
  const record: TenantAuditEvidenceRecord = {
    id: evidenceId,
    tenantId,
    warehouseId: targetWhId,
    fileName: safeName,
    storedFileName,
    mimeType,
    fileType: detectFileType(safeName),
    fileSizeKb,
    category,
    linkedAuditId: linkedAuditId || 'ASES-01',
    linkedFindingId,
    linkedActionId,
    transactionRef: transactionRef || 'GENERAL',
    description: description.trim() || 'Supporting audit verification document',
    uploadedBy: auth.session.name,
    uploadedByRole: auth.session.role,
    uploadedAt: ts,
  };

  await mutateSaasState((current) => ({
    ...current,
    auditEvidence: [record, ...(current.auditEvidence ?? [])],
    audits: [
      {
        id: `AUD-${Date.now().toString().slice(-5)}`,
        tenantId,
        timestamp: ts,
        actorName: auth.session.name,
        actorRole: auth.session.role,
        action: 'Audit Evidence Uploaded',
        module: 'Evidence Management',
        details: `${record.id}: ${record.fileName} (${record.category}) linked to ${record.linkedFindingId ?? record.linkedAuditId}`,
      },
      ...current.audits,
    ],
  }));

  return NextResponse.json({ ok: true, evidence: record }, { status: 201 });
}
