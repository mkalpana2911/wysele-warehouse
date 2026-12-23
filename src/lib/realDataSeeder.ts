import {
  INITIAL_SA_PAYMENTS,
  INITIAL_SA_PLANS,
  INITIAL_SA_ROLES,
  INITIAL_SA_SETTINGS,
} from '../data/mockSuperAdminData';
import type { SaasDatabaseState } from './saasRepository';

const ELECTRONICS_CATEGORIES = [
  { code: 'CAT-LAP', name: 'Laptops & Workstations', description: 'Enterprise laptops and mobile workstations' },
  { code: 'CAT-MON', name: 'Monitors & Displays', description: '4K & FHD commercial displays' },
  { code: 'CAT-NET', name: 'Networking & Routers', description: 'Managed switches, routers, and access points' },
  { code: 'CAT-PER', name: 'Peripherals & Accessories', description: 'Keyboards, mice, headsets, and hubs' },
  { code: 'CAT-STR', name: 'Storage & Power', description: 'Printers, UPS units, cables, and SSD docks' },
];

const ELECTRONICS_CATALOG = [
  { sku: 'ELEC-DELL-5540', barcode: '890400100101', name: 'Dell Latitude 5540 Laptop', category: 'Laptops & Workstations', price: 78500, onHand: 90, reserved: 10, rack: 'R-A1', bin: 'A-01-B1' },
  { sku: 'ELEC-HP-840G10', barcode: '890400100102', name: 'HP EliteBook 840 G10 Laptop', category: 'Laptops & Workstations', price: 82000, onHand: 65, reserved: 5, rack: 'R-A1', bin: 'A-01-B2' },
  { sku: 'ELEC-LEN-T14', barcode: '890400100103', name: 'Lenovo ThinkPad T14 Gen 4', category: 'Laptops & Workstations', price: 76000, onHand: 48, reserved: 4, rack: 'R-A1', bin: 'A-01-B3' },
  { sku: 'ELEC-APP-MBP14', barcode: '890400100104', name: 'MacBook Pro 14 M3 Pro', category: 'Laptops & Workstations', price: 168000, onHand: 22, reserved: 2, rack: 'R-A2', bin: 'A-02-B1' },
  { sku: 'ELEC-SAM-27UHD', barcode: '890400100105', name: 'Samsung 27" 4K UHD Monitor', category: 'Monitors & Displays', price: 28500, onHand: 54, reserved: 6, rack: 'R-B1', bin: 'B-01-B1' },
  { sku: 'ELEC-DELL-U2723', barcode: '890400100106', name: 'Dell UltraSharp 27" QHD Monitor', category: 'Monitors & Displays', price: 36900, onHand: 38, reserved: 4, rack: 'R-B1', bin: 'B-01-B2' },
  { sku: 'ELEC-LG-34UW', barcode: '890400100107', name: 'LG 34" UltraWide Curved Monitor', category: 'Monitors & Displays', price: 44500, onHand: 19, reserved: 2, rack: 'R-B1', bin: 'B-01-B3' },
  { sku: 'ELEC-BENQ-24FHD', barcode: '890400100108', name: 'BenQ 24" IPS Business Monitor', category: 'Monitors & Displays', price: 14200, onHand: 85, reserved: 8, rack: 'R-B2', bin: 'B-02-B1' },
  { sku: 'ELEC-CIS-SW24', barcode: '890400100109', name: 'Cisco Catalyst 24-Port Switch', category: 'Networking & Routers', price: 52000, onHand: 30, reserved: 3, rack: 'R-C1', bin: 'C-01-B1' },
  { sku: 'ELEC-TPL-AX6000', barcode: '890400100110', name: 'TP-Link Wi-Fi 6 Enterprise Router', category: 'Networking & Routers', price: 18900, onHand: 42, reserved: 4, rack: 'R-C1', bin: 'C-01-B2' },
  { sku: 'ELEC-UBQ-AP6', barcode: '890400100111', name: 'Ubiquiti UniFi 6 Pro Access Point', category: 'Networking & Routers', price: 16400, onHand: 60, reserved: 5, rack: 'R-C1', bin: 'C-01-B3' },
  { sku: 'ELEC-NET-GS108', barcode: '890400100112', name: 'Netgear 8-Port Gigabit Switch', category: 'Networking & Routers', price: 4800, onHand: 110, reserved: 10, rack: 'R-C2', bin: 'C-02-B1' },
  { sku: 'ELEC-LOG-MXKEYS', barcode: '890400100113', name: 'Logitech MX Keys Wireless Keyboard', category: 'Peripherals & Accessories', price: 9800, onHand: 95, reserved: 8, rack: 'R-D1', bin: 'D-01-B1' },
  { sku: 'ELEC-LOG-MX3S', barcode: '890400100114', name: 'Logitech MX Master 3S Wireless Mouse', category: 'Peripherals & Accessories', price: 8500, onHand: 120, reserved: 12, rack: 'R-D1', bin: 'D-01-B2' },
  { sku: 'ELEC-JAB-EVOLVE', barcode: '890400100115', name: 'Jabra Evolve2 65 ANC Headset', category: 'Peripherals & Accessories', price: 17500, onHand: 46, reserved: 4, rack: 'R-D1', bin: 'D-01-B3' },
  { sku: 'ELEC-ANK-USBHUB', barcode: '890400100116', name: 'Anker 7-in-1 USB-C Pro Hub', category: 'Peripherals & Accessories', price: 3900, onHand: 150, reserved: 15, rack: 'R-D2', bin: 'D-02-B1' },
  { sku: 'ELEC-HP-LJ4003', barcode: '890400100117', name: 'HP LaserJet Pro 4003dn Printer', category: 'Storage & Power', price: 29500, onHand: 16, reserved: 2, rack: 'R-E1', bin: 'E-01-B1' },
  { sku: 'ELEC-HDMI-21-2M', barcode: '890400100118', name: 'Belkin UltraHD HDMI 2.1 Cable (2m)', category: 'Storage & Power', price: 1450, onHand: 220, reserved: 20, rack: 'R-E1', bin: 'E-01-B2' },
  { sku: 'ELEC-APC-1100VA', barcode: '890400100119', name: 'APC Back-UPS 1100VA Power Backup', category: 'Storage & Power', price: 7800, onHand: 14, reserved: 2, rack: 'R-E1', bin: 'E-01-B3' },
  { sku: 'ELEC-SAM-T7-2TB', barcode: '890400100120', name: 'Samsung T7 2TB Portable NVMe SSD', category: 'Storage & Power', price: 14900, onHand: 12, reserved: 2, rack: 'R-E2', bin: 'E-02-B1' },
];

export function populateInterconnectedRealData(state: SaasDatabaseState): {
  next: SaasDatabaseState;
  summary: Record<string, number>;
} {
  const next: SaasDatabaseState = structuredClone(state);
  const today = new Date().toISOString().slice(0, 10);
  const ts = `${today} 10:30`;

  // 1. SaaS Admin platform config (idempotent)
  if (!next.adminConfig) {
    next.adminConfig = {
      plans: INITIAL_SA_PLANS,
      payments: INITIAL_SA_PAYMENTS,
      roles: INITIAL_SA_ROLES,
      settings: INITIAL_SA_SETTINGS,
    };
  }

  let productsAdded = 0;
  let categoriesAdded = 0;
  let binsAdded = 0;
  let suppliersAdded = 0;
  let tasksAdded = 0;

  // 2. Populate every existing active tenant's primary warehouse idempotently
  for (const tenant of next.tenants) {
    const wh = next.warehouses.find((w) => w.tenantId === tenant.id);
    if (!wh) continue;

    // Categories (5)
    next.categories = next.categories ?? [];
    for (const cat of ELECTRONICS_CATEGORIES) {
      const catId = `CAT-${tenant.id}-${cat.code}`;
      if (!next.categories.some((c) => c.id === catId)) {
        next.categories.push({
          id: catId,
          tenantId: tenant.id,
          warehouseId: wh.id,
          code: cat.code,
          name: cat.name,
          description: cat.description,
          subcategories: ['Commercial', 'Enterprise'],
        });
        categoriesAdded += 1;
      }
    }

    // Products (20) & Inventory (20) & Bins (15)
    next.products = next.products ?? [];
    next.inventory = next.inventory ?? [];
    next.operatorBins = next.operatorBins ?? [];

    for (const item of ELECTRONICS_CATALOG) {
      const prodId = `PRD-${tenant.id}-${item.sku}`;
      if (!next.products.some((p) => p.id === prodId)) {
        next.products.push({
          id: prodId,
          tenantId: tenant.id,
          warehouseId: wh.id,
          sku: item.sku,
          barcode: item.barcode,
          name: item.name,
          category: item.category,
          description: `${item.name} — enterprise distribution unit`,
          uom: 'PCS',
          reorderLevel: 20,
          unitPrice: item.price,
          batchTracked: true,
          expiryTracked: false,
          status: 'Active',
          rackCode: item.rack,
          binCode: item.bin,
          createdAt: today,
        });
        productsAdded += 1;
      }

      const invId = `INV-${tenant.id}-${item.sku}`;
      if (!next.inventory.some((i) => i.id === invId)) {
        next.inventory.push({
          id: invId,
          tenantId: tenant.id,
          warehouseId: wh.id,
          sku: item.sku,
          barcode: item.barcode,
          name: item.name,
          category: item.category,
          description: `${item.name} — verified stock`,
          location: `${item.rack} / ${item.bin}`,
          rackCode: item.rack,
          binCode: item.bin,
          batchNumber: `BATCH-26-${item.sku.slice(-4)}`,
          onHand: item.onHand,
          reserved: item.reserved,
          reorderLevel: 20,
          unitPrice: item.price,
        });
      }
    }

    // 15 Storage Bins
    const uniqueBins = Array.from(new Set(ELECTRONICS_CATALOG.map((c) => `${c.rack}|${c.bin}`))).slice(0, 15);
    for (const key of uniqueBins) {
      const [rackCode, binCode] = key.split('|');
      const binId = `BIN-${tenant.id}-${binCode}`;
      if (!next.operatorBins.some((b) => b.id === binId)) {
        const storedItems = ELECTRONICS_CATALOG.filter((c) => c.bin === binCode).map((c) => ({
          sku: c.sku,
          productName: c.name,
          qty: c.onHand,
        }));
        const occupied = storedItems.reduce((s, i) => s + i.qty, 0);
        next.operatorBins.push({
          id: binId,
          tenantId: tenant.id,
          warehouseId: wh.id,
          zone: `Zone ${rackCode.slice(2, 3)}`,
          rackCode,
          binCode,
          capacity: 300,
          occupied,
          status: occupied >= 280 ? 'Full' : 'Available',
          items: storedItems,
        });
        binsAdded += 1;
      }
    }

    // 5 Suppliers
    next.suppliers = next.suppliers ?? [];
    const supplierDefs = [
      { id: `SUP-${tenant.id}-01`, companyName: 'Dell Enterprise India Pvt Ltd', contactPerson: 'Vikram Rao', email: 'enterprise@dell-partner.example', phone: '+91 98490 11001', category: 'Laptops & Workstations', city: 'Bengaluru' },
      { id: `SUP-${tenant.id}-02`, companyName: 'HP Commercial Systems Ltd', contactPerson: 'Sneha Nair', email: 'b2b@hp-dist.example', phone: '+91 98490 11002', category: 'Laptops & Printers', city: 'Chennai' },
      { id: `SUP-${tenant.id}-03`, companyName: 'Samsung Display Distribution', contactPerson: 'Arjun Menon', email: 'supply@samsung-b2b.example', phone: '+91 98490 11003', category: 'Monitors & Storage', city: 'Hyderabad' },
      { id: `SUP-${tenant.id}-04`, companyName: 'Logitech & Jabra Channels', contactPerson: 'Meera Iyer', email: 'orders@logi-channel.example', phone: '+91 98490 11004', category: 'Peripherals', city: 'Mumbai' },
      { id: `SUP-${tenant.id}-05`, companyName: 'Cisco & TP-Link Enterprise', contactPerson: 'Rohan Kulkarni', email: 'net@cisco-dist.example', phone: '+91 98490 11005', category: 'Networking', city: 'Pune' },
    ];
    for (const sup of supplierDefs) {
      if (!next.suppliers.some((s) => s.id === sup.id)) {
        next.suppliers.push({
          ...sup,
          tenantId: tenant.id,
          address: `${sup.city} Industrial Logistics Park`,
          gstNumber: `36ABCDE1234F1Z5`,
          suppliedProducts: ['ELEC-DELL-5540', 'ELEC-HP-840G10'],
          status: 'Active',
          onTimeRate: 97,
          qualityRating: 4.8,
          outstandingPayable: 125000,
          notes: [`Verified supplier for ${tenant.businessName}`],
        });
        suppliersAdded += 1;
      }
    }

    // Existing employees for task assignment (NEVER create new login accounts!)
    const tenantEmps = next.employees.filter((e) => e.tenantId === tenant.id);
    const operatorEmp =
      tenantEmps.find((e) => e.roleName === 'Warehouse Operator' && e.status === 'Active') ??
      tenantEmps.find((e) => e.roleName === 'Warehouse Operator') ??
      tenantEmps[0];
    const managerEmp =
      tenantEmps.find((e) => e.roleName === 'Warehouse Manager') ?? tenantEmps[0];

    if (operatorEmp) {
      const taskSeeds: Array<{ id: string; title: string; type: 'Receiving' | 'Putaway' | 'Picking' | 'Packing' | 'Cycle Count'; status: 'Pending' | 'In Progress' | 'Completed'; priority: 'High' | 'Medium' | 'Low'; pct: number }> = [
        { id: `TSK-${tenant.id}-01`, title: 'Receive 100 Dell Latitude 5540 Laptops (PO-2026-901)', type: 'Receiving', status: 'Completed', priority: 'High', pct: 100 },
        { id: `TSK-${tenant.id}-02`, title: 'Putaway HP EliteBook 840 G10 to R-A1 / A-01-B2', type: 'Putaway', status: 'Completed', priority: 'Medium', pct: 100 },
        { id: `TSK-${tenant.id}-03`, title: 'Pick 10 Dell Latitude 5540 Laptops for SO-2026-5101', type: 'Picking', status: 'In Progress', priority: 'High', pct: 60 },
        { id: `TSK-${tenant.id}-04`, title: 'Pack Samsung 27" 4K Monitors for Dispatch', type: 'Packing', status: 'Pending', priority: 'Medium', pct: 0 },
        { id: `TSK-${tenant.id}-05`, title: 'Cycle Count Zone A & Zone B Electronics SKUs', type: 'Cycle Count', status: 'Pending', priority: 'Low', pct: 0 },
      ];
      for (const tsItem of taskSeeds) {
        if (!next.tasks.some((t) => t.id === tsItem.id)) {
          next.tasks.push({
            id: tsItem.id,
            tenantId: tenant.id,
            warehouseId: wh.id,
            title: tsItem.title,
            description: `${tsItem.type} operation assigned by ${managerEmp?.fullName ?? 'Warehouse Manager'}`,
            type: tsItem.type,
            assignedToId: operatorEmp.id,
            assignedToName: operatorEmp.fullName,
            assignedBy: managerEmp?.fullName ?? 'Warehouse Manager',
            priority: tsItem.priority,
            status: tsItem.status,
            progressPct: tsItem.pct,
            dueDate: today,
          });
          tasksAdded += 1;
        }
      }
    }

    // Inbound POs & Central Stock Ledger (100 Dell Laptops received -> 10 dispatched -> 90 on-hand)
    next.inventoryTransactions = next.inventoryTransactions ?? [];
    const ledgerSeeds = [
      { id: `TX-${tenant.id}-DELL-IN`, sku: 'ELEC-DELL-5540', productName: 'Dell Latitude 5540 Laptop', type: 'Putaway Receipt' as const, delta: 100, beforeOnHand: 0, afterOnHand: 100, referenceId: 'PO-2026-901' },
      { id: `TX-${tenant.id}-DELL-OUT`, sku: 'ELEC-DELL-5540', productName: 'Dell Latitude 5540 Laptop', type: 'Order Dispatch' as const, delta: -10, beforeOnHand: 100, afterOnHand: 90, referenceId: 'SO-2026-5101' },
    ];
    for (const tx of ledgerSeeds) {
      if (!next.inventoryTransactions.some((t) => t.id === tx.id)) {
        next.inventoryTransactions.push({
          ...tx,
          tenantId: tenant.id,
          warehouseId: wh.id,
          actorId: operatorEmp?.id ?? tenant.id,
          actorName: operatorEmp?.fullName ?? tenant.ownerName,
          actorRole: operatorEmp?.roleName ?? 'Warehouse Operator',
          timestamp: ts,
        });
      }
    }

    // Owner ERP namespace (POs, PRs, Sales Orders, Invoices, Shipments)
    next.ownerErp = next.ownerErp ?? {};
    const prevErp = next.ownerErp[tenant.id] ?? {};
    if (!Array.isArray(prevErp.purchaseOrders) || prevErp.purchaseOrders.length === 0) {
      next.ownerErp[tenant.id] = {
        ...prevErp,
        purchaseOrders: [
          {
            id: `PO-${tenant.id}-901`,
            poNumber: 'PO-2026-901',
            supplierId: `SUP-${tenant.id}-01`,
            supplierName: 'Dell Enterprise India Pvt Ltd',
            warehouseId: wh.id,
            warehouseName: wh.name,
            sku: 'ELEC-DELL-5540',
            productName: 'Dell Latitude 5540 Laptop',
            qty: 100,
            unitPrice: 64000,
            taxPct: 18,
            totalAmount: 7552000,
            expectedDelivery: today,
            paymentTerms: 'Net 30',
            status: 'GRN Completed',
            grnNumber: 'GRN-2026-501',
          },
        ],
        salesOrders: [
          {
            id: `SO-${tenant.id}-5101`,
            orderNumber: 'SO-2026-5101',
            customerId: 'CUST-B2B-01',
            customerName: 'Apex Retail Systems',
            warehouseId: wh.id,
            warehouseName: wh.name,
            sku: 'ELEC-DELL-5540',
            productName: 'Dell Latitude 5540 Laptop',
            qty: 10,
            unitPrice: 78500,
            discountPct: 0,
            taxPct: 18,
            totalAmount: 926300,
            reservedQty: 0,
            status: 'Dispatched',
            orderDate: today,
          },
        ],
        invoices: [
          {
            id: `FINV-${tenant.id}-01`,
            invoiceNumber: 'SINV-2026-5101',
            partyType: 'Customer',
            partyName: 'Apex Retail Systems',
            refNumber: 'SO-2026-5101',
            amount: 926300,
            status: 'Paid',
            dueDate: today,
          },
        ],
      };
    }

    // Auditor Sessions, Findings, Reports (referencing actual Dell transaction)
    next.auditSessions = next.auditSessions ?? [];
    next.auditFindings = next.auditFindings ?? [];
    next.auditReports = next.auditReports ?? [];
    const sessId = `ASES-${tenant.id}-01`;
    if (!next.auditSessions.some((s) => s.id === sessId)) {
      next.auditSessions.push({
        id: sessId,
        tenantId: tenant.id,
        warehouseId: wh.id,
        title: 'Electronics Q4 Stock & Dispatch Audit',
        auditType: 'Full Inventory Audit',
        warehouseName: wh.name,
        scheduledDate: today,
        auditorName: tenantEmps.find((e) => e.roleName === 'Auditor')?.fullName ?? 'Warehouse Auditor',
        status: 'Completed',
        itemsChecked: 20,
        totalItems: 20,
      });
    }
    const findId = `FND-${tenant.id}-01`;
    if (!next.auditFindings.some((f) => f.id === findId)) {
      next.auditFindings.push({
        id: findId,
        tenantId: tenant.id,
        warehouseId: wh.id,
        title: 'Verified Dell Latitude 5540 Receipt & Dispatch Ledger',
        category: 'Inventory Control',
        severity: 'Low',
        status: 'Resolved',
        description: 'PO-2026-901 (+100) and SO-2026-5101 (-10) reconcile cleanly to 90 physical units.',
        reportedBy: tenantEmps.find((e) => e.roleName === 'Auditor')?.fullName ?? 'Warehouse Auditor',
        createdAt: ts,
      });
    }
  }

  return {
    next,
    summary: {
      tenants: next.tenants.length,
      warehouses: next.warehouses.length,
      employeesReused: next.employees.length,
      customersReused: (next.customers ?? []).length,
      productsAdded,
      categoriesAdded,
      binsAdded,
      suppliersAdded,
      tasksAdded,
    },
  };
}
