import type { SharedWorkspaceData } from '../hooks/useSharedWorkspace';
import type {
  AuditActivityLogEntry,
  AuditEvidenceItem,
  AuditObservation,
  AuditReportRecord,
  AuditSession,
  CorrectiveActionRecord,
  DiscrepancyRecord,
  InventoryAuditItem,
  OrderAuditRecord,
  PurchaseAuditRecord,
  StockMovementAuditRecord,
} from '../types/auditor';
import type {
  InvCategory,
  InvInwardRecord,
  InvLocationNode,
  InvMovementEntry,
  InvNotification,
  InvOutwardRecord,
  InvProduct,
  InvStockBalance,
  InvTransferRecord,
} from '../types/inventoryModule';
import type {
  WmActivityEntry,
  WmInwardShipment,
  WmOutwardOrder,
  WmStorageBin,
  WmTaskItem,
} from '../types/warehouseManager';

export function mapWorkspaceToInventory(data: SharedWorkspaceData) {
  const whNameMap = new Map(data.warehouses.map((w) => [w.id, w.name]));

  const categories: InvCategory[] = data.categories.map((c) => ({
    id: c.id,
    name: c.name,
    code: c.code,
    description: c.description,
    status: 'Active',
  }));

  const products: InvProduct[] = data.products.map((p) => ({
    id: p.id,
    sku: p.sku,
    barcode: p.barcode,
    qrValue: `WF:${p.sku}`,
    name: p.name,
    category: p.category,
    description: p.description,
    uom:
      p.uom === 'BOX'
        ? 'Boxes'
        : p.uom === 'PALLET'
          ? 'Pallets'
          : p.uom === 'KG'
            ? 'Kg'
            : 'Units',
    purchasePrice: Math.round(p.unitPrice * 0.8),
    sellingPrice: p.unitPrice,
    minStock: Math.max(1, Math.round(p.reorderLevel * 0.5)),
    maxStock: Math.max(50, p.reorderLevel * 10),
    reorderLevel: p.reorderLevel,
    batchTracked: p.batchTracked,
    serialTracked: false,
    expiryTracked: p.expiryTracked,
    status: p.status === 'Discontinued' ? 'Archived' : 'Active',
  }));

  const balances: InvStockBalance[] = data.inventory.map((i) => ({
    id: i.id,
    productId: i.sku,
    productName: i.name,
    sku: i.sku,
    category: i.category,
    warehouseId: i.warehouseId,
    warehouseName: whNameMap.get(i.warehouseId) ?? i.warehouseId,
    locationCode: i.rackCode ? `${i.rackCode} / ${i.binCode ?? i.location}` : i.location,
    onHand: i.onHand,
    reserved: i.reserved,
    inTransit: 0,
    damaged: 0,
    expired: 0,
  }));

  const inwardRecords: InvInwardRecord[] = data.inboundDeliveries.flatMap((d) =>
    d.lines.map((l) => ({
      id: l.id,
      grnNumber: d.poNumber,
      poNumber: d.poNumber,
      supplierName: d.supplierName,
      warehouseId: d.warehouseId,
      warehouseName: whNameMap.get(d.warehouseId) ?? d.warehouseId,
      sku: l.sku,
      productName: l.productName,
      qtyReceived: l.receivedQty,
      damagedQty: l.damagedQty,
      batchNumber: 'BATCH-26',
      locationCode: `${l.targetRack} / ${l.targetBin}`,
      date: d.expectedDate,
      qcStatus: l.damagedQty > 0 ? 'Partial Damage' : 'Passed',
    }))
  );

  const outwardRecords: InvOutwardRecord[] = data.outboundOrders.flatMap((o) =>
    o.lines.map((l) => ({
      id: l.id,
      docNumber: o.orderNumber,
      orderRef: o.orderNumber,
      warehouseId: o.warehouseId,
      warehouseName: whNameMap.get(o.warehouseId) ?? o.warehouseId,
      sku: l.sku,
      productName: l.productName,
      qty: l.requiredQty,
      reason: 'Customer Fulfillment',
      employee: o.customerName,
      date: o.dueDate,
      status: o.status === 'Ready for Dispatch' ? 'Dispatched' : 'Picked',
    }))
  );

  const transfers: InvTransferRecord[] = data.transfers.map((tr) => ({
    id: tr.id,
    sourceWarehouseId: tr.warehouseId,
    sourceWarehouseName: tr.sourceLocation,
    destWarehouseId: tr.warehouseId,
    destWarehouseName: tr.destinationLocation,
    sku: tr.sku,
    productName: tr.productName,
    qty: tr.requestedQty,
    status:
      tr.status === 'Completed'
        ? 'Completed'
        : tr.status === 'In Transit'
          ? 'In Transit'
          : 'Pending Approval',
    date: tr.dueDate,
    requestedBy: tr.assignedToName,
  }));

  const locations: InvLocationNode[] = data.bins.map((b) => ({
    id: b.id,
    warehouseId: b.warehouseId,
    warehouseName: whNameMap.get(b.warehouseId) ?? b.warehouseId,
    zone: b.zone,
    rack: b.rackCode,
    shelf: b.rackCode,
    bin: b.binCode,
    capacity: b.capacity,
    occupied: b.occupied,
    skus: b.items.map((it) => it.sku),
  }));

  const movements: InvMovementEntry[] = data.transactions.map((tx) => ({
    id: tx.id,
    productName: tx.productName,
    sku: tx.sku,
    movementType:
      tx.type === 'Putaway Receipt'
        ? 'Inward'
        : tx.type === 'Order Dispatch'
          ? 'Outward'
          : tx.type === 'Bin Transfer'
            ? 'Transfer'
            : 'Adjustment',
    prevQty: tx.beforeOnHand,
    deltaQty: tx.delta,
    resultQty: tx.afterOnHand,
    warehouseName: whNameMap.get(tx.warehouseId) ?? tx.warehouseId,
    location: tx.referenceId,
    employee: tx.actorName,
    docRef: tx.referenceId,
    approval: tx.actorRole,
    timestamp: tx.timestamp,
  }));

  const notifications: InvNotification[] = data.notifications.map((n) => ({
    id: n.id,
    title: n.title,
    message: n.message,
    severity: n.category === 'Exception' ? 'Critical' : 'Warning',
    timestamp: n.createdAt,
    read: n.read,
  }));

  return {
    categories,
    products,
    balances,
    inwardRecords,
    outwardRecords,
    transfers,
    locations,
    movements,
    notifications,
  };
}

export function mapWorkspaceToManager(data: SharedWorkspaceData) {
  const inward: WmInwardShipment[] = data.inboundDeliveries.flatMap((d) =>
    d.lines.map((l) => ({
      id: d.id,
      poNumber: d.poNumber,
      supplier: d.supplierName,
      warehouseId: d.warehouseId,
      sku: l.sku,
      productName: l.productName,
      expectedQty: l.expectedQty,
      receivedQty: l.receivedQty,
      damagedQty: l.damagedQty,
      missingQty: l.shortageQty,
      batchNumber: 'BATCH-26',
      mfgDate: d.expectedDate,
      expiryDate: '2029-12-31',
      assignedBin: l.targetBin,
      status:
        d.status === 'Putaway Completed'
          ? 'Completed'
          : d.status === 'Verified'
            ? 'GRN Created'
            : d.status === 'Receiving'
              ? 'Inspecting'
              : 'Expected',
      eta: d.expectedDate,
    }))
  );

  const outward: WmOutwardOrder[] = data.outboundOrders.map((o) => {
    const orderedQty = o.lines.reduce((s, l) => s + l.requiredQty, 0);
    const pickedQty = o.lines.reduce((s, l) => s + l.pickedQty, 0);
    return {
      id: o.id,
      orderNumber: o.orderNumber,
      customer: o.customerName,
      warehouseId: o.warehouseId,
      sku: o.lines[0]?.sku ?? '',
      productName: o.lines[0]?.productName ?? '',
      orderedQty,
      reservedQty: orderedQty,
      pickedQty,
      packedQty: o.status === 'Ready for Dispatch' ? pickedQty : 0,
      status:
        o.status === 'Ready for Dispatch'
          ? 'Ready for Dispatch'
          : o.status === 'Packing'
            ? 'Packing'
            : 'Picking',
      carrier: 'WareFlow Express',
      dueDate: o.dueDate,
    };
  });

  const bins: WmStorageBin[] = data.bins.map((b) => ({
    id: b.id,
    warehouseId: b.warehouseId,
    zone: b.zone,
    rack: b.rackCode,
    shelf: b.rackCode,
    bin: b.binCode,
    capacity: b.capacity,
    occupied: b.occupied,
    sku: b.items[0]?.sku,
    productName: b.items[0]?.productName,
    status: b.status === 'Near Full' ? 'Occupied' : b.status,
  }));

  const tasks: WmTaskItem[] = data.tasks.map((t) => ({
    id: t.id,
    title: t.title,
    category:
      t.type === 'Cycle Count'
        ? 'Stock Counting'
        : t.type === 'Receiving'
          ? 'Receiving'
          : t.type === 'Picking'
            ? 'Picking'
            : t.type === 'Dispatch'
              ? 'Dispatch'
              : 'Packing',
    priority: t.priority,
    status: t.status,
    assigneeId: t.assignedToId,
    assigneeName: t.assignedToName,
    locationCode: t.warehouseId,
    dueDateTime: t.dueDate,
    description: t.description ?? t.title,
    comments: [],
  }));

  const activities: WmActivityEntry[] = data.audits.map((a) => ({
    id: a.id,
    userName: a.actorName,
    action: a.action,
    module: a.module,
    description: a.details,
    timestamp: a.timestamp,
    referenceId: a.id,
  }));

  return { inward, outward, bins, tasks, activities };
}

export function mapWorkspaceToAuditor(data: SharedWorkspaceData) {
  const whNameMap = new Map(data.warehouses.map((w) => [w.id, w.name]));

  const sessions: AuditSession[] = data.auditSessions.map((s) => ({
    id: s.id,
    title: s.title,
    auditType: 'Cycle Count Audit',
    warehouseId: s.warehouseId,
    warehouseName: s.warehouseName,
    priority: 'High',
    status: s.status,
    startDate: s.scheduledDate,
    endDate: s.scheduledDate,
    progress: s.totalItems > 0 ? Math.round((s.itemsChecked / s.totalItems) * 100) : 0,
    scopeSummary: `${s.auditType} covering ${s.totalItems} SKUs`,
    instructions: 'Verify physical quantities against system balances and log discrepancies.',
    checklist: [
      { id: 'chk-1', label: 'Verify high-value SKUs', done: true },
      { id: 'chk-2', label: 'Submit discrepancy report', done: s.status === 'Completed' },
    ],
    evidenceRefs: [],
    notes: [],
    history: [
      { timestamp: s.scheduledDate, actor: s.auditorName, event: `Session ${s.status}` },
    ],
  }));

  const inventoryAudits: InventoryAuditItem[] = data.inventory.map((i) => ({
    id: i.id,
    productName: i.name,
    sku: i.sku,
    category: i.category,
    warehouseId: i.warehouseId,
    warehouseName: whNameMap.get(i.warehouseId) ?? i.warehouseId,
    location: i.rackCode ? `${i.rackCode} / ${i.binCode ?? i.location}` : i.location,
    systemQty: i.onHand,
    physicalQty: i.onHand,
    status:
      i.onHand - i.reserved <= i.reorderLevel
        ? 'Pending Verification'
        : 'Matched',
    verifiedAt: data.transactions[0]?.timestamp ?? 'Today',
  }));

  const movements: StockMovementAuditRecord[] = data.transactions.map((tx) => ({
    id: tx.id,
    sku: tx.sku,
    productName: tx.productName,
    movementType:
      tx.type === 'Putaway Receipt'
        ? 'Stock In'
        : tx.type === 'Order Dispatch'
          ? 'Stock Out'
          : tx.type === 'Bin Transfer'
            ? 'Transfer'
            : 'Manual Adjustment',
    warehouseId: tx.warehouseId,
    warehouseName: whNameMap.get(tx.warehouseId) ?? tx.warehouseId,
    quantity: Math.abs(tx.delta),
    prevBalance: tx.beforeOnHand,
    newBalance: tx.afterOnHand,
    performedBy: tx.actorName,
    approvedBy: tx.actorRole,
    referenceDoc: tx.referenceId,
    date: tx.timestamp,
    status: 'Verified',
  }));

  const purchases: PurchaseAuditRecord[] = data.inboundDeliveries.flatMap((d) =>
    d.lines.map((l) => ({
      id: `${d.id}-${l.id}`,
      poNumber: d.poNumber,
      supplierName: d.supplierName,
      warehouseName: whNameMap.get(d.warehouseId) ?? d.warehouseId,
      orderedQty: l.expectedQty,
      receivedQty: l.receivedQty,
      damagedQty: l.damagedQty,
      grnNumber: d.poNumber,
      invoiceRef: d.id,
      date: d.expectedDate,
      status: l.damagedQty > 0 || l.shortageQty > 0 ? 'Quantity Mismatch' : 'Matched',
    }))
  );

  const orders: OrderAuditRecord[] = data.outboundOrders.map((o) => {
    const orderedQty = o.lines.reduce((s, l) => s + l.requiredQty, 0);
    const dispatchedQty = o.lines.reduce((s, l) => s + l.pickedQty, 0);
    return {
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      warehouseName: whNameMap.get(o.warehouseId) ?? o.warehouseId,
      orderedQty,
      reservedQty: orderedQty,
      dispatchedQty,
      returnedQty: 0,
      shipmentRef: o.id,
      orderStatus: o.status,
      auditStatus: o.status === 'Exception Reported' ? 'Mismatch' : 'Verified',
    };
  });

  const discrepancies: DiscrepancyRecord[] = data.auditDiscrepancies.map((d) => ({
    id: d.id,
    title: `${d.sku} (${d.productName}) — Variance ${d.variance >= 0 ? `+${d.variance}` : d.variance}`,
    category: d.variance < 0 ? 'Stock shortage' : 'Excess stock',
    severity: d.severity,
    status:
      d.status === 'Approved & Adjusted'
        ? 'Resolved'
        : d.status === 'Rejected'
          ? 'Closed'
          : 'Open',
    warehouseName: whNameMap.get(d.warehouseId) ?? d.warehouseId,
    sessionId: d.sessionId,
    relatedRef: d.sku,
    department: 'Inventory Control',
    description: `${d.reason} (System: ${d.systemQty}, Physical: ${d.physicalQty})`,
    createdAt: d.reportedAt,
  }));

  const observations: AuditObservation[] = data.auditFindings.map((f) => ({
    id: f.id,
    title: f.title,
    category: f.category || 'Inventory Control',
    severity: f.severity,
    status: f.status,
    warehouseId: f.warehouseId,
    warehouseName: f.warehouseName ?? whNameMap.get(f.warehouseId) ?? f.warehouseId,
    sessionId: f.sessionId ?? data.auditSessions[0]?.id ?? 'ASES-01',
    linkedType: f.linkedType ?? 'General',
    relatedRef: f.linkedRef ?? f.id,
    description: f.description,
    recommendation:
      f.recommendation ??
      'Submit adjustment or corrective proof through authorized Warehouse Manager.',
    assignedToId: f.assignedToId,
    assignedToName: f.assignedToName,
    reportedBy: f.reportedBy,
    createdAt: f.createdAt,
    updatedAt: f.updatedAt,
    history: f.history ?? [
      {
        timestamp: f.createdAt,
        actor: f.reportedBy,
        event: 'Finding Recorded',
      },
    ],
  }));

  const evidence: AuditEvidenceItem[] = (data.auditEvidence ?? []).map((e) => ({
    id: e.id,
    warehouseId: e.warehouseId,
    fileName: e.fileName,
    storedFileName: e.storedFileName,
    mimeType: e.mimeType,
    fileType: e.fileType,
    fileSizeKb: e.fileSizeKb,
    category: e.category,
    linkedAuditId: e.linkedAuditId,
    linkedFindingId: e.linkedFindingId,
    linkedActionId: e.linkedActionId,
    transactionRef: e.transactionRef,
    description: e.description,
    uploadedBy: e.uploadedBy,
    uploadedByRole: e.uploadedByRole,
    uploadedAt: e.uploadedAt,
  }));

  const today = new Date().toISOString().slice(0, 10);
  const correctiveActions: CorrectiveActionRecord[] = (
    data.auditCorrectiveActions ?? []
  ).map((c) => {
    const isOverdue =
      c.status !== 'Completed' && Boolean(c.dueDate) && c.dueDate < today;
    return {
      id: c.id,
      findingId: c.findingId,
      findingTitle: c.findingTitle,
      title: c.title,
      description: c.description,
      warehouseId: c.warehouseId,
      warehouseName:
        c.warehouseName ?? whNameMap.get(c.warehouseId) ?? c.warehouseId,
      department: c.department,
      assignedToId: c.assignedToId,
      assignedOwner: c.assignedOwner,
      priority: c.priority,
      dueDate: c.dueDate,
      status: isOverdue ? 'Overdue' : c.status,
      reviewStatus: c.reviewStatus,
      submittedExplanation: c.submittedExplanation,
      evidenceRef: c.completionProofName ?? c.completionProofEvidenceId ?? '',
      completionProofName: c.completionProofName,
      completionProofEvidenceId: c.completionProofEvidenceId,
      submittedAt: c.submittedAt,
      submittedBy: c.submittedBy,
      reviewedBy: c.reviewedBy,
      reviewedAt: c.reviewedAt,
      auditorComments: c.auditorComments ?? [],
      createdBy: c.createdBy,
      createdAt: c.createdAt,
      history: c.history ?? [],
    };
  });

  const reports: AuditReportRecord[] = data.auditReports.map((r) => ({
    id: r.id,
    title: r.title,
    category: 'Inventory',
    warehouseName: whNameMap.get(r.warehouseId) ?? r.warehouseId,
    auditType: 'Compliance Summary',
    generatedDate: r.generatedAt,
    auditorName: r.generatedBy,
    scope: r.period,
    findingsCount: r.totalDiscrepancies,
    discrepanciesCount: r.totalDiscrepancies,
    recommendation: r.summary,
  }));

  const activityLogs: AuditActivityLogEntry[] = data.audits.map((a) => ({
    id: a.id,
    user: a.actorName,
    action: a.action,
    relatedAudit: a.module,
    relatedTransaction: a.id,
    description: a.details,
    timestamp: a.timestamp,
  }));

  return {
    sessions,
    inventoryAudits,
    movements,
    purchases,
    orders,
    discrepancies,
    observations,
    evidence,
    correctiveActions,
    reports,
    activityLogs,
  };
}

export const DEFAULT_AUDITOR_EVIDENCE: AuditEvidenceItem[] = [];
