CREATE TABLE IF NOT EXISTS _migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS warehouses (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Inactive', 'Maintenance')),
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS skus (
  id TEXT PRIMARY KEY,
  sku_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  brand TEXT NOT NULL,
  unit_price REAL NOT NULL CHECK (unit_price >= 0),
  reorder_level INTEGER NOT NULL CHECK (reorder_level >= 0),
  status TEXT NOT NULL CHECK (status IN ('Active', 'Inactive')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS stock_balances (
  warehouse_id TEXT NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
  sku_id TEXT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  on_hand INTEGER NOT NULL CHECK (on_hand >= 0),
  reserved INTEGER NOT NULL CHECK (reserved >= 0),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (warehouse_id, sku_id),
  CHECK (reserved <= on_hand)
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id TEXT PRIMARY KEY,
  warehouse_id TEXT NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
  sku_id TEXT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  movement_type TEXT NOT NULL CHECK (
    movement_type IN (
      'INITIAL_BALANCE',
      'STOCK_RECEIVED',
      'STOCK_RESERVED',
      'STOCK_RELEASED',
      'STOCK_SHIPPED',
      'STOCK_ADJUSTED',
      'STOCK_DAMAGED',
      'STOCK_RETURNED',
      'RECONCILIATION_ADJUSTMENT'
    )
  ),
  on_hand_delta INTEGER NOT NULL,
  reserved_delta INTEGER NOT NULL,
  reason TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  reference_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_movements_wh_sku ON stock_movements(warehouse_id, sku_id);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Admin', 'Customer', 'Warehouse Operator', 'Fulfilment Manager', 'Auditor')),
  assigned_warehouse_id TEXT REFERENCES warehouses(id),
  all_warehouses INTEGER NOT NULL DEFAULT 0 CHECK (all_warehouses IN (0, 1)),
  status TEXT NOT NULL CHECK (status IN ('Active', 'Inactive', 'Suspended', 'Pending Invitation')),
  created_at TEXT NOT NULL,
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Reserved', 'Partially Fulfilled', 'Shipped', 'Delivered', 'Cancelled', 'Rejected')),
  total_amount REAL NOT NULL CHECK (total_amount >= 0),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (customer_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sku_id TEXT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  requested_qty INTEGER NOT NULL CHECK (requested_qty > 0),
  reserved_qty INTEGER NOT NULL CHECK (reserved_qty >= 0),
  shipped_qty INTEGER NOT NULL CHECK (shipped_qty >= 0),
  unit_price REAL NOT NULL CHECK (unit_price >= 0)
);

CREATE TABLE IF NOT EXISTS reservations (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  customer_id TEXT NOT NULL,
  warehouse_id TEXT NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
  sku_id TEXT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  shipped_qty INTEGER NOT NULL DEFAULT 0 CHECK (shipped_qty >= 0 AND shipped_qty <= quantity),
  status TEXT NOT NULL CHECK (status IN ('Active', 'Partially Fulfilled', 'Fulfilled', 'Released', 'Expired')),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reservations_status_exp ON reservations(status, expires_at);
CREATE INDEX IF NOT EXISTS idx_orders_customer_created ON orders(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reservations_order ON reservations(order_id);

CREATE TABLE IF NOT EXISTS shipments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  warehouse_id TEXT NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('Pending Dispatch', 'Ready to Ship', 'In Transit', 'Delivered', 'Failed')),
  tracking_number TEXT,
  carrier TEXT,
  failure_reason TEXT,
  created_at TEXT NOT NULL,
  dispatched_at TEXT,
  delivered_at TEXT
);

CREATE TABLE IF NOT EXISTS shipment_items (
  id TEXT PRIMARY KEY,
  shipment_id TEXT NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE RESTRICT,
  sku_id TEXT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS warehouse_sequences (
  warehouse_id TEXT PRIMARY KEY REFERENCES warehouses(id) ON DELETE CASCADE,
  last_processed_seq INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS event_inbox (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL UNIQUE,
  warehouse_id TEXT NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN ('STOCK_RECEIVED', 'STOCK_ADJUSTED', 'STOCK_DAMAGED', 'STOCK_RETURNED')),
  sequence_number INTEGER NOT NULL CHECK (sequence_number > 0),
  sku_id TEXT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Processed', 'Duplicate', 'Waiting for Previous Event', 'Failed', 'Rejected')),
  reason TEXT,
  received_at TEXT NOT NULL,
  processed_at TEXT,
  UNIQUE (warehouse_id, sequence_number)
);

CREATE TABLE IF NOT EXISTS event_outbox (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  aggregate_type TEXT NOT NULL,
  aggregate_id TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Published', 'Failed', 'Dead Letter')),
  attempts INTEGER NOT NULL DEFAULT 0,
  next_retry_at TEXT,
  created_at TEXT NOT NULL,
  published_at TEXT
);

CREATE TABLE IF NOT EXISTS published_consumer_events (
  outbox_event_id TEXT PRIMARY KEY REFERENCES event_outbox(id) ON DELETE CASCADE,
  consumed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reconciliations (
  id TEXT PRIMARY KEY,
  warehouse_id TEXT NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
  sku_id TEXT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  system_qty INTEGER NOT NULL,
  physical_qty INTEGER NOT NULL CHECK (physical_qty >= 0),
  discrepancy INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Submitted', 'Approved', 'Rejected', 'Adjusted')),
  reason TEXT NOT NULL,
  submitted_by TEXT NOT NULL,
  reviewed_by TEXT,
  review_comment TEXT,
  created_at TEXT NOT NULL,
  reviewed_at TEXT
);

CREATE TABLE IF NOT EXISTS audit_entries (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  warehouse_id TEXT,
  result TEXT NOT NULL CHECK (result IN ('Success', 'Denied', 'Failed')),
  reason TEXT,
  details_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_entries(created_at DESC);
