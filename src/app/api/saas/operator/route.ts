import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import {
  appendStockTransaction,
  buildScopedOperatorPayload,
  ensureWarehouseSeedData,
  getAllowedWarehouseIds,
  nowTimestamp,
  todayDate,
} from '../../../../lib/operatorWorkspace';
import {
  loadSaasState,
  mutateSaasState,
  type SaasDatabaseState,
} from '../../../../lib/saasRepository';
import type { TenantTask } from '../../../../types/saas';

const OPERATOR_FORBIDDEN_ACTIONS = new Set([
  'approvePurchaseOrder',
  'updateProductMaster',
  'unauthorizedAdjustment',
  'approveStockCount',
]);

const MANAGER_APPROVER_ROLES = new Set([
  'SaaS Super Admin',
  'Warehouse Owner',
  'Warehouse Manager',
  'Inventory Manager',
]);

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
  const primaryWhId = allowedWhIds[0];

  let latest = initial;
  if (primaryWhId) {
    latest = await mutateSaasState((current) =>
      ensureWarehouseSeedData(
        current,
        tenantId,
        primaryWhId,
        auth.session.sub,
        auth.session.name
      )
    );
  }

  return NextResponse.json({
    ok: true,
    ...buildScopedOperatorPayload(latest, auth.session, tenantId, allowedWhIds),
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
    auth.session.role === 'Warehouse Operator' &&
    OPERATOR_FORBIDDEN_ACTIONS.has(action)
  ) {
    return NextResponse.json(
      {
        error:
          'Access denied: Warehouse Operators cannot approve purchase orders, edit product master data, or approve stock adjustments.',
      },
      { status: 403 }
    );
  }

  if (
    (action === 'approveStockCount' || action === 'assignTask') &&
    !MANAGER_APPROVER_ROLES.has(auth.session.role)
  ) {
    return NextResponse.json(
      { error: 'Only Warehouse Manager or Owner can perform this action.' },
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

  const updated = await mutateSaasState((current) => {
    // 1. Task lifecycle & issue reporting
    if (action === 'updateTask') {
      const taskId = String(body.taskId ?? '');
      const status = body.status as TenantTask['status'] | undefined;
      const progressPct =
        typeof body.progressPct === 'number' ? body.progressPct : undefined;
      const notes = typeof body.notes === 'string' ? body.notes : undefined;

      const targetTask = current.tasks.find(
        (t) =>
          t.id === taskId &&
          t.tenantId === tenantId &&
          allowedWhIds.includes(t.warehouseId)
      );
      if (!targetTask) return current;
      if (
        auth.session.role === 'Warehouse Operator' &&
        targetTask.assignedToId !== auth.session.sub &&
        targetTask.assignedToName !== auth.session.name
      ) {
        return current;
      }

      const nextStatus = status ?? targetTask.status;
      const nextProgress =
        nextStatus === 'Completed'
          ? 100
          : progressPct ?? (nextStatus === 'In Progress' ? Math.max(25, targetTask.progressPct ?? 0) : targetTask.progressPct ?? 0);

      return {
        ...current,
        tasks: current.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: nextStatus,
                progressPct: nextProgress,
                notes: notes ?? t.notes,
                acceptedAt: t.acceptedAt ?? (nextStatus !== 'Pending' ? ts : undefined),
                startedAt: t.startedAt ?? (nextStatus === 'In Progress' ? ts : undefined),
                completedAt: nextStatus === 'Completed' ? ts : t.completedAt,
              }
            : t
        ),
        audits: [
          {
            id: `AUD-OP-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: `Task ${nextStatus}`,
            module: 'Operator Tasks',
            details: `${targetTask.id} (${targetTask.title}) updated to ${nextStatus} (${nextProgress}%)`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'reportTaskIssue') {
      const taskId = String(body.taskId ?? '');
      const description = String(body.description ?? '').trim();
      const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl : undefined;
      const severity = (body.severity as 'Low' | 'Medium' | 'High') ?? 'Medium';
      if (!description) return current;

      return {
        ...current,
        tasks: current.tasks.map((t) =>
          t.id === taskId && t.tenantId === tenantId && allowedWhIds.includes(t.warehouseId)
            ? {
                ...t,
                issueReports: [
                  {
                    id: `ISS-${Date.now().toString().slice(-5)}`,
                    description,
                    imageUrl,
                    severity,
                    reportedBy: auth.session.name,
                    reportedAt: ts,
                    status: 'Open',
                  },
                  ...(t.issueReports ?? []),
                ],
              }
            : t
        ),
        audits: [
          {
            id: `AUD-OP-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Task Issue Reported',
            module: 'Operator Tasks',
            details: `Issue on ${taskId} (${severity}): ${description}`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'assignTask') {
      const t = body.task as Omit<TenantTask, 'id' | 'tenantId'> | undefined;
      if (!t?.title || !t?.assignedToId || !t?.warehouseId) return current;
      const created: TenantTask = {
        ...t,
        id: `TSK-${Date.now().toString().slice(-4)}`,
        tenantId,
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
            warehouseId: t.warehouseId,
            employeeId: t.assignedToId,
            title: `New ${t.type} Task Assigned`,
            message: `${t.title} (Priority: ${t.priority}, Due: ${t.dueDate})`,
            category: 'Task',
            createdAt: ts,
            read: false,
          },
          ...(current.operatorNotifications ?? []),
        ],
      };
    }

    // 2. Receiving & Putaway
    if (action === 'confirmPutaway') {
      const deliveryId = String(body.deliveryId ?? '');
      const lineId = String(body.lineId ?? '');
      const receivedQty = Math.max(0, Number(body.receivedQty ?? 0));
      const damagedQty = Math.max(0, Number(body.damagedQty ?? 0));
      const targetRack = String(body.targetRack ?? 'R-A').trim();
      const targetBin = String(body.targetBin ?? 'A-01-B1').trim();
      const notes = typeof body.notes === 'string' ? body.notes.trim() : undefined;

      const delivery = (current.operatorInboundDeliveries ?? []).find(
        (d) =>
          d.id === deliveryId &&
          d.tenantId === tenantId &&
          allowedWhIds.includes(d.warehouseId)
      );
      const line = delivery?.lines.find((l) => l.id === lineId);
      if (!delivery || !line || line.putawayConfirmed) return current;

      const goodQty = Math.max(0, receivedQty - damagedQty);
      const shortageQty = Math.max(0, line.expectedQty - receivedQty);
      const excessQty = Math.max(0, receivedQty - line.expectedQty);
      const hasException = damagedQty > 0 || shortageQty > 0 || excessQty > 0;

      let stateNext: SaasDatabaseState = {
        ...current,
        operatorInboundDeliveries: (current.operatorInboundDeliveries ?? []).map((d) => {
          if (d.id !== deliveryId) return d;
          const nextLines = d.lines.map((l) =>
            l.id === lineId
              ? {
                  ...l,
                  receivedQty,
                  damagedQty,
                  shortageQty,
                  excessQty,
                  targetRack,
                  targetBin,
                  notes,
                  putawayConfirmed: true,
                }
              : l
          );
          const allDone = nextLines.every((l) => l.putawayConfirmed);
          return {
            ...d,
            updatedAt: ts,
            status: allDone
              ? hasException
                ? 'Exception Reported'
                : 'Putaway Completed'
              : 'Receiving',
            lines: nextLines,
          };
        }),
      };

      const invItem = stateNext.inventory.find(
        (i) =>
          i.tenantId === tenantId &&
          i.warehouseId === delivery.warehouseId &&
          i.sku === line.sku
      );
      if (goodQty > 0) {
        const beforeOnHand = invItem?.onHand ?? 0;
        const afterOnHand = beforeOnHand + goodQty;
        if (invItem) {
          stateNext = {
            ...stateNext,
            inventory: stateNext.inventory.map((i) =>
              i.id === invItem.id
                ? {
                    ...i,
                    onHand: afterOnHand,
                    rackCode: targetRack,
                    binCode: targetBin,
                    location: targetBin,
                  }
                : i
            ),
          };
        } else {
          stateNext = {
            ...stateNext,
            inventory: [
              ...stateNext.inventory,
              {
                id: `TINV-${Date.now().toString().slice(-4)}`,
                tenantId,
                warehouseId: delivery.warehouseId,
                sku: line.sku,
                barcode: line.barcode,
                name: line.productName,
                category: 'Inbound Putaway',
                location: targetBin,
                rackCode: targetRack,
                binCode: targetBin,
                onHand: afterOnHand,
                reserved: 0,
                reorderLevel: 10,
                unitPrice: 0,
              },
            ],
          };
        }
        stateNext = appendStockTransaction(
          stateNext,
          {
            tenantId,
            warehouseId: delivery.warehouseId,
            sku: line.sku,
            productName: line.productName,
            type: 'Putaway Receipt',
            delta: goodQty,
            beforeOnHand,
            afterOnHand,
            referenceId: delivery.poNumber,
            actorId: auth.session.sub,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            notes: hasException
              ? `Damaged: ${damagedQty}, Shortage: ${shortageQty}, Excess: ${excessQty}`
              : `Putaway confirmed to ${targetRack} / ${targetBin}`,
          },
          'Receiving Putaway Confirmed',
          'Receiving & Putaway',
          `${delivery.poNumber}: +${goodQty} ${line.sku} put away to ${targetBin}`
        );
      }

      if (goodQty > 0) {
        stateNext = {
          ...stateNext,
          operatorBins: (stateNext.operatorBins ?? []).map((b) => {
            if (b.warehouseId !== delivery.warehouseId || b.binCode !== targetBin) {
              return b;
            }
            const nextOccupied = Math.min(b.capacity, b.occupied + goodQty);
            const existingItem = b.items.find((it) => it.sku === line.sku);
            const nextItems = existingItem
              ? b.items.map((it) =>
                  it.sku === line.sku ? { ...it, qty: it.qty + goodQty } : it
                )
              : [...b.items, { sku: line.sku, productName: line.productName, qty: goodQty }];
            return {
              ...b,
              occupied: nextOccupied,
              status:
                nextOccupied >= b.capacity
                  ? 'Full'
                  : nextOccupied >= b.capacity * 0.8
                    ? 'Near Full'
                    : 'Available',
              items: nextItems,
            };
          }),
        };
      }

      return stateNext;
    }

    // 3. Picking & Packing
    if (action === 'pickOrderLine') {
      const orderId = String(body.orderId ?? '');
      const lineId = String(body.lineId ?? '');
      const pickedQty = Math.max(0, Number(body.pickedQty ?? 0));
      const unavailableQty = Math.max(0, Number(body.unavailableQty ?? 0));
      const damagedQty = Math.max(0, Number(body.damagedQty ?? 0));
      const issueNote =
        typeof body.issueNote === 'string' ? body.issueNote.trim() : undefined;

      return {
        ...current,
        operatorOutboundOrders: (current.operatorOutboundOrders ?? []).map((o) => {
          if (
            o.id !== orderId ||
            o.tenantId !== tenantId ||
            !allowedWhIds.includes(o.warehouseId)
          ) {
            return o;
          }
          const nextLines = o.lines.map((l) =>
            l.id === lineId
              ? {
                  ...l,
                  pickedQty,
                  unavailableQty,
                  damagedQty,
                  issueNote,
                  packedConfirmed: pickedQty >= l.requiredQty && damagedQty === 0 && unavailableQty === 0,
                }
              : l
          );
          const hasIssue = nextLines.some(
            (l) => l.damagedQty > 0 || l.unavailableQty > 0
          );
          const allPicked = nextLines.every(
            (l) => l.pickedQty + l.unavailableQty + l.damagedQty >= l.requiredQty
          );
          return {
            ...o,
            updatedAt: ts,
            status: hasIssue
              ? 'Exception Reported'
              : allPicked
                ? 'Picked'
                : 'Picking',
            lines: nextLines,
          };
        }),
      };
    }

    if (action === 'completePacking') {
      const orderId = String(body.orderId ?? '');
      const packageCount = Math.max(1, Number(body.packageCount ?? 1));
      const markReady = Boolean(body.markReady);

      const order = (current.operatorOutboundOrders ?? []).find(
        (o) =>
          o.id === orderId &&
          o.tenantId === tenantId &&
          allowedWhIds.includes(o.warehouseId)
      );
      if (!order || order.status === 'Ready for Dispatch') return current;

      let stateNext: SaasDatabaseState = {
        ...current,
        operatorOutboundOrders: (current.operatorOutboundOrders ?? []).map((o) =>
          o.id === orderId
            ? {
                ...o,
                packageCount,
                status: markReady ? 'Ready for Dispatch' : 'Packing',
                updatedAt: ts,
                lines: o.lines.map((l) => ({ ...l, packedConfirmed: true })),
              }
            : o
        ),
      };

      if (markReady) {
        for (const line of order.lines) {
          if (line.pickedQty <= 0) continue;
          const invItem = stateNext.inventory.find(
            (i) =>
              i.tenantId === tenantId &&
              i.warehouseId === order.warehouseId &&
              i.sku === line.sku
          );
          if (invItem) {
            const beforeOnHand = invItem.onHand;
            const afterOnHand = Math.max(0, beforeOnHand - line.pickedQty);
            stateNext = {
              ...stateNext,
              inventory: stateNext.inventory.map((i) =>
                i.id === invItem.id
                  ? {
                      ...i,
                      onHand: afterOnHand,
                      reserved: Math.max(0, i.reserved - line.pickedQty),
                    }
                  : i
              ),
            };
            stateNext = appendStockTransaction(
              stateNext,
              {
                tenantId,
                warehouseId: order.warehouseId,
                sku: line.sku,
                productName: line.productName,
                type: 'Order Dispatch',
                delta: -line.pickedQty,
                beforeOnHand,
                afterOnHand,
                referenceId: order.orderNumber,
                actorId: auth.session.sub,
                actorName: auth.session.name,
                actorRole: auth.session.role,
                notes: `Packed (${packageCount} pkg) and marked Ready for Dispatch`,
              },
              'Order Ready for Dispatch',
              'Picking & Packing',
              `${order.orderNumber}: -${line.pickedQty} ${line.sku} packed & staged`
            );
          }
        }
      }

      return stateNext;
    }

    // 4. Bin Movement
    if (action === 'moveBinStock') {
      const sourceBinCode = String(body.sourceBinCode ?? '');
      const targetBinCode = String(body.targetBinCode ?? '');
      const sku = String(body.sku ?? '');
      const qty = Math.max(1, Number(body.qty ?? 0));
      if (!sourceBinCode || !targetBinCode || sourceBinCode === targetBinCode || !sku) {
        return current;
      }

      const sourceBin = (current.operatorBins ?? []).find(
        (b) =>
          b.tenantId === tenantId &&
          b.warehouseId === targetWhId &&
          b.binCode === sourceBinCode
      );
      const targetBin = (current.operatorBins ?? []).find(
        (b) =>
          b.tenantId === tenantId &&
          b.warehouseId === targetWhId &&
          b.binCode === targetBinCode
      );
      if (!sourceBin || !targetBin) return current;
      const srcItem = sourceBin.items.find((it) => it.sku === sku);
      if (!srcItem || srcItem.qty < qty) return current;

      let stateNext: SaasDatabaseState = {
        ...current,
        operatorBins: (current.operatorBins ?? []).map((b) => {
          if (b.id === sourceBin.id) {
            const nextOcc = Math.max(0, b.occupied - qty);
            return {
              ...b,
              occupied: nextOcc,
              status: nextOcc >= b.capacity ? 'Full' : 'Available',
              items: b.items
                .map((it) => (it.sku === sku ? { ...it, qty: it.qty - qty } : it))
                .filter((it) => it.qty > 0),
            };
          }
          if (b.id === targetBin.id) {
            const nextOcc = Math.min(b.capacity, b.occupied + qty);
            const hasTarget = b.items.some((it) => it.sku === sku);
            return {
              ...b,
              occupied: nextOcc,
              status:
                nextOcc >= b.capacity
                  ? 'Full'
                  : nextOcc >= b.capacity * 0.8
                    ? 'Near Full'
                    : 'Available',
              items: hasTarget
                ? b.items.map((it) =>
                    it.sku === sku ? { ...it, qty: it.qty + qty } : it
                  )
                : [...b.items, { sku, productName: srcItem.productName, qty }],
            };
          }
          return b;
        }),
      };

      const invItem = stateNext.inventory.find(
        (i) => i.tenantId === tenantId && i.warehouseId === targetWhId && i.sku === sku
      );
      if (invItem) {
        stateNext = appendStockTransaction(
          stateNext,
          {
            tenantId,
            warehouseId: targetWhId,
            sku,
            productName: invItem.name,
            type: 'Bin Transfer',
            delta: 0,
            beforeOnHand: invItem.onHand,
            afterOnHand: invItem.onHand,
            referenceId: `${sourceBinCode}->${targetBinCode}`,
            actorId: auth.session.sub,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            notes: `Moved ${qty} units from ${sourceBinCode} to ${targetBinCode}`,
          },
          'Bin Stock Movement',
          'Bin & Rack Management',
          `Moved ${qty} ${sku} from ${sourceBinCode} to ${targetBinCode}`
        );
      }

      return stateNext;
    }

    // 5. Stock Counting & Manager Approval
    if (action === 'submitStockCount') {
      const countId = String(body.countId ?? '');
      const countedQty = Math.max(0, Number(body.countedQty ?? 0));
      const notes = typeof body.notes === 'string' ? body.notes.trim() : undefined;

      const countItem = (current.operatorStockCounts ?? []).find(
        (c) =>
          c.id === countId &&
          c.tenantId === tenantId &&
          allowedWhIds.includes(c.warehouseId)
      );
      if (!countItem) return current;
      const discrepancy = countedQty - countItem.systemQty;

      return {
        ...current,
        operatorStockCounts: (current.operatorStockCounts ?? []).map((c) =>
          c.id === countId
            ? {
                ...c,
                countedQty,
                discrepancy,
                notes,
                status: 'Submitted for Approval',
              }
            : c
        ),
        operatorNotifications: [
          {
            id: `NTF-${Date.now().toString().slice(-5)}`,
            tenantId,
            warehouseId: countItem.warehouseId,
            title: `Stock Count Submitted (${countItem.countNumber})`,
            message: `${auth.session.name} counted ${countedQty} vs ${countItem.systemQty} (${discrepancy >= 0 ? `+${discrepancy}` : discrepancy}) for ${countItem.sku}.`,
            category: 'Approval',
            createdAt: ts,
            read: false,
          },
          ...(current.operatorNotifications ?? []),
        ],
        audits: [
          {
            id: `AUD-OP-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: 'Stock Count Submitted',
            module: 'Stock Counting',
            details: `${countItem.countNumber} (${countItem.sku}): Physical=${countedQty}, System=${countItem.systemQty}, Variance=${discrepancy}`,
          },
          ...current.audits,
        ],
      };
    }

    if (action === 'approveStockCount') {
      const countId = String(body.countId ?? '');
      const decision = body.decision === 'Approved' ? 'Approved' : 'Rejected';
      const countItem = (current.operatorStockCounts ?? []).find(
        (c) => c.id === countId && c.tenantId === tenantId
      );
      if (!countItem || countItem.status !== 'Submitted for Approval') {
        return current;
      }

      let stateNext: SaasDatabaseState = {
        ...current,
        operatorStockCounts: (current.operatorStockCounts ?? []).map((c) =>
          c.id === countId
            ? {
                ...c,
                status: decision,
                reviewedBy: auth.session.name,
                reviewedAt: ts,
              }
            : c
        ),
      };

      if (decision === 'Approved' && countItem.discrepancy !== 0) {
        const invItem = stateNext.inventory.find(
          (i) =>
            i.tenantId === tenantId &&
            i.warehouseId === countItem.warehouseId &&
            i.sku === countItem.sku
        );
        if (invItem) {
          const beforeOnHand = invItem.onHand;
          const afterOnHand = Math.max(0, beforeOnHand + countItem.discrepancy);
          stateNext = {
            ...stateNext,
            inventory: stateNext.inventory.map((i) =>
              i.id === invItem.id ? { ...i, onHand: afterOnHand } : i
            ),
          };
          stateNext = appendStockTransaction(
            stateNext,
            {
              tenantId,
              warehouseId: countItem.warehouseId,
              sku: countItem.sku,
              productName: countItem.productName,
              type: 'Approved Count Adjustment',
              delta: countItem.discrepancy,
              beforeOnHand,
              afterOnHand,
              referenceId: countItem.countNumber,
              actorId: auth.session.sub,
              actorName: auth.session.name,
              actorRole: auth.session.role,
              notes: `Manager approved count variance (${countItem.discrepancy})`,
            },
            'Stock Count Approved',
            'Stock Counting',
            `${countItem.countNumber}: adjusted ${countItem.sku} by ${countItem.discrepancy}`
          );
        }
      }
      return stateNext;
    }

    // 6. Stock Transfers
    if (action === 'confirmTransfer') {
      const transferId = String(body.transferId ?? '');
      const confirmedQty = Math.max(0, Number(body.confirmedQty ?? 0));
      const notes = typeof body.notes === 'string' ? body.notes.trim() : undefined;

      const transfer = (current.operatorTransfers ?? []).find(
        (tr) =>
          tr.id === transferId &&
          tr.tenantId === tenantId &&
          allowedWhIds.includes(tr.warehouseId)
      );
      if (!transfer) return current;
      const discrepancyQty = confirmedQty - transfer.requestedQty;

      return {
        ...current,
        operatorTransfers: (current.operatorTransfers ?? []).map((tr) =>
          tr.id === transferId
            ? {
                ...tr,
                confirmedQty,
                discrepancyQty,
                notes,
                status:
                  discrepancyQty === 0 ? 'Completed' : 'Discrepancy Reported',
              }
            : tr
        ),
        audits: [
          {
            id: `AUD-OP-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action:
              discrepancyQty === 0
                ? 'Stock Transfer Completed'
                : 'Transfer Discrepancy Reported',
            module: 'Stock Transfers',
            details: `${transfer.transferNumber}: ${confirmedQty}/${transfer.requestedQty} ${transfer.sku} (${transfer.sourceLocation} -> ${transfer.destinationLocation})`,
          },
          ...current.audits,
        ],
      };
    }

    // 7. Attendance Clock-In / Clock-Out
    if (action === 'clockIn' || action === 'clockOut') {
      const timeStr = new Date().toTimeString().slice(0, 5);
      const today = todayDate();
      const existing = (current.operatorAttendance ?? []).find(
        (a) =>
          a.tenantId === tenantId &&
          a.warehouseId === targetWhId &&
          a.employeeId === auth.session.sub &&
          a.date === today
      );

      const nextAttendance = existing
        ? (current.operatorAttendance ?? []).map((a) =>
            a.id === existing.id
              ? {
                  ...a,
                  clockInTime:
                    action === 'clockIn' ? a.clockInTime ?? timeStr : a.clockInTime,
                  clockOutTime: action === 'clockOut' ? timeStr : a.clockOutTime,
                  status:
                    action === 'clockOut'
                      ? ('Completed' as const)
                      : ('Clocked In' as const),
                }
              : a
          )
        : [
            {
              id: `ATT-${Date.now().toString().slice(-5)}`,
              tenantId,
              warehouseId: targetWhId,
              employeeId: auth.session.sub,
              employeeName: auth.session.name,
              date: today,
              shiftName: 'Morning Fulfillment Shift',
              clockInTime: action === 'clockIn' ? timeStr : undefined,
              clockOutTime: action === 'clockOut' ? timeStr : undefined,
              status:
                action === 'clockOut'
                  ? ('Completed' as const)
                  : ('Clocked In' as const),
            },
            ...(current.operatorAttendance ?? []),
          ];

      return {
        ...current,
        operatorAttendance: nextAttendance,
        audits: [
          {
            id: `AUD-OP-${Date.now().toString().slice(-5)}`,
            tenantId,
            timestamp: ts,
            actorName: auth.session.name,
            actorRole: auth.session.role,
            action: action === 'clockIn' ? 'Operator Clocked In' : 'Operator Clocked Out',
            module: 'Attendance & Shifts',
            details: `${auth.session.name} ${action === 'clockIn' ? 'clocked in' : 'clocked out'} at ${timeStr}`,
          },
          ...current.audits,
        ],
      };
    }

    return current;
  });

  return NextResponse.json({
    ok: true,
    ...buildScopedOperatorPayload(updated, auth.session, tenantId, allowedWhIds),
  });
}
