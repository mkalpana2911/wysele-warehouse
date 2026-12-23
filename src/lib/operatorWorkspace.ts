import type { JwtSessionPayload } from './jwtAuth';
import type { SaasDatabaseState } from './saasRepository';
import { ensureTenantWarehouseSeed } from './sharedWarehouseSeed';
import type {
  InventoryTransactionRecord,
  OperatorAttendanceRecord,
  OperatorBinLocation,
  OperatorInboundDelivery,
  OperatorNotification,
  OperatorOutboundOrder,
  OperatorShiftSchedule,
  OperatorStockCount,
  OperatorStockTransfer,
  OperatorWorkspacePayload,
} from '../types/operator';
import type { TenantInventoryItem, TenantTask } from '../types/saas';

export function nowTimestamp(): string {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

export function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getAllowedWarehouseIds(
  session: JwtSessionPayload,
  state: SaasDatabaseState,
  tenantId: string
): string[] {
  const tenantWhs = state.warehouses.filter((w) => w.tenantId === tenantId);
  if (
    session.role === 'SaaS Super Admin' ||
    session.role === 'Warehouse Owner' ||
    session.allWarehouses
  ) {
    return tenantWhs.map((w) => w.id);
  }
  const assigned = new Set(
    session.assignedWarehouseIds?.length
      ? session.assignedWarehouseIds
      : session.assignedWarehouseId
        ? [session.assignedWarehouseId]
        : []
  );
  if (assigned.size === 0) return tenantWhs.slice(0, 1).map((w) => w.id);
  return tenantWhs.filter((w) => assigned.has(w.id)).map((w) => w.id);
}

function enrichInventoryItem(
  item: TenantInventoryItem,
  idx: number
): TenantInventoryItem {
  const locParts = item.location.split('-');
  const rackCode = item.rackCode ?? (locParts[0] ? `R-${locParts[0]}` : `R-0${idx + 1}`);
  const binCode = item.binCode ?? `${item.location}`;
  return {
    ...item,
    barcode: item.barcode ?? `890100${String(idx + 1).padStart(4, '0')}`,
    description:
      item.description ??
      `${item.category} unit stored at ${item.location} for standard warehouse fulfillment.`,
    rackCode,
    binCode,
    batchNumber: item.batchNumber ?? `BATCH-26-${String(idx + 101)}`,
    expiryDate: item.expiryDate ?? '2027-09-30',
  };
}

export function ensureWarehouseSeedData(
  current: SaasDatabaseState,
  tenantId: string,
  warehouseId: string,
  operatorId: string,
  operatorName: string
): SaasDatabaseState {
  current = ensureTenantWarehouseSeed(
    current,
    tenantId,
    warehouseId,
    operatorName
  );
  const whItems = current.inventory
    .filter((i) => i.tenantId === tenantId && i.warehouseId === warehouseId)
    .map(enrichInventoryItem);

  const primarySku = whItems[0]?.sku ?? 'SKU-WF-101';
  const primaryName = whItems[0]?.name ?? 'Industrial Barcode Scanner';
  const primaryBarcode = whItems[0]?.barcode ?? '8901000001';
  const secondarySku = whItems[1]?.sku ?? 'SKU-WF-102';
  const secondaryName = whItems[1]?.name ?? 'Thermal Shipping Labels';
  const secondaryBarcode = whItems[1]?.barcode ?? '8901000002';

  const hasOperatorTasks = current.tasks.some(
    (t) =>
      t.tenantId === tenantId &&
      t.warehouseId === warehouseId &&
      (t.assignedToId === operatorId || t.assignedToName === operatorName)
  );

  const seededTasks: TenantTask[] = hasOperatorTasks
    ? []
    : [
        {
          id: `TSK-${warehouseId.slice(-3)}-101`,
          tenantId,
          warehouseId,
          title: `Receive & Putaway PO-2026-418 (${primarySku})`,
          description:
            'Unload supplier cartons at Dock 1, scan barcodes, inspect for damage, and confirm rack/bin putaway.',
          type: 'Receiving',
          assignedToId: operatorId,
          assignedToName: operatorName,
          assignedBy: 'Warehouse Manager',
          priority: 'High',
          status: 'Pending',
          progressPct: 0,
          dueDate: todayDate(),
          referenceId: `PO-${warehouseId.slice(-3)}-418`,
        },
        {
          id: `TSK-${warehouseId.slice(-3)}-102`,
          tenantId,
          warehouseId,
          title: `Pick & Pack Customer Order ORD-7821`,
          description:
            'Pick allocated units from assigned racks, verify barcode scan, pack carton, and stage for dispatch.',
          type: 'Picking',
          assignedToId: operatorId,
          assignedToName: operatorName,
          assignedBy: 'Warehouse Manager',
          priority: 'High',
          status: 'In Progress',
          progressPct: 45,
          dueDate: todayDate(),
          referenceId: `ORD-${warehouseId.slice(-3)}-7821`,
          acceptedAt: nowTimestamp(),
          startedAt: nowTimestamp(),
        },
        {
          id: `TSK-${warehouseId.slice(-3)}-103`,
          tenantId,
          warehouseId,
          title: `Cycle Count Bin A-01 (${secondarySku})`,
          description:
            'Perform physical bin verification and submit variance report for Warehouse Manager approval.',
          type: 'Cycle Count',
          assignedToId: operatorId,
          assignedToName: operatorName,
          assignedBy: 'Warehouse Manager',
          priority: 'Medium',
          status: 'Pending',
          progressPct: 0,
          dueDate: todayDate(),
          referenceId: `CNT-${warehouseId.slice(-3)}-01`,
        },
      ];

  const hasInbound = (current.operatorInboundDeliveries ?? []).some(
    (d) => d.tenantId === tenantId && d.warehouseId === warehouseId
  );
  const seededInbound: OperatorInboundDelivery[] = hasInbound
    ? []
    : [
        {
          id: `INB-${warehouseId.slice(-3)}-418`,
          tenantId,
          warehouseId,
          poNumber: 'PO-2026-418',
          supplierName: 'Apex Packaging & Hardware',
          expectedDate: todayDate(),
          status: 'Scheduled',
          assignedToId: operatorId,
          updatedAt: nowTimestamp(),
          lines: [
            {
              id: `INBL-${warehouseId.slice(-3)}-1`,
              sku: primarySku,
              productName: primaryName,
              barcode: primaryBarcode,
              expectedQty: 40,
              receivedQty: 40,
              damagedQty: 0,
              excessQty: 0,
              shortageQty: 0,
              targetRack: 'R-A',
              targetBin: 'A-01-B1',
              putawayConfirmed: false,
            },
            {
              id: `INBL-${warehouseId.slice(-3)}-2`,
              sku: secondarySku,
              productName: secondaryName,
              barcode: secondaryBarcode,
              expectedQty: 25,
              receivedQty: 25,
              damagedQty: 0,
              excessQty: 0,
              shortageQty: 0,
              targetRack: 'R-B',
              targetBin: 'B-02-B1',
              putawayConfirmed: false,
            },
          ],
        },
      ];

  const hasOutbound = (current.operatorOutboundOrders ?? []).some(
    (o) => o.tenantId === tenantId && o.warehouseId === warehouseId
  );
  const seededOutbound: OperatorOutboundOrder[] = hasOutbound
    ? []
    : [
        {
          id: `ORD-${warehouseId.slice(-3)}-7821`,
          tenantId,
          warehouseId,
          orderNumber: 'ORD-7821',
          customerName: 'Metro Retail Distributors',
          priority: 'High',
          dueDate: todayDate(),
          status: 'Assigned',
          assignedToId: operatorId,
          updatedAt: nowTimestamp(),
          lines: [
            {
              id: `ORDL-${warehouseId.slice(-3)}-1`,
              sku: primarySku,
              productName: primaryName,
              barcode: primaryBarcode,
              rackCode: 'R-A',
              binCode: 'A-01-B1',
              requiredQty: 6,
              pickedQty: 0,
              unavailableQty: 0,
              damagedQty: 0,
              packedConfirmed: false,
            },
          ],
        },
      ];

  const hasBins = (current.operatorBins ?? []).some(
    (b) => b.tenantId === tenantId && b.warehouseId === warehouseId
  );
  const seededBins: OperatorBinLocation[] = hasBins
    ? []
    : [
        {
          id: `BIN-${warehouseId.slice(-3)}-A1`,
          tenantId,
          warehouseId,
          rackCode: 'R-A',
          binCode: 'A-01-B1',
          zone: 'Zone A · Fast Moving',
          capacity: 250,
          occupied: Math.min(250, whItems[0]?.onHand ?? 80),
          status: 'Available',
          items: [{ sku: primarySku, productName: primaryName, qty: whItems[0]?.onHand ?? 80 }],
        },
        {
          id: `BIN-${warehouseId.slice(-3)}-B1`,
          tenantId,
          warehouseId,
          rackCode: 'R-B',
          binCode: 'B-02-B1',
          zone: 'Zone B · Standard Storage',
          capacity: 300,
          occupied: Math.min(300, whItems[1]?.onHand ?? 60),
          status: 'Available',
          items: [{ sku: secondarySku, productName: secondaryName, qty: whItems[1]?.onHand ?? 60 }],
        },
        {
          id: `BIN-${warehouseId.slice(-3)}-C1`,
          tenantId,
          warehouseId,
          rackCode: 'R-C',
          binCode: 'C-01-B2',
          zone: 'Zone C · Overflow & Staging',
          capacity: 200,
          occupied: 20,
          status: 'Available',
          items: [],
        },
      ];

  const hasCounts = (current.operatorStockCounts ?? []).some(
    (c) => c.tenantId === tenantId && c.warehouseId === warehouseId
  );
  const seededCounts: OperatorStockCount[] = hasCounts
    ? []
    : [
        {
          id: `CNT-${warehouseId.slice(-3)}-01`,
          tenantId,
          warehouseId,
          countNumber: 'CC-2026-091',
          sku: primarySku,
          productName: primaryName,
          barcode: primaryBarcode,
          binCode: 'A-01-B1',
          systemQty: whItems[0]?.onHand ?? 80,
          discrepancy: 0,
          status: 'Assigned',
          assignedToId: operatorId,
          assignedToName: operatorName,
          dueDate: todayDate(),
        },
      ];

  const hasTransfers = (current.operatorTransfers ?? []).some(
    (tr) => tr.tenantId === tenantId && tr.warehouseId === warehouseId
  );
  const seededTransfers: OperatorStockTransfer[] = hasTransfers
    ? []
    : [
        {
          id: `TRF-${warehouseId.slice(-3)}-01`,
          tenantId,
          warehouseId,
          transferNumber: 'TRF-2026-304',
          sku: secondarySku,
          productName: secondaryName,
          sourceLocation: 'B-02-B1',
          destinationLocation: 'C-01-B2',
          requestedQty: 10,
          discrepancyQty: 0,
          status: 'Pending',
          assignedToId: operatorId,
          assignedToName: operatorName,
          dueDate: todayDate(),
        },
      ];

  const hasShifts = (current.operatorShifts ?? []).some(
    (s) =>
      s.tenantId === tenantId &&
      s.warehouseId === warehouseId &&
      s.employeeId === operatorId
  );
  const seededShifts: OperatorShiftSchedule[] = hasShifts
    ? []
    : [
        {
          id: `SHF-${warehouseId.slice(-3)}-${operatorId.slice(-3)}`,
          tenantId,
          warehouseId,
          employeeId: operatorId,
          employeeName: operatorName,
          shiftName: 'Morning Fulfillment Shift',
          date: todayDate(),
          startTime: '08:00',
          endTime: '17:00',
          zone: 'Zone A & Dock 1',
          supervisorName: 'Warehouse Manager',
        },
      ];

  const hasAttendance = (current.operatorAttendance ?? []).some(
    (a) =>
      a.tenantId === tenantId &&
      a.warehouseId === warehouseId &&
      a.employeeId === operatorId &&
      a.date === todayDate()
  );
  const seededAttendance: OperatorAttendanceRecord[] = hasAttendance
    ? []
    : [
        {
          id: `ATT-${Date.now().toString().slice(-4)}`,
          tenantId,
          warehouseId,
          employeeId: operatorId,
          employeeName: operatorName,
          date: todayDate(),
          shiftName: 'Morning Fulfillment Shift',
          status: 'Scheduled',
        },
      ];

  const hasNotifs = (current.operatorNotifications ?? []).some(
    (n) => n.tenantId === tenantId && n.warehouseId === warehouseId
  );
  const seededNotifs: OperatorNotification[] = hasNotifs
    ? []
    : [
        {
          id: `NTF-${warehouseId.slice(-3)}-1`,
          tenantId,
          warehouseId,
          employeeId: operatorId,
          title: 'Morning Shift Assigned',
          message:
            'Your shift starts at 08:00 in Zone A & Dock 1. Remember to clock in.',
          category: 'Shift',
          createdAt: nowTimestamp(),
          read: false,
        },
      ];

  if (
    seededTasks.length === 0 &&
    seededInbound.length === 0 &&
    seededOutbound.length === 0 &&
    seededBins.length === 0 &&
    seededCounts.length === 0 &&
    seededTransfers.length === 0 &&
    seededShifts.length === 0 &&
    seededAttendance.length === 0 &&
    seededNotifs.length === 0
  ) {
    return current;
  }

  return {
    ...current,
    inventory: current.inventory.map((item, idx) =>
      item.tenantId === tenantId ? enrichInventoryItem(item, idx) : item
    ),
    tasks: [...seededTasks, ...current.tasks],
    operatorInboundDeliveries: [
      ...seededInbound,
      ...(current.operatorInboundDeliveries ?? []),
    ],
    operatorOutboundOrders: [
      ...seededOutbound,
      ...(current.operatorOutboundOrders ?? []),
    ],
    operatorBins: [...seededBins, ...(current.operatorBins ?? [])],
    operatorStockCounts: [
      ...seededCounts,
      ...(current.operatorStockCounts ?? []),
    ],
    operatorTransfers: [
      ...seededTransfers,
      ...(current.operatorTransfers ?? []),
    ],
    operatorShifts: [...seededShifts, ...(current.operatorShifts ?? [])],
    operatorAttendance: [
      ...seededAttendance,
      ...(current.operatorAttendance ?? []),
    ],
    operatorNotifications: [
      ...seededNotifs,
      ...(current.operatorNotifications ?? []),
    ],
  };
}

export function buildScopedOperatorPayload(
  state: SaasDatabaseState,
  session: JwtSessionPayload,
  tenantId: string,
  allowedWhIds: string[]
): OperatorWorkspacePayload {
  const whSet = new Set(allowedWhIds);
  const isOperator = session.role === 'Warehouse Operator';

  const tasks = state.tasks.filter((t) => {
    if (t.tenantId !== tenantId || !whSet.has(t.warehouseId)) return false;
    if (!isOperator) return true;
    return (
      t.assignedToId === session.sub || t.assignedToName === session.name
    );
  });

  return {
    tasks,
    inboundDeliveries: (state.operatorInboundDeliveries ?? []).filter(
      (d) => d.tenantId === tenantId && whSet.has(d.warehouseId)
    ),
    outboundOrders: (state.operatorOutboundOrders ?? []).filter(
      (o) => o.tenantId === tenantId && whSet.has(o.warehouseId)
    ),
    bins: (state.operatorBins ?? []).filter(
      (b) => b.tenantId === tenantId && whSet.has(b.warehouseId)
    ),
    stockCounts: (state.operatorStockCounts ?? []).filter((c) => {
      if (c.tenantId !== tenantId || !whSet.has(c.warehouseId)) return false;
      if (!isOperator) return true;
      return c.assignedToId === session.sub || c.assignedToName === session.name;
    }),
    transfers: (state.operatorTransfers ?? []).filter((tr) => {
      if (tr.tenantId !== tenantId || !whSet.has(tr.warehouseId)) return false;
      if (!isOperator) return true;
      return (
        tr.assignedToId === session.sub || tr.assignedToName === session.name
      );
    }),
    shifts: (state.operatorShifts ?? []).filter(
      (s) =>
        s.tenantId === tenantId &&
        whSet.has(s.warehouseId) &&
        (!isOperator || s.employeeId === session.sub)
    ),
    attendance: (state.operatorAttendance ?? []).filter(
      (a) =>
        a.tenantId === tenantId &&
        whSet.has(a.warehouseId) &&
        (!isOperator || a.employeeId === session.sub)
    ),
    inventory: state.inventory
      .filter((i) => i.tenantId === tenantId && whSet.has(i.warehouseId))
      .map(enrichInventoryItem),
    transactions: (state.inventoryTransactions ?? [])
      .filter((tx) => tx.tenantId === tenantId && whSet.has(tx.warehouseId))
      .slice(0, 60),
    audits: state.audits
      .filter((a) => a.tenantId === tenantId)
      .slice(0, 40),
    notifications: (state.operatorNotifications ?? []).filter(
      (n) =>
        n.tenantId === tenantId &&
        whSet.has(n.warehouseId) &&
        (!isOperator || !n.employeeId || n.employeeId === session.sub)
    ),
  };
}

export function appendStockTransaction(
  current: SaasDatabaseState,
  tx: Omit<InventoryTransactionRecord, 'id' | 'timestamp'>,
  actionLabel: string,
  moduleName: string,
  details: string
): SaasDatabaseState {
  const ts = nowTimestamp();
  const txRecord: InventoryTransactionRecord = {
    ...tx,
    id: `TX-${Date.now().toString().slice(-6)}`,
    timestamp: ts,
  };
  return {
    ...current,
    inventoryTransactions: [
      txRecord,
      ...(current.inventoryTransactions ?? []),
    ].slice(0, 200),
    audits: [
      {
        id: `AUD-OP-${Date.now().toString().slice(-5)}`,
        tenantId: tx.tenantId,
        timestamp: ts,
        actorName: tx.actorName,
        actorRole: tx.actorRole,
        action: actionLabel,
        module: moduleName,
        details,
      },
      ...current.audits,
    ],
  };
}
