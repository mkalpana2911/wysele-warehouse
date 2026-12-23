import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import {
  appendStockTransaction,
  getAllowedWarehouseIds,
  nowTimestamp,
  todayDate,
} from '../../../../lib/operatorWorkspace';
import { stripEmployeeSecrets } from '../../../../lib/passwordHash';
import {
  loadSaasState,
  mutateSaasState,
  type SaasDatabaseState,
} from '../../../../lib/saasRepository';
import { ensureTenantWarehouseSeed } from '../../../../lib/sharedWarehouseSeed';
import type {
  TenantCategoryRecord,
  TenantProductRecord,
  TenantTask,
} from '../../../../types/saas';

const INVENTORY_EDITOR_ROLES = new Set([
  'SaaS Super Admin',
  'Warehouse Owner',
  'Inventory Manager',
]);

const OPS_MANAGER_ROLES = new Set([
  'SaaS Super Admin',
  'Warehouse Owner',
  'Warehouse Manager',
  'Inventory Manager',
]);

const AUDITOR_ROLES = new Set([
  'SaaS Super Admin',
  'Warehouse Owner',
  'Auditor',
]);

function scopeWorkspaceResponse(
  state: SaasDatabaseState,
  tenantId: string,
  allowedWhIds: string[]
) {
  const whSet = new Set(allowedWhIds);
  return {
    warehouses: state.warehouses.filter(
      (w) => w.tenantId === tenantId && whSet.has(w.id)
    ),
    employees: stripEmployeeSecrets(
      state.employees.filter((e) => e.tenantId === tenantId)
    ),
    categories: (state.categories ?? []).filter(
      (c) => c.tenantId === tenantId && whSet.has(c.warehouseId)
    ),
    products: (state.products ?? []).filter(
      (p) => p.tenantId === tenantId && whSet.has(p.warehouseId)
    ),
    suppliers: (state.suppliers ?? []).filter(
      (s) => !s.tenantId || s.tenantId === tenantId
    ),
    customers: state.customers ?? [],
    inventory: state.inventory.filter(
      (i) => i.tenantId === tenantId && whSet.has(i.warehouseId)
    ),
    bins: (state.operatorBins ?? []).filter(
      (b) => b.tenantId === tenantId && whSet.has(b.warehouseId)
    ),
    inboundDeliveries: (state.operatorInboundDeliveries ?? []).filter(
      (d) => d.tenantId === tenantId && whSet.has(d.warehouseId)
    ),
    outboundOrders: (state.operatorOutboundOrders ?? []).filter(
      (o) => o.tenantId === tenantId && whSet.has(o.warehouseId)
    ),
    tasks: state.tasks.filter(
      (t) => t.tenantId === tenantId && whSet.has(t.warehouseId)
    ),
    transfers: (state.operatorTransfers ?? []).filter(
      (tr) => tr.tenantId === tenantId && whSet.has(tr.warehouseId)
    ),
    stockCounts: (state.operatorStockCounts ?? []).filter(
      (c) => c.tenantId === tenantId && whSet.has(c.warehouseId)
    ),
    transactions: (state.inventoryTransactions ?? [])
      .filter((tx) => tx.tenantId === tenantId && whSet.has(tx.warehouseId))
      .slice(0, 100),
    audits: state.audits
      .filter((a) => a.tenantId === tenantId)
      .slice(0, 100),
    auditSessions: (state.auditSessions ?? []).filter(
      (s) => s.tenantId === tenantId && whSet.has(s.warehouseId)
    ),
    auditDiscrepancies: (state.auditDiscrepancies ?? []).filter(
      (d) => d.tenantId === tenantId && whSet.has(d.warehouseId)
    ),
    auditFindings: (state.auditFindings ?? []).filter(
      (f) => f.tenantId === tenantId && whSet.has(f.warehouseId)
    ),
    auditEvidence: (state.auditEvidence ?? []).filter(
      (e) => e.tenantId === tenantId && whSet.has(e.warehouseId)
    ),
    auditCorrectiveActions: (state.auditCorrectiveActions ?? []).filter(
      (c) => c.tenantId === tenantId && whSet.has(c.warehouseId)
    ),
    auditReports: (state.auditReports ?? []).filter(
      (r) => r.tenantId === tenantId && whSet.has(r.warehouseId)
    ),
    notifications: (state.operatorNotifications ?? []).filter(
      (n) => n.tenantId === tenantId && whSet.has(n.warehouseId)
    ),
  };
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

  const { data: initial } = await loadSaasState();
  const allowedWhIds = getAllowedWarehouseIds(auth.session, initial, tenantId);

  let latest = initial;
  for (const whId of allowedWhIds) {
    latest = await mutateSaasState((current) =>
      ensureTenantWarehouseSeed(current, tenantId, whId, auth.session.name)
    );
  }

  return NextResponse.json({
    ok: true,
    ...scopeWorkspaceResponse(latest, tenantId, allowedWhIds),
  });
}

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Record<string, unknown> & {
    action?: string;
    tenantId?: string;
    warehouseId?: string;
  };
  const scope = resolveAuthorizedTenantId(auth.session, body.tenantId);
  if (!scope.ok) return scope.response;
  const tenantId = scope.tenantId ?? body.tenantId;
  const action = body.action ?? '';

  if (!tenantId || !action) {
    return NextResponse.json(
      { error: 'tenantId and action are required.' },
      { status: 400 }
    );
  }

  if (
    (action === 'createCategory' || action === 'saveProduct') &&
    !INVENTORY_EDITOR_ROLES.has(auth.session.role)
  ) {
    return NextResponse.json(
      { error: 'Only Inventory Manager or Warehouse Owner can modify product catalog.' },
      { status: 403 }
    );
  }

  if (
    (action === 'adjustStock' ||
      action === 'recordInwardPo' ||
      action === 'recordOutwardOrder' ||
      action === 'createTransfer' ||
      action === 'assignTask' ||
      action === 'assignStockCount' ||
      action === 'resolveDiscrepancy') &&
    !OPS_MANAGER_ROLES.has(auth.session.role)
  ) {
    return NextResponse.json(
      { error: 'Access denied: Insufficient role permissions for this operation.' },
      { status: 403 }
    );
  }

  if (
    (action === 'createAuditSession' ||
      action === 'updateAuditSession' ||
      action === 'recordAuditDiscrepancy' ||
      action === 'createAuditFinding' ||
      action === 'updateAuditFinding' ||
      action === 'createCorrectiveAction' ||
      action === 'generateAuditReport') &&
    !AUDITOR_ROLES.has(auth.session.role)
  ) {
    return NextResponse.json(
      { error: 'Only Auditors or Owners can record audit findings and discrepancies.' },
      { status: 403 }
    );
  }

  if (
    action === 'updateCorrectiveAction' &&
    !AUDITOR_ROLES.has(auth.session.role) &&
    !OPS_MANAGER_ROLES.has(auth.session.role)
  ) {
    return NextResponse.json(
      { error: 'Access denied: Insufficient role permissions for corrective actions.' },
      { status: 403 }
    );
  }

  const { data: snapshot } = await loadSaasState();
  const allowedWhIds = getAllowedWarehouseIds(auth.session, snapshot, tenantId);
  if (body.warehouseId && !allowedWhIds.includes(body.warehouseId)) {
    return NextResponse.json(
      { error: 'Access denied: Warehouse outside your assigned scope.' },
      { status: 403 }
    );
  }

  const targetWhId = body.warehouseId ?? allowedWhIds[0] ?? '';
  const ts = nowTimestamp();
  const today = todayDate();

  const updated = await mutateSaasState((current) => {
    if (action === 'createCategory') {
      const name = String(body.name ?? '').trim();
      if (!name) return current;
      const cat: TenantCategoryRecord = {
        id: `CAT-${Date.now().toString().slice(-4)}`,
        tenantId,
        warehouseId: targetWhId,
        name,
        code: String(body.code ?? `CAT-${Date.now().toString().slice(-3)}`),
        description: String(body.description ?? ''),
        subcategories: Array.isArray(body.subcategories)
          ? (body.subcategories as string[])
          : [],
      };
      return {
        ...current,
        categories: [cat, ...(current.categories ?? [])],
        audits: [
          {
            id: `AUD-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Category Created',
            module: 'Product Catalog',
            details: `Created category ${cat.name} (${cat.code})`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'saveProduct') {
      const p = body.product as Partial<TenantProductRecord> & {
        openingStock?: number;
      };
      if (!p?.sku || !p?.name) return current;
      const existing = (current.products ?? []).find(
        (x) =>
          x.tenantId === tenantId &&
          x.warehouseId === targetWhId &&
          x.sku.toLowerCase() === p.sku!.toLowerCase()
      );
      const rackCode = p.rackCode || 'R-A1';
      const binCode = p.binCode || 'A-01-B1';
      const barcode =
        p.barcode || `890${Date.now().toString().slice(-7)}`;

      if (existing) {
        return {
          ...current,
          products: (current.products ?? []).map((x) =>
            x.id === existing.id
              ? {
                  ...x,
                  ...p,
                  barcode,
                  rackCode,
                  binCode,
                }
              : x
          ),
          inventory: current.inventory.map((i) =>
            i.tenantId === tenantId &&
            i.warehouseId === targetWhId &&
            i.sku === existing.sku
              ? {
                  ...i,
                  name: p.name ?? i.name,
                  category: p.category ?? i.category,
                  reorderLevel: p.reorderLevel ?? i.reorderLevel,
                  unitPrice: p.unitPrice ?? i.unitPrice,
                  barcode,
                  rackCode,
                  binCode,
                  location: binCode,
                }
              : i
          ),
          audits: [
            {
              id: `AUD-${Date.now().toString().slice(-5)}`,
              tenantId,
              timestamp: ts,
              actorName: auth.session.name,
              actorRole: auth.session.role,
              action: 'Product Updated',
              module: 'Product Catalog',
              details: `Updated product ${existing.sku} (${p.name})`,
            },
            ...current.audits,
          ],
        };
      }

      const openingStock = Math.max(0, Number(p.openingStock ?? 0));
      const newProd: TenantProductRecord = {
        id: `PRD-${Date.now().toString().slice(-5)}`,
        tenantId,
        warehouseId: targetWhId,
        sku: p.sku.trim(),
        barcode,
        name: p.name.trim(),
        category: p.category || 'Electronics & Scanning',
        subcategory: p.subcategory,
        description: p.description || `${p.name} stored in ${binCode}`,
        uom: p.uom || 'PCS',
        reorderLevel: Number(p.reorderLevel ?? 10),
        unitPrice: Number(p.unitPrice ?? 1000),
        batchTracked: p.batchTracked ?? true,
        expiryTracked: p.expiryTracked ?? false,
        batchNumber: p.batchNumber || `B26-${Date.now().toString().slice(-4)}`,
        expiryDate: p.expiryDate || '2028-12-31',
        rackCode,
        binCode,
        status: 'Active',
        createdAt: today,
      };

      let nextState: SaasDatabaseState = {
        ...current,
        products: [newProd, ...(current.products ?? [])],
        inventory: [
          {
            id: `TINV-${Date.now().toString().slice(-5)}`,
            tenantId,
            warehouseId: targetWhId,
            sku: newProd.sku,
            barcode: newProd.barcode,
            name: newProd.name,
            category: newProd.category,
            description: newProd.description,
            location: binCode,
            rackCode,
            binCode,
            batchNumber: newProd.batchNumber,
            expiryDate: newProd.expiryDate,
            onHand: openingStock,
            reserved: 0,
            reorderLevel: newProd.reorderLevel,
            unitPrice: newProd.unitPrice,
          },
          ...current.inventory,
        ],
      };

      if (openingStock > 0) {
        nextState = appendStockTransaction(
          nextState,
          {
            tenantId,
            warehouseId: targetWhId,
            sku: newProd.sku,
            productName: newProd.name,
            type: 'Putaway Receipt',
            delta: openingStock,
            beforeOnHand: 0,
            afterOnHand: openingStock,
            referenceId: 'OPENING-STOCK',
            actorId: auth.session.sub,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            notes: `Initial product catalog opening balance in ${binCode}`,
          },
          'Product Created with Opening Stock',
          'Product Catalog',
          `Created ${newProd.sku} (${newProd.name}) with ${openingStock} units in ${binCode}`
        );
      }
      return nextState;
    }

    if (action === 'recordInwardPo') {
      const sku = String(body.sku ?? '');
      const supplierName = String(body.supplierName ?? 'Authorized Supplier');
      const expectedQty = Math.max(1, Number(body.expectedQty ?? 1));
      const targetBin = String(body.targetBin ?? 'A-01-B1');
      const prod = (current.products ?? []).find(
        (p) => p.tenantId === tenantId && p.warehouseId === targetWhId && p.sku === sku
      );
      const poNumber = String(body.poNumber ?? `PO-2026-${Date.now().toString().slice(-4)}`);
      const deliveryId = `INB-${Date.now().toString().slice(-5)}`;

      return {
        ...current,
        operatorInboundDeliveries: [
          {
            id: deliveryId,
            tenantId,
            warehouseId: targetWhId,
            poNumber,
            supplierName,
            expectedDate: String(body.expectedDate ?? today),
            status: 'Scheduled',
            updatedAt: ts,
            lines: [
              {
                id: `INBL-${Date.now().toString().slice(-5)}`,
                sku,
                productName: prod?.name ?? String(body.productName ?? sku),
                barcode: prod?.barcode ?? `890${Date.now().toString().slice(-6)}`,
                expectedQty,
                receivedQty: expectedQty,
                damagedQty: 0,
                excessQty: 0,
                shortageQty: 0,
                targetRack: prod?.rackCode ?? 'R-A1',
                targetBin,
                putawayConfirmed: false,
              },
            ],
          },
          ...(current.operatorInboundDeliveries ?? []),
        ],
        audits: [
          {
            id: `AUD-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Purchase Order Scheduled',
            module: 'Inward & Receiving',
            details: `${poNumber}: ${expectedQty} x ${sku} from ${supplierName}`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'recordOutwardOrder') {
      const sku = String(body.sku ?? '');
      const customerName = String(body.customerName ?? 'B2B Customer');
      const requiredQty = Math.max(1, Number(body.requiredQty ?? 1));
      const invItem = current.inventory.find(
        (i) => i.tenantId === tenantId && i.warehouseId === targetWhId && i.sku === sku
      );
      if (!invItem || invItem.onHand - invItem.reserved < requiredQty) {
        return current;
      }
      const orderNumber = String(body.orderNumber ?? `SO-2026-${Date.now().toString().slice(-4)}`);
      return {
        ...current,
        inventory: current.inventory.map((i) =>
          i.id === invItem.id ? { ...i, reserved: i.reserved + requiredQty } : i
        ),
        operatorOutboundOrders: [
          {
            id: `ORD-${Date.now().toString().slice(-5)}`,
            tenantId,
            warehouseId: targetWhId,
            orderNumber,
            customerName,
            priority: (body.priority as 'High' | 'Medium' | 'Low') ?? 'Medium',
            dueDate: today,
            status: 'Assigned',
            updatedAt: ts,
            lines: [
              {
                id: `ORDL-${Date.now().toString().slice(-5)}`,
                sku,
                productName: invItem.name,
                barcode: invItem.barcode ?? '8901000001',
                rackCode: invItem.rackCode ?? 'R-A1',
                binCode: invItem.binCode ?? invItem.location,
                requiredQty,
                pickedQty: 0,
                unavailableQty: 0,
                damagedQty: 0,
                packedConfirmed: false,
              },
            ],
          },
          ...(current.operatorOutboundOrders ?? []),
        ],
        audits: [
          {
            id: `AUD-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Sales Order Reserved',
            module: 'Outward & Dispatch',
            details: `${orderNumber}: reserved ${requiredQty} x ${sku} for ${customerName}`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'adjustStock') {
      const sku = String(body.sku ?? '');
      const delta = Number(body.delta ?? 0);
      const reason = String(body.reason ?? 'Authorized stock adjustment').trim();
      const invItem = current.inventory.find(
        (i) => i.tenantId === tenantId && i.warehouseId === targetWhId && i.sku === sku
      );
      if (!invItem || delta === 0) return current;
      const beforeOnHand = invItem.onHand;
      const afterOnHand = Math.max(invItem.reserved, beforeOnHand + delta);
      const nextState: SaasDatabaseState = {
        ...current,
        inventory: current.inventory.map((i) =>
          i.id === invItem.id ? { ...i, onHand: afterOnHand } : i
        ),
      };
      return appendStockTransaction(
        nextState,
        {
          tenantId,
          warehouseId: targetWhId,
          sku,
          productName: invItem.name,
          type: 'Approved Count Adjustment',
          delta: afterOnHand - beforeOnHand,
          beforeOnHand,
          afterOnHand,
          referenceId: `ADJ-${Date.now().toString().slice(-4)}`,
          actorId: auth.session.sub,
          actorName: auth.session.name,
          actorRole: auth.session.role,
          notes: reason,
        },
        'Stock Adjusted',
        'Inventory Control',
        `${sku}: ${beforeOnHand} -> ${afterOnHand} (${reason})`
      );
    }

    if (action === 'assignTask') {
      const t = body.task as Omit<TenantTask, 'id' | 'tenantId'> | undefined;
      if (!t?.title || !t?.assignedToId) return current;
      const created: TenantTask = {
        ...t,
        id: `TSK-${Date.now().toString().slice(-4)}`,
        tenantId,
        warehouseId: t.warehouseId || targetWhId,
        assignedBy: auth.session.name,
        progressPct: 0,
      };
      return {
        ...current,
        tasks: [created, ...current.tasks],
        operatorNotifications: [
          {
            id: `NTF-${Date.now().toString().slice(-5)}`,
            tenantId,
            warehouseId: created.warehouseId,
            employeeId: created.assignedToId,
            title: `New ${created.type} Task`,
            message: `${created.title} (Due: ${created.dueDate})`,
            category: 'Task',
            createdAt: ts,
            read: false,
          },
          ...(current.operatorNotifications ?? []),
        ],
      };
    }

    if (action === 'recordAuditDiscrepancy') {
      const sku = String(body.sku ?? '');
      const physicalQty = Math.max(0, Number(body.physicalQty ?? 0));
      const reason = String(body.reason ?? 'Physical audit variance').trim();
      const severity = (body.severity as 'Low' | 'Medium' | 'High') ?? 'Medium';
      const invItem = current.inventory.find(
        (i) => i.tenantId === tenantId && i.warehouseId === targetWhId && i.sku === sku
      );
      if (!invItem) return current;

      const discId = `DISC-${Date.now().toString().slice(-4)}`;
      const variance = physicalQty - invItem.onHand;
      return {
        ...current,
        auditDiscrepancies: [
          {
            id: discId,
            tenantId,
            warehouseId: targetWhId,
            sessionId: typeof body.sessionId === 'string' ? body.sessionId : undefined,
            sku,
            productName: invItem.name,
            systemQty: invItem.onHand,
            physicalQty,
            variance,
            reason,
            severity,
            status: 'Submitted for Review',
            reportedBy: auth.session.name,
            reportedAt: ts,
          },
          ...(current.auditDiscrepancies ?? []),
        ],
        operatorNotifications: [
          {
            id: `NTF-${Date.now().toString().slice(-5)}`,
            tenantId,
            warehouseId: targetWhId,
            title: `Audit Discrepancy Submitted (${discId})`,
            message: `${auth.session.name} reported ${variance} variance on ${sku} for Manager review.`,
            category: 'Approval',
            createdAt: ts,
            read: false,
          },
          ...(current.operatorNotifications ?? []),
        ],
        audits: [
          {
            id: `AUD-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Audit Discrepancy Submitted',
            module: 'Audit & Verification',
            details: `${discId}: ${sku} System=${invItem.onHand}, Physical=${physicalQty}, Variance=${variance}`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'resolveDiscrepancy') {
      const discrepancyId = String(body.discrepancyId ?? '');
      const decision =
        body.decision === 'Approved & Adjusted'
          ? 'Approved & Adjusted'
          : 'Rejected';
      const disc = (current.auditDiscrepancies ?? []).find(
        (d) => d.id === discrepancyId && d.tenantId === tenantId
      );
      if (!disc || disc.status !== 'Submitted for Review') return current;

      let nextState: SaasDatabaseState = {
        ...current,
        auditDiscrepancies: (current.auditDiscrepancies ?? []).map((d) =>
          d.id === discrepancyId
            ? {
                ...d,
                status: decision,
                reviewedBy: auth.session.name,
                reviewedAt: ts,
              }
            : d
        ),
      };

      if (decision === 'Approved & Adjusted' && disc.variance !== 0) {
        const invItem = nextState.inventory.find(
          (i) =>
            i.tenantId === tenantId &&
            i.warehouseId === disc.warehouseId &&
            i.sku === disc.sku
        );
        if (invItem) {
          const beforeOnHand = invItem.onHand;
          const afterOnHand = Math.max(invItem.reserved, beforeOnHand + disc.variance);
          nextState = {
            ...nextState,
            inventory: nextState.inventory.map((i) =>
              i.id === invItem.id ? { ...i, onHand: afterOnHand } : i
            ),
          };
          nextState = appendStockTransaction(
            nextState,
            {
              tenantId,
              warehouseId: disc.warehouseId,
              sku: disc.sku,
              productName: disc.productName,
              type: 'Approved Count Adjustment',
              delta: afterOnHand - beforeOnHand,
              beforeOnHand,
              afterOnHand,
              referenceId: disc.id,
              actorId: auth.session.sub,
              actorName: auth.session.name,
              actorRole: auth.session.role,
              notes: `Approved audit discrepancy: ${disc.reason}`,
            },
            'Audit Discrepancy Approved',
            'Inventory Control',
            `${disc.id}: adjusted ${disc.sku} from ${beforeOnHand} to ${afterOnHand}`
          );
        }
      }
      return nextState;
    }

    if (action === 'createAuditSession') {
      return {
        ...current,
        auditSessions: [
          {
            id: `ASES-${Date.now().toString().slice(-4)}`,
            tenantId,
            warehouseId: targetWhId,
            title: String(body.title ?? 'Scheduled Stock Audit'),
            auditType: String(body.auditType ?? 'Cycle Count'),
            warehouseName: String(body.warehouseName ?? 'Primary Hub'),
            scheduledDate: String(body.scheduledDate ?? today),
            auditorName: auth.session.name,
            status: 'In Progress',
            itemsChecked: 0,
            totalItems: current.inventory.filter(
              (i) => i.tenantId === tenantId && i.warehouseId === targetWhId
            ).length,
          },
          ...(current.auditSessions ?? []),
        ],
      };
    }

    if (action === 'createAuditFinding') {
      const whName =
        current.warehouses.find((w) => w.id === targetWhId)?.name ??
        String(body.warehouseName ?? 'Primary Hub');
      const findingId = `FND-${Date.now().toString().slice(-4)}`;
      const severity =
        (body.severity as 'Low' | 'Medium' | 'High' | 'Critical') ?? 'Medium';
      const title = String(body.title ?? 'Audit Finding').trim();
      const assignedToName =
        typeof body.assignedToName === 'string' && body.assignedToName.trim()
          ? body.assignedToName.trim()
          : undefined;
      const assignedToId =
        typeof body.assignedToId === 'string' && body.assignedToId.trim()
          ? body.assignedToId.trim()
          : undefined;
      const linkedType =
        (body.linkedType as
          | 'Inventory Discrepancy'
          | 'Stock Movement'
          | 'Damaged Product'
          | 'Compliance Violation'
          | 'Purchase Order'
          | 'General') ?? 'General';
      const linkedRef =
        typeof body.linkedRef === 'string' ? body.linkedRef.trim() : undefined;

      return {
        ...current,
        auditFindings: [
          {
            id: findingId,
            tenantId,
            warehouseId: targetWhId,
            warehouseName: whName,
            sessionId:
              typeof body.sessionId === 'string' ? body.sessionId : undefined,
            title,
            category: String(body.category ?? 'Inventory Control'),
            severity,
            status: 'Open',
            description: String(body.description ?? ''),
            recommendation:
              typeof body.recommendation === 'string'
                ? body.recommendation
                : undefined,
            assignedToId,
            assignedToName,
            linkedType,
            linkedRef,
            reportedBy: auth.session.name,
            createdAt: ts,
            updatedAt: ts,
            history: [
              {
                timestamp: ts,
                actor: auth.session.name,
                event: 'Finding Created',
                note: assignedToName
                  ? `Assigned to ${assignedToName}`
                  : undefined,
              },
            ],
          },
          ...(current.auditFindings ?? []),
        ],
        operatorNotifications: assignedToName
          ? [
              {
                id: `NTF-${Date.now().toString().slice(-5)}`,
                tenantId,
                warehouseId: targetWhId,
                title: `New Audit Finding (${findingId})`,
                message: `${auth.session.name} assigned "${title}" (${severity}) to ${assignedToName}.`,
                category: 'Approval',
                createdAt: ts,
                read: false,
              },
              ...(current.operatorNotifications ?? []),
            ]
          : current.operatorNotifications,
        audits: [
          {
            id: `AUD-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Audit Finding Created',
            module: 'Audit Findings',
            details: `${findingId}: ${title} (${severity}) in ${whName}`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'updateAuditFinding') {
      const findingId = String(body.findingId ?? '');
      const existing = (current.auditFindings ?? []).find(
        (f) => f.id === findingId && f.tenantId === tenantId
      );
      if (!existing || !allowedWhIds.includes(existing.warehouseId)) {
        return current;
      }
      const nextStatus =
        (body.status as 'Open' | 'Under Review' | 'Resolved' | 'Closed') ??
        existing.status;
      const note =
        typeof body.note === 'string' && body.note.trim()
          ? body.note.trim()
          : nextStatus !== existing.status
            ? `Status changed from ${existing.status} to ${nextStatus}`
            : 'Finding details updated';

      return {
        ...current,
        auditFindings: (current.auditFindings ?? []).map((f) =>
          f.id === findingId
            ? {
                ...f,
                title:
                  typeof body.title === 'string' && body.title.trim()
                    ? body.title.trim()
                    : f.title,
                category:
                  typeof body.category === 'string' && body.category.trim()
                    ? body.category.trim()
                    : f.category,
                severity:
                  (body.severity as 'Low' | 'Medium' | 'High' | 'Critical') ??
                  f.severity,
                status: nextStatus,
                description:
                  typeof body.description === 'string'
                    ? body.description
                    : f.description,
                recommendation:
                  typeof body.recommendation === 'string'
                    ? body.recommendation
                    : f.recommendation,
                assignedToId:
                  typeof body.assignedToId === 'string'
                    ? body.assignedToId
                    : f.assignedToId,
                assignedToName:
                  typeof body.assignedToName === 'string'
                    ? body.assignedToName
                    : f.assignedToName,
                linkedType:
                  (body.linkedType as typeof f.linkedType) ?? f.linkedType,
                linkedRef:
                  typeof body.linkedRef === 'string'
                    ? body.linkedRef
                    : f.linkedRef,
                updatedAt: ts,
                history: [
                  { timestamp: ts, actor: auth.session.name, event: 'Updated', note },
                  ...(f.history ?? []),
                ],
              }
            : f
        ),
        audits: [
          {
            id: `AUD-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Audit Finding Updated',
            module: 'Audit Findings',
            details: `${findingId} → ${nextStatus} (${note})`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'createCorrectiveAction') {
      const findingId = String(body.findingId ?? '');
      const finding = (current.auditFindings ?? []).find(
        (f) => f.id === findingId && f.tenantId === tenantId
      );
      const actionWhId = finding?.warehouseId ?? targetWhId;
      if (!allowedWhIds.includes(actionWhId)) return current;
      const whName =
        current.warehouses.find((w) => w.id === actionWhId)?.name ??
        finding?.warehouseName ??
        'Primary Hub';
      const caId = `CA-${Date.now().toString().slice(-4)}`;
      const title = String(body.title ?? finding?.title ?? 'Corrective Action').trim();
      const assignedOwner = String(body.assignedOwner ?? 'Warehouse Manager').trim();
      const priority =
        (body.priority as 'Low' | 'Medium' | 'High' | 'Critical') ??
        finding?.severity ??
        'Medium';
      const dueDate = String(body.dueDate ?? today);

      return {
        ...current,
        auditCorrectiveActions: [
          {
            id: caId,
            tenantId,
            warehouseId: actionWhId,
            warehouseName: whName,
            findingId: finding?.id ?? findingId,
            findingTitle: finding?.title ?? String(body.findingTitle ?? ''),
            title,
            description: String(body.description ?? ''),
            department: String(body.department ?? 'Warehouse Operations'),
            assignedToId:
              typeof body.assignedToId === 'string' ? body.assignedToId : undefined,
            assignedOwner,
            priority,
            dueDate,
            status: 'Pending',
            reviewStatus: 'Pending Review',
            submittedExplanation: '',
            auditorComments: [],
            createdBy: auth.session.name,
            createdAt: ts,
            updatedAt: ts,
            history: [
              {
                timestamp: ts,
                actor: auth.session.name,
                event: 'Corrective Action Created',
                note: `Assigned to ${assignedOwner}, due ${dueDate}`,
              },
            ],
          },
          ...(current.auditCorrectiveActions ?? []),
        ],
        auditFindings: finding
          ? (current.auditFindings ?? []).map((f) =>
              f.id === finding.id && f.status === 'Open'
                ? {
                    ...f,
                    status: 'Under Review',
                    updatedAt: ts,
                    history: [
                      {
                        timestamp: ts,
                        actor: auth.session.name,
                        event: 'Corrective Action Assigned',
                        note: `${caId} assigned to ${assignedOwner}`,
                      },
                      ...(f.history ?? []),
                    ],
                  }
                : f
            )
          : current.auditFindings,
        operatorNotifications: [
          {
            id: `NTF-${Date.now().toString().slice(-5)}`,
            tenantId,
            warehouseId: actionWhId,
            title: `Corrective Action Assigned (${caId})`,
            message: `${assignedOwner}: "${title}" due by ${dueDate}.`,
            category: 'Approval',
            createdAt: ts,
            read: false,
          },
          ...(current.operatorNotifications ?? []),
        ],
        audits: [
          {
            id: `AUD-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Corrective Action Created',
            module: 'Corrective Actions',
            details: `${caId} for ${finding?.id ?? findingId} assigned to ${assignedOwner}`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'updateCorrectiveAction') {
      const actionId = String(body.actionId ?? '');
      const existing = (current.auditCorrectiveActions ?? []).find(
        (c) => c.id === actionId && c.tenantId === tenantId
      );
      if (!existing || !allowedWhIds.includes(existing.warehouseId)) {
        return current;
      }

      const reviewDecision = body.reviewDecision as
        | 'Approved'
        | 'Rejected'
        | undefined;
      if (reviewDecision && !AUDITOR_ROLES.has(auth.session.role)) {
        return current;
      }

      const reviewComment =
        typeof body.reviewComment === 'string' ? body.reviewComment.trim() : '';
      let nextStatus =
        (body.status as 'Pending' | 'In Progress' | 'Completed' | 'Overdue') ??
        existing.status;
      let nextReviewStatus = existing.reviewStatus ?? 'Pending Review';
      const nextComments = [...(existing.auditorComments ?? [])];

      if (reviewDecision === 'Approved') {
        nextStatus = 'Completed';
        nextReviewStatus = 'Approved';
        if (reviewComment) nextComments.unshift(`[Approved] ${reviewComment}`);
      } else if (reviewDecision === 'Rejected') {
        nextStatus = 'In Progress';
        nextReviewStatus = 'Rejected';
        if (reviewComment) nextComments.unshift(`[Rejected] ${reviewComment}`);
      }

      const submittedExplanation =
        typeof body.submittedExplanation === 'string'
          ? body.submittedExplanation
          : existing.submittedExplanation;
      const completionProofName =
        typeof body.completionProofName === 'string'
          ? body.completionProofName
          : existing.completionProofName;
      const completionProofEvidenceId =
        typeof body.completionProofEvidenceId === 'string'
          ? body.completionProofEvidenceId
          : existing.completionProofEvidenceId;
      const isProofSubmission =
        typeof body.submittedExplanation === 'string' ||
        typeof body.completionProofName === 'string';

      const eventLabel = reviewDecision
        ? `Resolution ${reviewDecision}`
        : isProofSubmission
          ? 'Completion Proof Submitted'
          : `Status → ${nextStatus}`;

      let nextFindings = current.auditFindings ?? [];
      if (reviewDecision === 'Approved' && existing.findingId) {
        nextFindings = nextFindings.map((f) =>
          f.id === existing.findingId
            ? {
                ...f,
                status: 'Resolved',
                updatedAt: ts,
                history: [
                  {
                    timestamp: ts,
                    actor: auth.session.name,
                    event: 'Auto-Resolved',
                    note: `Corrective action ${actionId} approved by ${auth.session.name}`,
                  },
                  ...(f.history ?? []),
                ],
              }
            : f
        );
      } else if (reviewDecision === 'Rejected' && existing.findingId) {
        nextFindings = nextFindings.map((f) =>
          f.id === existing.findingId
            ? {
                ...f,
                status: 'Under Review',
                updatedAt: ts,
                history: [
                  {
                    timestamp: ts,
                    actor: auth.session.name,
                    event: 'Resolution Rejected',
                    note: reviewComment || `Corrective action ${actionId} requires rework`,
                  },
                  ...(f.history ?? []),
                ],
              }
            : f
        );
      }

      return {
        ...current,
        auditCorrectiveActions: (current.auditCorrectiveActions ?? []).map((c) =>
          c.id === actionId
            ? {
                ...c,
                status: nextStatus,
                reviewStatus: nextReviewStatus,
                submittedExplanation,
                completionProofName,
                completionProofEvidenceId,
                submittedAt: isProofSubmission ? ts : c.submittedAt,
                submittedBy: isProofSubmission ? auth.session.name : c.submittedBy,
                reviewedBy: reviewDecision ? auth.session.name : c.reviewedBy,
                reviewedAt: reviewDecision ? ts : c.reviewedAt,
                auditorComments: nextComments,
                updatedAt: ts,
                history: [
                  {
                    timestamp: ts,
                    actor: auth.session.name,
                    event: eventLabel,
                    note: reviewComment || undefined,
                  },
                  ...(c.history ?? []),
                ],
              }
            : c
        ),
        auditFindings: nextFindings,
        audits: [
          {
            id: `AUD-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: `Corrective Action: ${eventLabel}`,
            module: 'Corrective Actions',
            details: `${actionId} (Finding ${existing.findingId}) → ${nextStatus}`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'generateAuditReport') {
      const whInv = current.inventory.filter(
        (i) => i.tenantId === tenantId && i.warehouseId === targetWhId
      );
      const discCount = (current.auditDiscrepancies ?? []).filter(
        (d) => d.tenantId === tenantId && d.warehouseId === targetWhId
      ).length;
      const accuracyPct =
        whInv.length > 0
          ? Number(
              Math.max(
                80,
                ((whInv.length - discCount) / whInv.length) * 100
              ).toFixed(1)
            )
          : 100;

      return {
        ...current,
        auditReports: [
          {
            id: `AREP-${Date.now().toString().slice(-4)}`,
            tenantId,
            warehouseId: targetWhId,
            title: String(body.title ?? `Audit Compliance Report (${today})`),
            period: String(body.period ?? today),
            accuracyPct,
            totalDiscrepancies: discCount,
            generatedBy: auth.session.name,
            generatedAt: ts,
            summary: `Evaluated ${whInv.length} SKUs with ${discCount} discrepancy records (${accuracyPct}% accuracy).`,
          },
          ...(current.auditReports ?? []),
        ],
      };
    }

    return current;
  });

  return NextResponse.json({
    ok: true,
    ...scopeWorkspaceResponse(updated, tenantId, allowedWhIds),
  });
}
