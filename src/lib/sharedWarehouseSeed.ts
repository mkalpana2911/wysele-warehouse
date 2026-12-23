import type { SaasDatabaseState } from './saasRepository';
import type {
  InventoryTransactionRecord,
  OperatorBinLocation,
  OperatorInboundDelivery,
  OperatorNotification,
  OperatorOutboundOrder,
  OperatorStockCount,
  OperatorStockTransfer,
} from '../types/operator';
import type {
  TenantAuditEvidenceRecord,
  TenantAuditFindingRecord,
  TenantAuditRecord,
  TenantAuditSessionRecord,
  TenantCategoryRecord,
  TenantCorrectiveActionRecord,
  TenantDiscrepancyRecord,
  TenantInventoryItem,
  TenantProductRecord,
  TenantTask,
} from '../types/saas';

const DEMO_CATEGORIES: Array<{
  name: string;
  code: string;
  description: string;
  subcategories: string[];
}> = [
  {
    name: 'Electronics & Scanning',
    code: 'CAT-ELEC',
    description: 'Industrial barcode scanners, RFID readers, and handheld terminals',
    subcategories: ['Barcode Scanners', 'RFID Readers', 'Rugged Tablets'],
  },
  {
    name: 'Packaging & Consumables',
    code: 'CAT-PKG',
    description: 'Corrugated cartons, thermal shipping labels, and stretch film',
    subcategories: ['Thermal Labels', 'Corrugated Boxes', 'Pallet Wrap'],
  },
  {
    name: 'Industrial Hardware',
    code: 'CAT-HW',
    description: 'Steel fasteners, rack anchors, hinges, and heavy-duty brackets',
    subcategories: ['Fasteners', 'Rack Anchors', 'Conveyor Rollers'],
  },
  {
    name: 'Safety & PPE',
    code: 'CAT-PPE',
    description: 'High-visibility vests, steel-toe boots, gloves, and helmets',
    subcategories: ['Protective Gloves', 'Hi-Vis Apparel', 'Safety Helmets'],
  },
  {
    name: 'Power & Automation',
    code: 'CAT-PWR',
    description: 'Lithium forklift batteries, smart chargers, and dock sensors',
    subcategories: ['Smart Chargers', 'Dock Sensors', 'Backup Batteries'],
  },
];

const DEMO_PRODUCTS: Array<{
  sku: string;
  name: string;
  category: string;
  sub: string;
  uom: 'PCS' | 'BOX' | 'KG' | 'PALLET' | 'SET';
  price: number;
  reorder: number;
  onHand: number;
  reserved: number;
  rack: string;
  bin: string;
  batch: string;
  expiry: string;
}> = [
  { sku: 'WF-EL-101', name: 'Zebra 2D Wireless Barcode Scanner', category: 'Electronics & Scanning', sub: 'Barcode Scanners', uom: 'PCS', price: 8400, reorder: 15, onHand: 64, reserved: 8, rack: 'R-A1', bin: 'A-01-B1', batch: 'B26-EL01', expiry: '2029-12-31' },
  { sku: 'WF-EL-102', name: 'UHF Fixed RFID Portal Antenna', category: 'Electronics & Scanning', sub: 'RFID Readers', uom: 'PCS', price: 14200, reorder: 10, onHand: 28, reserved: 4, rack: 'R-A1', bin: 'A-01-B2', batch: 'B26-EL02', expiry: '2029-12-31' },
  { sku: 'WF-EL-103', name: 'Rugged Android Picking Terminal', category: 'Electronics & Scanning', sub: 'Rugged Tablets', uom: 'PCS', price: 24500, reorder: 8, onHand: 6, reserved: 2, rack: 'R-A1', bin: 'A-01-B1', batch: 'B26-EL03', expiry: '2029-06-30' },
  { sku: 'WF-EL-104', name: 'Bluetooth Ring Finger Scanner', category: 'Electronics & Scanning', sub: 'Barcode Scanners', uom: 'PCS', price: 6900, reorder: 12, onHand: 42, reserved: 5, rack: 'R-A1', bin: 'A-01-B2', batch: 'B26-EL04', expiry: '2029-12-31' },
  { sku: 'WF-PK-201', name: '4x6 Direct Thermal Label Rolls (1000/Roll)', category: 'Packaging & Consumables', sub: 'Thermal Labels', uom: 'BOX', price: 950, reorder: 40, onHand: 185, reserved: 20, rack: 'R-B1', bin: 'B-01-B1', batch: 'B26-PK01', expiry: '2028-08-15' },
  { sku: 'WF-PK-202', name: '5-Ply Heavy Duty Export Cartons', category: 'Packaging & Consumables', sub: 'Corrugated Boxes', uom: 'BOX', price: 1450, reorder: 50, onHand: 240, reserved: 30, rack: 'R-B1', bin: 'B-01-B2', batch: 'B26-PK02', expiry: '2030-01-01' },
  { sku: 'WF-PK-203', name: 'Stretch Pallet Wrap Film 500mm', category: 'Packaging & Consumables', sub: 'Pallet Wrap', uom: 'BOX', price: 1800, reorder: 25, onHand: 18, reserved: 6, rack: 'R-B1', bin: 'B-01-B1', batch: 'B26-PK03', expiry: '2028-05-20' },
  { sku: 'WF-PK-204', name: 'Tamper-Evident Security Tape 48mm', category: 'Packaging & Consumables', sub: 'Corrugated Boxes', uom: 'BOX', price: 1120, reorder: 30, onHand: 95, reserved: 10, rack: 'R-B1', bin: 'B-01-B2', batch: 'B26-PK04', expiry: '2027-11-30' },
  { sku: 'WF-HW-301', name: 'Galvanized Rack Anchor Bolts M12', category: 'Industrial Hardware', sub: 'Rack Anchors', uom: 'BOX', price: 1650, reorder: 20, onHand: 110, reserved: 12, rack: 'R-C1', bin: 'C-01-B1', batch: 'B26-HW01', expiry: '2031-12-31' },
  { sku: 'WF-HW-302', name: 'Gravity Conveyor Steel Roller 600mm', category: 'Industrial Hardware', sub: 'Conveyor Rollers', uom: 'PCS', price: 2200, reorder: 15, onHand: 48, reserved: 4, rack: 'R-C1', bin: 'C-01-B2', batch: 'B26-HW02', expiry: '2031-12-31' },
  { sku: 'WF-HW-303', name: 'Stainless Steel Pallet Stopper Kit', category: 'Industrial Hardware', sub: 'Fasteners', uom: 'SET', price: 1350, reorder: 15, onHand: 11, reserved: 3, rack: 'R-C1', bin: 'C-01-B1', batch: 'B26-HW03', expiry: '2031-12-31' },
  { sku: 'WF-HW-304', name: 'Heavy Duty Dock Bumper Guard', category: 'Industrial Hardware', sub: 'Rack Anchors', uom: 'PCS', price: 3400, reorder: 10, onHand: 36, reserved: 2, rack: 'R-C1', bin: 'C-01-B2', batch: 'B26-HW04', expiry: '2031-12-31' },
  { sku: 'WF-PP-401', name: 'Cut-Resistant Nitrile Grip Gloves', category: 'Safety & PPE', sub: 'Protective Gloves', uom: 'BOX', price: 1250, reorder: 30, onHand: 140, reserved: 15, rack: 'R-D1', bin: 'D-01-B1', batch: 'B26-PP01', expiry: '2028-03-31' },
  { sku: 'WF-PP-402', name: 'ANSI Class-2 Hi-Vis Safety Vest', category: 'Safety & PPE', sub: 'Hi-Vis Apparel', uom: 'PCS', price: 480, reorder: 35, onHand: 125, reserved: 10, rack: 'R-D1', bin: 'D-01-B1', batch: 'B26-PP02', expiry: '2030-01-01' },
  { sku: 'WF-PP-403', name: 'Ventilated ABS Safety Helmet', category: 'Safety & PPE', sub: 'Safety Helmets', uom: 'PCS', price: 620, reorder: 25, onHand: 88, reserved: 8, rack: 'R-D1', bin: 'D-01-B1', batch: 'B26-PP03', expiry: '2029-09-01' },
  { sku: 'WF-PP-404', name: 'Anti-Slip Steel Toe Warehouse Boots', category: 'Safety & PPE', sub: 'Hi-Vis Apparel', uom: 'SET', price: 2150, reorder: 20, onHand: 14, reserved: 4, rack: 'R-D1', bin: 'D-01-B1', batch: 'B26-PP04', expiry: '2029-12-31' },
  { sku: 'WF-PW-501', name: '48V Smart Forklift Charger Unit', category: 'Power & Automation', sub: 'Smart Chargers', uom: 'PCS', price: 32000, reorder: 4, onHand: 12, reserved: 1, rack: 'R-E1', bin: 'E-01-B1', batch: 'B26-PW01', expiry: '2030-06-30' },
  { sku: 'WF-PW-502', name: 'Ultrasonic Dock Bay Presence Sensor', category: 'Power & Automation', sub: 'Dock Sensors', uom: 'PCS', price: 4900, reorder: 12, onHand: 52, reserved: 6, rack: 'R-E1', bin: 'E-01-B1', batch: 'B26-PW02', expiry: '2029-10-15' },
  { sku: 'WF-PW-503', name: '24V Lithium Pallet Jack Battery', category: 'Power & Automation', sub: 'Backup Batteries', uom: 'PCS', price: 28500, reorder: 5, onHand: 9, reserved: 2, rack: 'R-E1', bin: 'E-01-B1', batch: 'B26-PW03', expiry: '2028-12-31' },
  { sku: 'WF-PW-504', name: 'Automated Label Applicator Module', category: 'Power & Automation', sub: 'Dock Sensors', uom: 'SET', price: 19800, reorder: 6, onHand: 16, reserved: 2, rack: 'R-E1', bin: 'E-01-B1', batch: 'B26-PW04', expiry: '2029-12-31' },
];

export function ensureTenantWarehouseSeed(
  current: SaasDatabaseState,
  tenantId: string,
  warehouseId: string,
  actorName = 'System Seeder'
): SaasDatabaseState {
  const alreadySeeded = (current.products ?? []).some(
    (p) => p.tenantId === tenantId && p.warehouseId === warehouseId
  );
  if (alreadySeeded) return current;

  const wh = current.warehouses.find((w) => w.id === warehouseId);
  const whName = wh?.name ?? 'Primary Hub';
  const suffix = warehouseId.slice(-3);
  const today = new Date().toISOString().slice(0, 10);
  const nowTs = new Date().toISOString().slice(0, 16).replace('T', ' ');

  const whOperators = current.employees.filter(
    (e) =>
      e.tenantId === tenantId &&
      e.roleName === 'Warehouse Operator' &&
      (e.allWarehouses || e.assignedWarehouseIds.includes(warehouseId))
  );
  const primaryOp = whOperators[0];
  const opId = primaryOp?.id ?? `EMP-OP-${suffix}`;
  const opName = primaryOp?.fullName ?? 'Floor Operator';

  const whAuditors = current.employees.filter(
    (e) =>
      e.tenantId === tenantId &&
      e.roleName === 'Auditor' &&
      (e.allWarehouses || e.assignedWarehouseIds.includes(warehouseId))
  );
  const auditorName = whAuditors[0]?.fullName ?? 'Warehouse Auditor';

  const categories: TenantCategoryRecord[] = DEMO_CATEGORIES.map((c, idx) => ({
    id: `${c.code}-${suffix}`,
    tenantId,
    warehouseId,
    name: c.name,
    code: `${c.code}-${idx + 1}`,
    description: c.description,
    subcategories: c.subcategories,
    isDemo: true,
  }));

  const products: TenantProductRecord[] = DEMO_PRODUCTS.map((p, idx) => ({
    id: `PRD-${suffix}-${String(idx + 1).padStart(2, '0')}`,
    tenantId,
    warehouseId,
    sku: `${p.sku}-${suffix}`,
    barcode: `890${suffix}${String(idx + 101).padStart(6, '0')}`,
    name: p.name,
    category: p.category,
    subcategory: p.sub,
    description: `${p.name} (${p.sub}) — Demo warehouse catalog item stored in ${p.bin}.`,
    uom: p.uom,
    reorderLevel: p.reorder,
    unitPrice: p.price,
    batchTracked: true,
    expiryTracked: true,
    batchNumber: p.batch,
    expiryDate: p.expiry,
    rackCode: p.rack,
    binCode: p.bin,
    status: 'Active',
    isDemo: true,
    createdAt: today,
  }));

  const inventory: TenantInventoryItem[] = products.map((prod, idx) => {
    const spec = DEMO_PRODUCTS[idx];
    return {
      id: `TINV-${suffix}-${String(idx + 1).padStart(2, '0')}`,
      tenantId,
      warehouseId,
      sku: prod.sku,
      barcode: prod.barcode,
      name: prod.name,
      category: prod.category,
      description: prod.description,
      location: prod.binCode,
      rackCode: prod.rackCode,
      binCode: prod.binCode,
      batchNumber: prod.batchNumber,
      expiryDate: prod.expiryDate,
      onHand: spec.onHand,
      reserved: spec.reserved,
      reorderLevel: prod.reorderLevel,
      unitPrice: prod.unitPrice,
    };
  });

  // Coherent Bin & Rack Locations aggregated directly from the 20 products
  const binMap = new Map<string, OperatorBinLocation>();
  for (const item of inventory) {
    const key = item.binCode ?? item.location;
    const existing = binMap.get(key);
    if (!existing) {
      binMap.set(key, {
        id: `BIN-${suffix}-${key}`,
        tenantId,
        warehouseId,
        rackCode: item.rackCode ?? 'R-A1',
        binCode: key,
        zone: `Zone ${key[0] ?? 'A'}`,
        capacity: 500,
        occupied: item.onHand,
        status: item.onHand >= 450 ? 'Near Full' : 'Available',
        items: [{ sku: item.sku, productName: item.name, qty: item.onHand }],
      });
    } else {
      existing.occupied += item.onHand;
      existing.status = existing.occupied >= 450 ? 'Near Full' : 'Available';
      existing.items.push({ sku: item.sku, productName: item.name, qty: item.onHand });
    }
  }

  const suppliers =
    (current.suppliers ?? []).some((s) => s.tenantId === tenantId)
      ? []
      : [
          {
            id: `SUP-${suffix}-1`,
            tenantId,
            companyName: 'Zebra AutoID India Pvt Ltd',
            contactPerson: 'Rakesh Nair',
            phone: '9845011223',
            email: 'orders@zebra-demo.in',
            address: 'Electronic City Phase 1, Bengaluru',
            gstNumber: '29AAACZ1234F1Z5',
            category: 'Electronics & Scanning',
            suppliedProducts: [products[0].sku, products[1].sku],
            leadTimeDays: 3,
            onTimeRate: 97,
            qualityRating: 4.8,
            outstandingPayable: 0,
            status: 'Active' as const,
            notes: ['Demo supplier'],
          },
          {
            id: `SUP-${suffix}-2`,
            tenantId,
            companyName: 'Apex Corrugated & Packaging',
            contactPerson: 'Sneha Rao',
            phone: '9845022334',
            email: 'supply@apexpkg-demo.in',
            address: 'IDA Jeedimetla, Hyderabad',
            gstNumber: '36AAACA4321K1Z2',
            category: 'Packaging & Consumables',
            suppliedProducts: [products[4].sku, products[5].sku],
            leadTimeDays: 2,
            onTimeRate: 95,
            qualityRating: 4.7,
            outstandingPayable: 0,
            status: 'Active' as const,
            notes: ['Demo supplier'],
          },
          {
            id: `SUP-${suffix}-3`,
            tenantId,
            companyName: 'Bharat Industrial Fasteners',
            contactPerson: 'Kunal Joshi',
            phone: '9845033445',
            email: 'sales@bharathw-demo.in',
            address: 'Ambattur Industrial Estate, Chennai',
            gstNumber: '33AAACB5678M1Z9',
            category: 'Industrial Hardware',
            suppliedProducts: [products[8].sku, products[9].sku],
            leadTimeDays: 4,
            onTimeRate: 93,
            qualityRating: 4.6,
            outstandingPayable: 0,
            status: 'Active' as const,
            notes: ['Demo supplier'],
          },
          {
            id: `SUP-${suffix}-4`,
            tenantId,
            companyName: 'ShieldPro Safety Systems',
            contactPerson: 'Anita Menon',
            phone: '9845044556',
            email: 'care@shieldpro-demo.in',
            address: 'Peenya Industrial Area, Bengaluru',
            gstNumber: '29AAACS9012P1Z1',
            category: 'Safety & PPE',
            suppliedProducts: [products[12].sku, products[13].sku],
            leadTimeDays: 3,
            onTimeRate: 98,
            qualityRating: 4.9,
            outstandingPayable: 0,
            status: 'Active' as const,
            notes: ['Demo supplier'],
          },
        ];

  const inboundDeliveries: OperatorInboundDelivery[] = [
    {
      id: `INB-${suffix}-418`,
      tenantId,
      warehouseId,
      poNumber: `PO-2026-${suffix}1`,
      supplierName: 'Zebra AutoID India Pvt Ltd',
      expectedDate: today,
      status: 'Scheduled',
      assignedToId: opId,
      updatedAt: nowTs,
      lines: [
        {
          id: `INBL-${suffix}-1`,
          sku: products[2].sku,
          productName: products[2].name,
          barcode: products[2].barcode,
          expectedQty: 20,
          receivedQty: 20,
          damagedQty: 0,
          excessQty: 0,
          shortageQty: 0,
          targetRack: products[2].rackCode,
          targetBin: products[2].binCode,
          putawayConfirmed: false,
        },
        {
          id: `INBL-${suffix}-2`,
          sku: products[6].sku,
          productName: products[6].name,
          barcode: products[6].barcode,
          expectedQty: 30,
          receivedQty: 30,
          damagedQty: 0,
          excessQty: 0,
          shortageQty: 0,
          targetRack: products[6].rackCode,
          targetBin: products[6].binCode,
          putawayConfirmed: false,
        },
      ],
    },
    {
      id: `INB-${suffix}-419`,
      tenantId,
      warehouseId,
      poNumber: `PO-2026-${suffix}2`,
      supplierName: 'Apex Corrugated & Packaging',
      expectedDate: today,
      status: 'Putaway Completed',
      assignedToId: opId,
      updatedAt: nowTs,
      lines: [
        {
          id: `INBL-${suffix}-3`,
          sku: products[4].sku,
          productName: products[4].name,
          barcode: products[4].barcode,
          expectedQty: 50,
          receivedQty: 50,
          damagedQty: 0,
          excessQty: 0,
          shortageQty: 0,
          targetRack: products[4].rackCode,
          targetBin: products[4].binCode,
          putawayConfirmed: true,
        },
      ],
    },
  ];

  const outboundOrders: OperatorOutboundOrder[] = [
    {
      id: `ORD-${suffix}-7821`,
      tenantId,
      warehouseId,
      orderNumber: `SO-2026-${suffix}1`,
      customerName: 'Metro Retail Distributors',
      priority: 'High',
      dueDate: today,
      status: 'Assigned',
      assignedToId: opId,
      updatedAt: nowTs,
      lines: [
        {
          id: `ORDL-${suffix}-1`,
          sku: products[0].sku,
          productName: products[0].name,
          barcode: products[0].barcode,
          rackCode: products[0].rackCode,
          binCode: products[0].binCode,
          requiredQty: 5,
          pickedQty: 0,
          unavailableQty: 0,
          damagedQty: 0,
          packedConfirmed: false,
        },
        {
          id: `ORDL-${suffix}-2`,
          sku: products[4].sku,
          productName: products[4].name,
          barcode: products[4].barcode,
          rackCode: products[4].rackCode,
          binCode: products[4].binCode,
          requiredQty: 10,
          pickedQty: 0,
          unavailableQty: 0,
          damagedQty: 0,
          packedConfirmed: false,
        },
      ],
    },
    {
      id: `ORD-${suffix}-7822`,
      tenantId,
      warehouseId,
      orderNumber: `SO-2026-${suffix}2`,
      customerName: 'Deccan Cold-Chain Pharma',
      priority: 'Medium',
      dueDate: today,
      status: 'Ready for Dispatch',
      assignedToId: opId,
      packageCount: 2,
      updatedAt: nowTs,
      lines: [
        {
          id: `ORDL-${suffix}-3`,
          sku: products[12].sku,
          productName: products[12].name,
          barcode: products[12].barcode,
          rackCode: products[12].rackCode,
          binCode: products[12].binCode,
          requiredQty: 8,
          pickedQty: 8,
          unavailableQty: 0,
          damagedQty: 0,
          packedConfirmed: true,
        },
      ],
    },
  ];

  const tasks: TenantTask[] = [
    {
      id: `TSK-${suffix}-101`,
      tenantId,
      warehouseId,
      title: `Receive & Putaway ${inboundDeliveries[0].poNumber}`,
      description: 'Unload supplier cartons, scan barcodes, verify quantities, and confirm putaway.',
      type: 'Receiving',
      assignedToId: opId,
      assignedToName: opName,
      assignedBy: 'Warehouse Manager',
      priority: 'High',
      status: 'Pending',
      progressPct: 0,
      dueDate: today,
      referenceId: inboundDeliveries[0].id,
    },
    {
      id: `TSK-${suffix}-102`,
      tenantId,
      warehouseId,
      title: `Pick & Pack ${outboundOrders[0].orderNumber}`,
      description: 'Pick allocated SKUs from A-01-B1 and B-01-B1, pack cartons, and stage for dispatch.',
      type: 'Picking',
      assignedToId: opId,
      assignedToName: opName,
      assignedBy: 'Warehouse Manager',
      priority: 'High',
      status: 'In Progress',
      progressPct: 40,
      dueDate: today,
      referenceId: outboundOrders[0].id,
    },
    {
      id: `TSK-${suffix}-103`,
      tenantId,
      warehouseId,
      title: `Cycle Count ${products[2].sku}`,
      description: 'Verify low-stock Rugged Android Picking Terminal physical bin count.',
      type: 'Cycle Count',
      assignedToId: opId,
      assignedToName: opName,
      assignedBy: 'Warehouse Manager',
      priority: 'Medium',
      status: 'Pending',
      progressPct: 0,
      dueDate: today,
      referenceId: `CNT-${suffix}-01`,
    },
  ];

  const stockCounts: OperatorStockCount[] = [
    {
      id: `CNT-${suffix}-01`,
      tenantId,
      warehouseId,
      countNumber: `CC-2026-${suffix}1`,
      sku: products[2].sku,
      productName: products[2].name,
      barcode: products[2].barcode,
      binCode: products[2].binCode,
      systemQty: inventory[2].onHand,
      discrepancy: 0,
      status: 'Assigned',
      assignedToId: opId,
      assignedToName: opName,
      dueDate: today,
    },
  ];

  const transfers: OperatorStockTransfer[] = [
    {
      id: `TRF-${suffix}-01`,
      tenantId,
      warehouseId,
      transferNumber: `TRF-2026-${suffix}1`,
      sku: products[5].sku,
      productName: products[5].name,
      sourceLocation: 'B-01-B2',
      destinationLocation: 'B-01-B1',
      requestedQty: 15,
      discrepancyQty: 0,
      status: 'Pending',
      assignedToId: opId,
      assignedToName: opName,
      dueDate: today,
    },
  ];

  const transactions: InventoryTransactionRecord[] = [
    {
      id: `TX-${suffix}-01`,
      tenantId,
      warehouseId,
      sku: products[4].sku,
      productName: products[4].name,
      type: 'Putaway Receipt',
      delta: 50,
      beforeOnHand: 135,
      afterOnHand: 185,
      referenceId: inboundDeliveries[1].poNumber,
      actorId: opId,
      actorName: opName,
      actorRole: 'Warehouse Operator',
      timestamp: nowTs,
      notes: 'Demo inward putaway verified',
    },
    {
      id: `TX-${suffix}-02`,
      tenantId,
      warehouseId,
      sku: products[12].sku,
      productName: products[12].name,
      type: 'Order Dispatch',
      delta: -8,
      beforeOnHand: 148,
      afterOnHand: 140,
      referenceId: outboundOrders[1].orderNumber,
      actorId: opId,
      actorName: opName,
      actorRole: 'Warehouse Operator',
      timestamp: nowTs,
      notes: 'Demo sales order dispatched',
    },
  ];

  const auditSessions: TenantAuditSessionRecord[] = [
    {
      id: `ASES-${suffix}-01`,
      tenantId,
      warehouseId,
      title: `${whName} Q4 Cycle Verification`,
      auditType: 'Cycle Count',
      warehouseName: whName,
      scheduledDate: today,
      auditorName,
      status: 'In Progress',
      itemsChecked: 14,
      totalItems: products.length,
      isDemo: true,
    },
  ];

  const auditDiscrepancies: TenantDiscrepancyRecord[] = [
    {
      id: `DISC-${suffix}-01`,
      tenantId,
      warehouseId,
      sessionId: auditSessions[0].id,
      sku: products[2].sku,
      productName: products[2].name,
      systemQty: inventory[2].onHand,
      physicalQty: Math.max(0, inventory[2].onHand - 1),
      variance: -1,
      reason: '1 terminal sent to repair bench without adjustment voucher (Demo)',
      severity: 'High',
      status: 'Submitted for Review',
      reportedBy: auditorName,
      reportedAt: nowTs,
      isDemo: true,
    },
  ];

  const auditFindings: TenantAuditFindingRecord[] = [
    {
      id: `FND-${suffix}-01`,
      tenantId,
      warehouseId,
      warehouseName: whName,
      sessionId: auditSessions[0].id,
      title: 'Low-Stock & Repair Variance on Picking Terminals',
      category: 'Inventory Control',
      severity: 'High',
      status: 'Open',
      description: `Physical check flagged -1 unit variance on ${products[2].sku} below reorder level.`,
      recommendation: 'Reconcile shelf count and submit Manager-approved adjustment.',
      linkedType: 'Inventory Discrepancy',
      linkedRef: auditDiscrepancies[0].id,
      reportedBy: auditorName,
      createdAt: nowTs,
      history: [
        {
          timestamp: nowTs,
          actor: auditorName,
          event: 'Finding Created',
          note: `Linked to ${auditDiscrepancies[0].id}`,
        },
      ],
      isDemo: true,
    },
  ];

  const auditEvidence: TenantAuditEvidenceRecord[] = [
    {
      id: `EVD-${suffix}-01`,
      tenantId,
      warehouseId,
      fileName: `cycle-count-${products[2].sku.toLowerCase()}.pdf`,
      mimeType: 'application/pdf',
      fileType: 'PDF',
      fileSizeKb: 312,
      category: 'Inventory Count',
      linkedAuditId: auditSessions[0].id,
      linkedFindingId: auditFindings[0].id,
      transactionRef: auditDiscrepancies[0].id,
      description: `Signed physical count sheet for ${products[2].sku} (${whName}).`,
      uploadedBy: auditorName,
      uploadedByRole: 'Auditor',
      uploadedAt: nowTs,
      isDemo: true,
    },
  ];

  const auditCorrectiveActions: TenantCorrectiveActionRecord[] = [
    {
      id: `CA-${suffix}-01`,
      tenantId,
      warehouseId,
      warehouseName: whName,
      findingId: auditFindings[0].id,
      findingTitle: auditFindings[0].title,
      title: `Reconcile ${products[2].sku} Bin & Raise Replenishment`,
      description: `Verify physical shelf count for ${products[2].sku}, document damaged/missing units, and submit adjustment for approval.`,
      department: 'Warehouse Operations',
      assignedOwner: 'Warehouse Manager',
      priority: 'High',
      dueDate: today,
      status: 'In Progress',
      reviewStatus: 'Pending Review',
      submittedExplanation: '',
      auditorComments: [],
      createdBy: auditorName,
      createdAt: nowTs,
      history: [
        {
          timestamp: nowTs,
          actor: auditorName,
          event: 'Corrective Action Created',
        },
      ],
      isDemo: true,
    },
  ];

  const audits: TenantAuditRecord[] = [
    {
      id: `AUD-${suffix}-01`,
      tenantId,
      timestamp: nowTs,
      actorName,
      actorRole: 'System',
      action: 'Demo Warehouse Dataset Initialized',
      module: 'Shared Database',
      details: `Seeded ${products.length} products, ${categories.length} categories, ${binMap.size} bins, POs, orders, tasks & audit records for ${whName}`,
    },
  ];

  const notifications: OperatorNotification[] = [
    {
      id: `NTF-${suffix}-LS1`,
      tenantId,
      warehouseId,
      title: `Low Stock Alert: ${products[2].name}`,
      message: `${products[2].sku} available stock (${inventory[2].onHand - inventory[2].reserved}) is below reorder level (${products[2].reorderLevel}).`,
      category: 'Exception',
      createdAt: nowTs,
      read: false,
    },
    {
      id: `NTF-${suffix}-LS2`,
      tenantId,
      warehouseId,
      title: `Pending Audit Discrepancy (${auditDiscrepancies[0].id})`,
      message: `${auditorName} submitted -1 variance on ${products[2].sku} for Manager/Inventory review.`,
      category: 'Approval',
      createdAt: nowTs,
      read: false,
    },
  ];

  return {
    ...current,
    categories: [...categories, ...(current.categories ?? [])],
    products: [...products, ...(current.products ?? [])],
    inventory: [...inventory, ...current.inventory],
    suppliers: [...suppliers, ...(current.suppliers ?? [])],
    operatorBins: [...Array.from(binMap.values()), ...(current.operatorBins ?? [])],
    operatorInboundDeliveries: [
      ...inboundDeliveries,
      ...(current.operatorInboundDeliveries ?? []),
    ],
    operatorOutboundOrders: [
      ...outboundOrders,
      ...(current.operatorOutboundOrders ?? []),
    ],
    tasks: [...tasks, ...current.tasks],
    operatorStockCounts: [...stockCounts, ...(current.operatorStockCounts ?? [])],
    operatorTransfers: [...transfers, ...(current.operatorTransfers ?? [])],
    inventoryTransactions: [
      ...transactions,
      ...(current.inventoryTransactions ?? []),
    ],
    auditSessions: [...auditSessions, ...(current.auditSessions ?? [])],
    auditDiscrepancies: [
      ...auditDiscrepancies,
      ...(current.auditDiscrepancies ?? []),
    ],
    auditFindings: [...auditFindings, ...(current.auditFindings ?? [])],
    auditEvidence: [...auditEvidence, ...(current.auditEvidence ?? [])],
    auditCorrectiveActions: [
      ...auditCorrectiveActions,
      ...(current.auditCorrectiveActions ?? []),
    ],
    audits: [...audits, ...current.audits],
    operatorNotifications: [
      ...notifications,
      ...(current.operatorNotifications ?? []),
    ],
  };
}
