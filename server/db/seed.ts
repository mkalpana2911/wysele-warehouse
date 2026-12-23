import { appClock } from '../lib/clock.ts';
import { hashPassword } from '../lib/security.ts';
import { type Db, withTransaction } from './database.ts';

export function resetAndSeedDatabase(db: Db): void {
  const now = appClock.nowIso();

  withTransaction(db, () => {
    db.exec(`
      DELETE FROM published_consumer_events;
      DELETE FROM event_outbox;
      DELETE FROM event_inbox;
      DELETE FROM warehouse_sequences;
      DELETE FROM shipment_items;
      DELETE FROM shipments;
      DELETE FROM reservations;
      DELETE FROM order_items;
      DELETE FROM orders;
      DELETE FROM reconciliations;
      DELETE FROM stock_movements;
      DELETE FROM stock_balances;
      DELETE FROM audit_entries;
      DELETE FROM users;
      DELETE FROM skus;
      DELETE FROM warehouses;
    `);

    const insertWh = db.prepare(
      'INSERT INTO warehouses (id, code, name, city, state, status, capacity, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    insertWh.run('wh-01', 'WH-HYD-001', 'Warehouse 01 – Hyderabad', 'Hyderabad', 'Telangana', 'Active', 6500, now);
    insertWh.run('wh-02', 'WH-CHE-002', 'Warehouse 02 – Chennai', 'Chennai', 'Tamil Nadu', 'Active', 6000, now);
    insertWh.run('wh-03', 'WH-BLR-003', 'Warehouse 03 – Bangalore', 'Bangalore', 'Karnataka', 'Active', 5500, now);

    const insertSeq = db.prepare(
      'INSERT INTO warehouse_sequences (warehouse_id, last_processed_seq) VALUES (?, 0)'
    );
    insertSeq.run('wh-01');
    insertSeq.run('wh-02');
    insertSeq.run('wh-03');

    const insertSku = db.prepare(
      'INSERT INTO skus (id, sku_code, name, category, brand, unit_price, reorder_level, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const skus = [
      ['prd-01', 'ELEC-LAP-0001', 'Dell Latitude 5440 Laptop', 'Computers & Laptops', 'Dell', 1150, 20],
      ['prd-02', 'ELEC-MON-0002', 'HP E24 G5 FHD Monitor', 'Electronics', 'HP', 240, 25],
      ['prd-03', 'ACC-KEY-0003', 'Logitech MX Keys Wireless', 'Accessories', 'Logitech', 110, 30],
      ['prd-04', 'ACC-MOU-0004', 'Logitech MX Master 3S Mouse', 'Accessories', 'Logitech', 99, 30],
      ['prd-05', 'STOR-SSD-0005', 'Samsung 990 PRO 2TB NVMe SSD', 'Storage Devices', 'Samsung', 175, 25],
      ['prd-06', 'ACC-HUB-0006', 'Anker 10-in-1 USB-C Hub', 'Accessories', 'Anker', 65, 40],
      ['prd-07', 'ACC-KEY-0007', 'Keychron K8 Pro Mechanical Keyboard', 'Accessories', 'Keychron', 120, 20],
      ['prd-08', 'ACC-AUD-0008', 'Sony WH-1000XM5 Headphones', 'Electronics', 'Sony', 349, 15],
    ] as const;

    for (const [id, code, name, cat, brand, price, reorder] of skus) {
      insertSku.run(id, code, name, cat, brand, price, reorder, 'Active', now);
    }

    const balances: Array<[string, string, number, number]> = [
      ['wh-01', 'prd-01', 120, 20],
      ['wh-02', 'prd-01', 90, 10],
      ['wh-03', 'prd-01', 75, 5],
      ['wh-01', 'prd-02', 80, 10],
      ['wh-02', 'prd-02', 110, 15],
      ['wh-03', 'prd-02', 65, 5],
      ['wh-01', 'prd-03', 150, 25],
      ['wh-02', 'prd-03', 120, 10],
      ['wh-03', 'prd-03', 95, 10],
      ['wh-01', 'prd-04', 200, 30],
      ['wh-02', 'prd-04', 160, 20],
      ['wh-03', 'prd-04', 140, 15],
      ['wh-01', 'prd-05', 85, 15],
      ['wh-02', 'prd-05', 70, 10],
      ['wh-03', 'prd-05', 60, 5],
      ['wh-01', 'prd-06', 180, 20],
      ['wh-02', 'prd-06', 150, 15],
      ['wh-03', 'prd-06', 130, 10],
      ['wh-01', 'prd-07', 70, 10],
      ['wh-02', 'prd-07', 85, 10],
      ['wh-03', 'prd-07', 65, 5],
      ['wh-01', 'prd-08', 50, 5],
      ['wh-02', 'prd-08', 60, 10],
      ['wh-03', 'prd-08', 45, 5],
    ];

    const insertBalance = db.prepare(
      'INSERT INTO stock_balances (warehouse_id, sku_id, on_hand, reserved, updated_at) VALUES (?, ?, ?, ?, ?)'
    );
    const insertMovement = db.prepare(
      'INSERT INTO stock_movements (id, warehouse_id, sku_id, movement_type, on_hand_delta, reserved_delta, reason, actor_id, actor_role, reference_type, reference_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );

    balances.forEach(([whId, skuId, onHand, reserved], idx) => {
      insertBalance.run(whId, skuId, onHand, reserved, now);
      insertMovement.run(
        `MOV-SEED-${String(idx + 1).padStart(4, '0')}`,
        whId,
        skuId,
        'INITIAL_BALANCE',
        onHand,
        reserved,
        'Deterministic initial seed balance',
        'USR-001',
        'Admin',
        'SEED',
        'SEED-001',
        now
      );
    });

    const insertUser = db.prepare(
      'INSERT INTO users (id, employee_id, name, email, phone, password_hash, role, assigned_warehouse_id, all_warehouses, status, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );

    const demoUsers = [
      ['USR-001', 'EMP-1001', 'Admin User', 'admin@stockflow.com', '+91 98400 10001', 'Admin@123', 'Admin', null, 1, 'Active'],
      ['USR-002', 'EMP-1002', 'Priya Sharma', 'manager@stockflow.com', '+91 98400 10002', 'Manager@123', 'Fulfilment Manager', null, 1, 'Active'],
      ['USR-003', 'EMP-1003', 'Rajesh Kumar', 'operator.hyd@stockflow.com', '+91 98400 10003', 'Operator@123', 'Warehouse Operator', 'wh-01', 0, 'Active'],
      ['USR-004', 'EMP-1004', 'Chennai Operator', 'operator.che@stockflow.com', '+91 98400 10004', 'Operator@123', 'Warehouse Operator', 'wh-02', 0, 'Active'],
      ['USR-005', 'EMP-1005', 'Arjun Rao', 'operator.blr@stockflow.com', '+91 98400 10005', 'Operator@123', 'Warehouse Operator', 'wh-03', 0, 'Active'],
      ['USR-006', 'EMP-1006', 'Vikram Desai', 'auditor@stockflow.com', '+91 98400 10006', 'Auditor@123', 'Auditor', null, 1, 'Active'],
      ['USR-009', 'CUST-2001', 'Apex Retail Customer', 'customer@stockflow.com', '+91 98400 20001', 'Customer@123', 'Customer', null, 0, 'Active'],
    ] as const;

    for (const [id, empId, name, email, phone, pwd, role, whId, allWh, status] of demoUsers) {
      insertUser.run(
        id,
        empId,
        name,
        email,
        phone,
        hashPassword(pwd),
        role,
        whId,
        allWh,
        status,
        now,
        now
      );
    }

    db.prepare(
      'INSERT INTO audit_entries (id, actor_id, actor_email, actor_role, action, module, entity_id, warehouse_id, result, reason, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      'AUD-SEED-0001',
      'USR-001',
      'admin@stockflow.com',
      'Admin',
      'System Seeded',
      'System',
      'SEED-001',
      null,
      'Success',
      'Deterministic fixture initialization',
      JSON.stringify({ warehouses: 3, skus: 8, users: 7 }),
      now
    );
  });
}
