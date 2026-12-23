import {
  Boxes,
  Briefcase,
  Building2,
  ClipboardCheck,
  Cpu,
  Eye,
  Layers,
  PackageCheck,
  Shield,
  ShoppingBag,
  Truck,
  Utensils,
  Warehouse,
} from 'lucide-react';

export const PARTNER_BRANDS = [
  'ABC LOGISTICS',
  'GLOBAL DISTRIBUTORS',
  'APEX COLD & DRY',
  'METRO 3PL HUBS',
  'PRIME FREIGHT NETWORK',
];

export const INDUSTRIES = [
  {
    name: 'FMCG & Retail',
    desc: 'High-velocity FEFO shelf rotation and multi-city carton dispatch.',
    icon: ShoppingBag,
    tone: 'text-[#C99A45]',
    bg: 'bg-[#FBF0D9]',
  },
  {
    name: 'Food & Cold Chain',
    desc: 'Batch-lot expiry alerts with strict zone temperature tracking.',
    icon: Utensils,
    tone: 'text-[#829779]',
    bg: 'bg-[#E7F0E4]',
  },
  {
    name: 'Electronics & Tech',
    desc: 'Serialized SKU tracking across secure high-bay rack bins.',
    icon: Cpu,
    tone: 'text-[#4D8B86]',
    bg: 'bg-[#E6F1F0]',
  },
  {
    name: 'Apparel & D2C',
    desc: 'Fast conveyor pick-pack-seal workflows for peak order surges.',
    icon: PackageCheck,
    tone: 'text-[#C99A45]',
    bg: 'bg-[#FBF0D9]',
  },
  {
    name: 'Industrial & 3PL',
    desc: 'Multi-tenant pallet billing, dock staging, and audit compliance.',
    icon: Warehouse,
    tone: 'text-[#4D8B86]',
    bg: 'bg-[#E6F1F0]',
  },
];

export const DIFFERENTIATORS = [
  {
    title: 'Dedicated Tenant Isolation & Onboarding',
    body: 'Every warehouse owner gets a strictly isolated cloud workspace with guided setup, custom domain/team configuration, and zero cross-tenant leakage.',
  },
  {
    title: 'Real-Time Zone, Rack & Bin Technology',
    body: 'Map your physical warehouse floor down to Zone → Rack → Shelf → Bin with instant capacity telemetry and barcode verification.',
  },
  {
    title: 'Zero Hidden Hardware or Server Fees',
    body: '100% browser-based SaaS. No local database servers, no manual patches, and predictable monthly pricing starting at ₹4,999/mo.',
  },
  {
    title: 'Your Fulfilment, Your Role Rules',
    body: 'Define custom employee roles and per-module permissions for Warehouse Managers, Inventory Leads, Floor Operators, and Auditors.',
  },
  {
    title: '24/7 Proactive SaaS Software Support',
    body: 'Built-in support ticketing, live SSE event monitoring, and dedicated engineering assistance whenever your floor operations scale.',
  },
];

export const SOLUTIONS = [
  {
    title: 'Multi-Warehouse Operations',
    desc: 'Operate multiple regional hubs under one owner portal with real-time inter-warehouse transfers and unified capacity visibility.',
    icon: Warehouse,
    tone: 'text-[#C99A45]',
    bg: 'bg-[#FBF0D9]',
  },
  {
    title: 'B2B & DTC Order Fulfilment',
    desc: 'Lock stock atomically upon order confirmation and guide floor operators cleanly from bin picking to conveyor packing.',
    icon: Boxes,
    tone: 'text-[#4D8B86]',
    bg: 'bg-[#E6F1F0]',
  },
  {
    title: 'Procurement, Dispatch & Audit',
    desc: 'Connect supplier POs, GRN receiving, 9-stage shipment tracking, and read-only compliance audits on one immutable ledger.',
    icon: Truck,
    tone: 'text-[#829779]',
    bg: 'bg-[#E7F0E4]',
  },
];

export const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Submit & Setup',
    desc: 'Register your warehouse business and map hubs, zones, racks, and staff roles.',
    icon: ClipboardCheck,
  },
  {
    step: '02',
    title: 'Inventory Sync',
    desc: 'Receive GRNs, assign bins, and track on-hand vs. reserved stock live.',
    icon: Boxes,
  },
  {
    step: '03',
    title: 'Order Fulfilment',
    desc: 'Reserve stock atomically with zero oversells as B2B and DTC orders arrive.',
    icon: Layers,
  },
  {
    step: '04',
    title: 'Pick, Pack, Ship',
    desc: 'Seal boxes on packing lines, stage dock pallets, and track dispatch SLAs.',
    icon: Truck,
  },
];

export const PAIN_POINTS = [
  {
    question: 'I never want spreadsheet stock mismatches across hubs again',
    cta: 'Submit Onboarding',
    path: '/register',
  },
  {
    question: 'My team lacks clear role-based permissions and audit logs',
    cta: 'Explore Modules',
    path: '/modules',
  },
  {
    question: 'I need real-time rack, bin, and packing line visibility',
    cta: 'See Pricing Plans',
    path: '/pricing',
  },
  {
    question: 'I want a complete cloud SaaS with 24/7 software support',
    cta: 'Compare Tools',
    path: '/compare',
  },
];

export const REVIEWS = [
  {
    quote:
      'Moving our three regional warehouses onto WareFlow eliminated manual stock sheets and cut daily dispatch turnaround in half.',
    author: 'Rohan Malhotra',
    company: 'ABC Logistics · Warehouse Owner',
  },
  {
    quote:
      'Rack-to-bin visibility and atomic order reservations mean our packing lines never stall waiting on phantom inventory.',
    author: 'Priya Nair',
    company: 'Global Distributors · Operations Lead',
  },
  {
    quote:
      'Independent auditor access and immutable movement logs made our quarterly compliance verification effortless.',
    author: 'Vikram Deshmukh',
    company: 'Metro 3PL Hubs · Compliance Head',
  },
];

export const COMPARISON_WAREFLOW = [
  'Launch warehouse hubs in under 5 minutes',
  'Real-time Zone → Rack → Bin & packing tracking',
  'Atomic stock locks with zero overselling',
  'Dedicated Owner, Manager, Inventory & Auditor portals',
  '24/7 SaaS software support & automatic updates',
];

export const COMPARISON_LEGACY = [
  '3–6 month setups or fragile spreadsheets',
  'Blind spots between receiving, racks, and dispatch',
  'Frequent manual count discrepancies',
  'Shared logins with no module-level RBAC',
  'Expensive local servers & paid maintenance contracts',
];

export const VIDEO_CHAPTERS = [
  { label: '01 Storage Racks', time: 0.2 },
  { label: '02 Packing Goods', time: 3.7 },
  { label: '03 Pallet Putaway', time: 7.2 },
  { label: '04 Outbound Bay', time: 10.7 },
];

export const MINI_BARS = [
  68, 82, 74, 92, 86, 95, 78, 88, 91, 84, 96, 90, 85, 93, 89, 97, 92, 94,
];

export const USER_ROLES = [
  {
    role: 'Warehouse Owner',
    scope: 'Multi-Hub Control',
    desc: 'Oversee all hubs, billing, staff roles, and live operational KPIs from one executive portal.',
    icon: Building2,
  },
  {
    role: 'Warehouse Manager',
    scope: 'Shift & Dispatch',
    desc: 'Coordinate inbound receiving, floor tasks, packing queues, and outbound SLA targets.',
    icon: Briefcase,
  },
  {
    role: 'Inventory Manager',
    scope: 'Stock & Bins',
    desc: 'Manage Zone → Rack → Shelf → Bin capacity, stock reconciliations, and FEFO alerts.',
    icon: Boxes,
  },
  {
    role: 'Warehouse Operator',
    scope: 'Floor Execution',
    desc: 'Execute guided putaway, bin picking, packing, and dock staging with instant scans.',
    icon: Warehouse,
  },
  {
    role: 'Auditor',
    scope: 'Read-Only Compliance',
    desc: 'Verify immutable stock movements, cycle counts, and compliance logs with zero mutation risk.',
    icon: Eye,
  },
  {
    role: 'SaaS Super Admin',
    scope: 'Platform Governance',
    desc: 'Approve tenant onboarding, monitor system health, and enforce platform-wide SLAs.',
    icon: Shield,
  },
];

export const LANDING_FAQS = [
  {
    q: 'How fast can we launch our warehouse workspace?',
    a: 'Submit your business details in two quick steps. Once approved, your isolated tenant workspace, default roles, and hub templates are ready immediately.',
  },
  {
    q: 'Is our inventory data isolated from other tenants?',
    a: 'Yes. Every warehouse owner receives strict tenant-level isolation across stock ledgers, staff accounts, orders, and audit logs.',
  },
  {
    q: 'Can we manage multiple warehouses and custom staff roles?',
    a: 'Yes. Growth and Enterprise plans support multiple regional hubs and granular module-level role permissions for managers, operators, and auditors.',
  },
  {
    q: 'Do we need any on-premise servers or barcode hardware to start?',
    a: 'No. WareFlow runs 100% in the browser with real-time cloud sync, and works with standard desktop browsers or handheld scanners.',
  },
  {
    q: 'What happens after we submit the registration form?',
    a: 'Your onboarding request enters the Super Admin verification queue. As soon as it is approved, you receive access to your Warehouse Owner portal.',
  },
];
