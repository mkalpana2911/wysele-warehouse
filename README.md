# WareFlow — Multi-Tenant Warehouse Management SaaS

A full-stack, multi-tenant **Warehouse Management System (WMS) SaaS** built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript**, **Tailwind CSS 4**, **Express 5**, **Prisma ORM + PostgreSQL** (with local JSON fallback), and **Node.js built-in SQLite (`node:sqlite` WAL)** for real-time operational event processing and acceptance testing.

---

## 1. Project Overview

**WareFlow** provides a unified multi-tenant cloud platform for logistics companies and warehouse operators to onboard dedicated workspaces, configure multi-warehouse storage hierarchies, manage role-based warehouse staff, track stock movements and batch/serial inventory, execute floor operations (receiving, putaway, picking, packing, dispatch, cycle counting), and run independent audit & compliance reviews.

Every tenant workspace operates in strict tenant and warehouse isolation backed by JWT authentication, `httpOnly` cookie sessions (`wf_session`), `scrypt` password hashing, transactional inventory updates, and automated SMTP notifications.

---

## 2. Problem Statement

Traditional warehouse operations often rely on disconnected spreadsheets, fragmented legacy ERPs, and manual approvals across teams:
- Lack of tenant-level and warehouse-level isolation across distributed regional hubs.
- Delayed visibility between Warehouse Owners, Managers, Inventory Controllers, Floor Operators, and Auditors.
- Overselling and inventory drift caused by unvalidated manual stock edits rather than atomic reservation and ledger-backed movements.
- Manual onboarding, paper-based vendor/staff invitations, and disconnected compliance tracking without linked evidence or corrective action verification.

---

## 3. Objectives

1. **Multi-Tenant Onboarding & Governance**: Provide self-service company registration, Razorpay subscription checkout, Super Admin approval, digital service agreement tracking, and automated email notifications.
2. **Strict Role-Based Access Control (RBAC)**: Enforce backend authorization across SaaS Super Admin, Warehouse Owner, Warehouse Manager, Inventory Manager, Warehouse Operator, and Auditor roles.
3. **End-to-End Operational Continuity**: Connect Purchase Orders, Goods Receiving (GRN), Putaway, Bin/Rack allocation, Sales Orders, Picking, Packing, Dispatch, and Stock Ledger updates across modules.
4. **Independent Audit & Compliance Verification**: Enable read-only operational inspection alongside full management of Audit Sessions, Discrepancies, Audit Findings, Evidence Files, Corrective Actions, Compliance Scoring, and PDF/Excel/CSV reporting.
5. **Real-Time Operational & Ledger Reliability**: Support an Express + SQLite WAL operational API with Server-Sent Events (SSE), outbox event publishing, and idempotent stock reservation checks verified by an automated acceptance test suite.

---

## 4. Key Features

- **Public Marketing & Onboarding Flow**: Landing pages (`/`, `/about`, `/modules`, `/pricing`, `/compare`), two-step Warehouse Owner registration (`/register`), common portal login (`/login`), and token-validated employee invitation activation (`/activate-invite`).
- **SaaS Admin Control Tower**: Tenant approval/rejection workflow, subscription plan & payment management, gate passes, announcements, support tickets, role permission matrix, audit logs, and platform settings.
- **Warehouse Owner Workspace**: Multi-warehouse overview, Employee & Role management with email invitations and retry delivery, Suppliers, Purchase Requests/Orders/Returns, Sales Orders, Shipments, Invoices, Attendance/Shifts/Leaves, Expenses, and ERP reports.
- **Warehouse Manager Operations**: Warehouse overview, live inventory monitoring, inward & outward queues, storage bin assignments, inter-warehouse transfer approvals, floor task assignment, stock verification approvals, and damage tracking.
- **Inventory Management Suite**: Product catalogue, categories/subcategories, SKU & barcode views, stock overview, stock inward/outward, transfers, authorized adjustments, storage locations, batches & serials, physical stock counting, low-stock alerts, damaged/expired stock, and movement history.
- **Warehouse Operator Floor Portal**: Assigned task management, PO receiving with barcode verification, putaway & bin assignment, order picking & packing, internal bin transfers, physical stock counting, and shift clock-in/clock-out.
- **Auditor & Compliance Portal**: Audit scheduling & calendar, read-only Inventory/Movement/Purchase/Order inspection, Audit Findings management (with severity, status history, manager assignment, and discrepancy/movement links), secure Evidence Upload/Preview/Download/Delete (`PDF`, `JPG`, `PNG`, `XLSX`, `DOCX`), Corrective Action tracking with proof upload & approval/rejection auto-resolving findings, Compliance Overview analytics, and PDF/Excel/CSV report exports.
- **Unified Global UX**: Fixed full-height (`100vh`) left sidebar with independent scrolling across all portals, top-right Profile switcher, and a floating **All Notifications** pop-up card across every login.
- **Email & Payment Integrations**: Branded HTML email notifications via Nodemailer (`SMTP`) / Resend fallback, plus Razorpay order creation, HMAC signature verification, and webhook processing.

---

## 5. User Roles

| Role | Access Scope & Primary Responsibilities |
| :--- | :--- |
| **SaaS Super Admin** | Platform-wide tenant approvals/rejections, subscription plans, payments, broadcasts, support tickets, and platform configuration. |
| **Warehouse Owner** | Full tenant scope across all owned warehouses: employee invitations, roles/permissions, suppliers, procurement, sales orders, invoicing, expenses, and analytics. |
| **Warehouse Manager** | Assigned warehouse operations: inward/outward coordination, task assignment to operators, bin allocation, transfer & discrepancy approvals. |
| **Inventory Manager** | Product master, categories, SKU/barcodes, opening stock, inward/outward receipts, adjustments, batches/serials, cycle counts, and low-stock monitoring. |
| **Warehouse Operator** | Scoped strictly to assigned warehouse & tasks: receiving, putaway, picking, packing, bin transfers, physical counting, and shift attendance. |
| **Auditor** | Read-only operational scope across assigned warehouse(s); manages audit sessions, discrepancies, findings, evidence files, corrective actions, compliance tracking, and reports. |

> Note: Public customer self-registration (`/register/customer`) and Customer Portal login have been disabled/removed (`403`) in the active SaaS application; legacy `src/components/customer/*` source files remain unused in the repository, while Warehouse Owners continue to manage B2B customer accounts and sales orders internally inside the Owner ERP module.

---

## 6. Technology Stack

All package versions below are verified directly against `package.json`:

### Frontend
- **Next.js** `16.5.3` — App Router (`src/app`) and Turbopack
- **React** `19.3.1` & **React DOM** `19.3.1`
- **TypeScript** `7.0.2`
- **Tailwind CSS** `4.3.5` (`@tailwindcss/postcss`, `@tailwindcss/vite`)
- **TanStack React Query** `5.108.8`
- **Lucide React** `1.94.0`
- **Framer Motion** `15.0.3`
- **Recharts** `3.11.3`

### Backend
- **Next.js Route Handlers** (`16.5.3`) — SaaS & Razorpay APIs running on port `3000`
- **Express** `5.3.0` (`cors` `2.8.6`) — Operational inventory/order/event API and Server-Sent Events (SSE) service running on port `8080`
- **Node.js** with **TypeScript** / **tsx** `4.23.16`

### Authentication & Security
- **Custom HS256 JWT Authentication** (`src/lib/jwtAuth.ts`, HMAC-SHA256 via `node:crypto`)
- **`httpOnly` Cookie Sessions** (`wf_session`, 12-hour TTL) + agreement signing & single-use employee invitation tokens
- **Password Hashing** with Node.js `crypto.scryptSync` and timing-safe verification (`src/lib/passwordHash.ts`)
- **Rate Limiting & Payload Sanitization** (`src/lib/securityGuard.ts`)

### Email & Payment Integrations
- **Nodemailer** `10.6.10` — SMTP email delivery (`src/lib/emailService.ts`) with branded HTML templates (`src/lib/emailTemplates.ts`) and optional `RESEND_API_KEY` API fallback
- **Razorpay** — Server-side order creation (`/api/payments/razorpay/order`), signature verification (`/api/payments/razorpay/verify`), and webhook verification (`/api/payments/razorpay/webhook`)

### Database & Persistence
- **Prisma ORM** `6.19.3` (`prisma`, `@prisma/client`)
- **PostgreSQL** — Primary SaaS database configured in `prisma/schema.prisma` (`DATABASE_URL`)
- **JSON File Fallback** — `.wareflow-db.json` managed via `src/lib/saasRepository.ts` when PostgreSQL is unavailable or unseeded
- **Node.js Built-in SQLite (`node:sqlite` `DatabaseSync` in WAL mode)** — Database for the separate Express operational/SSE service (`server/db/database.ts`, `./data/stockflow.db`) and Vitest in-memory acceptance tests

### Tooling & Testing
- **Oxlint** `1.97.0` (`npm run lint`)
- **Vitest** `5.1.2` (`npm test`)
- **Vite** `8.4.3` / `@vitejs/plugin-react` `6.3.1`

---

## 7. System Architecture

```text
+-------------------------------------------------------------------+
|                   Browser Client (React 19 UI)                    |
|   Landing / Onboarding / Login / 6 Role Portals (Port 3000)       |
+--------------------------+-----------------------+----------------+
                           |                       |
      /api/saas/*          |                       | /api/health, /api/orders,
      /api/payments/*      |                       | /api/inventory, /api/events/stream
                           v                       | (Next.js rewrites in next.config.ts)
+------------------------------------------+       |
|  Next.js Route Handlers (Port 3000)      |       |
|  - Auth, Tenants, Employees, Workspace   |       v
|  - Owner ERP, Operator, Auditor Evidence |  +---------------------------------------+
|  - Nodemailer SMTP & Razorpay Webhooks   |  | Express 5 API & SSE Server (Port 8080)|
+--------------------+---------------------+  | - Inventory, Orders, Shipments        |
                     |                        | - Warehouse Events, Reconciliations   |
                     v                        | - Background Worker & SSE Broker      |
+------------------------------------------+  +-------------------+-------------------+
| saasRepository.ts                        |                      |
| - Primary: Prisma Client -> PostgreSQL   |                      v
| - Fallback: .wareflow-db.json (local)    |  +---------------------------------------+
+------------------------------------------+  | SQLite WAL via node:sqlite            |
                                              | (data/stockflow.db or :memory: tests) |
                                              +---------------------------------------+
```

### How Components Communicate
1. **Unified Entry (`scripts/dev-all.mjs`)**: `npm run dev` spawns both the Next.js server (`next dev --port 3000`) and the Express backend (`tsx server/index.ts`, `PORT=8080`).
2. **SaaS API Calls**: Browser requests to `/api/saas/*` and `/api/payments/razorpay/*` are handled directly by Next.js App Router route handlers (`src/app/api/`), authenticated via the `wf_session` cookie or Bearer JWT, and persisted through `src/lib/saasRepository.ts`.
3. **Proxied Operational & SSE Calls**: Requests to `/api/health`, `/api/inventory*`, `/api/orders*`, `/api/reservations*`, `/api/shipments*`, `/api/warehouse-events*`, `/api/reconciliations*`, `/api/events/stream`, `/api/audit-entries*`, `/api/outbox*`, and `/api/admin/*` are rewritten by `next.config.ts` to `BACKEND_API_URL` (default `http://127.0.0.1:8080`).
4. **Local File Storage**: Auditor evidence attachments uploaded via `POST /api/saas/auditor/evidence` are written on disk under `storage/auditor-evidence/<tenantId>/` with metadata stored in the workspace repository.

---

## 8. Application Workflows

1. **Company Onboarding & Warehouse Approval**:
   - Owner registers at `/register` (with plan selection & optional Razorpay payment) -> `POST /api/saas/tenants` creates a `Pending Approval` tenant + owner employee -> Confirmation email sent to Owner and notice sent to Super Admin -> Super Admin approves (`PATCH /api/saas/tenants/[tenantId]`) -> Tenant/Owner becomes active and approval email with sign-in link is dispatched.
2. **Employee Invitation & Activation**:
   - Warehouse Owner creates an employee (`POST /api/saas/employees`) -> Generates a SHA-256 hashed 72-hour invite token (`inviteTokenHash`) -> Sends invitation email containing `/activate-invite?token=...` -> Employee sets password (`POST /api/saas/employees/activate`) -> Logs in via `/login` and is routed to their assigned role & warehouse portal.
3. **Procurement, Receiving & Putaway**:
   - Inventory Manager / Owner creates products & categories -> PO is scheduled (`recordInwardPo`) -> Warehouse Operator verifies barcodes, reports shortages/damage (`POST /api/saas/operator`) -> Confirms putaway into rack/bin locations -> Stock balances and `inventoryTransactions` ledger update automatically across portals.
4. **Order Fulfilment & Dispatch**:
   - Sales order enters outbound queue -> Warehouse Operator executes picking & packing (`updateOutboundLine` / `markReadyForDispatch`) -> Warehouse Manager verifies dispatch -> Stock is deducted via transaction ledger and shipment records update.
5. **Audit, Findings, Evidence & Corrective Actions**:
   - Auditor reviews inventory counts, movements, POs, and orders in read-only mode -> Flags inventory discrepancies (`recordAuditDiscrepancy`) for Manager approval (never directly altering stock) -> Logs Audit Findings (`createAuditFinding`), uploads Evidence (`POST /api/saas/auditor/evidence`), assigns Corrective Actions (`createCorrectiveAction`) -> Assignee submits completion proof (`updateCorrectiveAction`) -> Auditor approves/rejects resolution, automatically updating the linked finding to `Resolved` or `Under Review`, recalculating Compliance scores and Analytics.

---

## 9. Database Architecture

WareFlow maintains two purpose-built persistence layers:

### A. Primary SaaS Database (`Prisma ORM 6.19.3 + PostgreSQL`)
Defined in `prisma/schema.prisma` (`provider = "postgresql"`, `DATABASE_URL`):
- `Tenant`: Registered companies, subscription plan, approval status, and email delivery statuses.
- `TenantWarehouse`: Regional warehouses linked to `Tenant`.
- `TenantRole`: Custom and system RBAC permission matrices (`Json`) per tenant.
- `TenantEmployee`: Staff accounts, `scrypt` password hashes, assigned warehouse IDs, and invitation token hashes/statuses.
- `TenantInventory`: Per-warehouse SKU balances (`onHand`, `reserved`, `reorderLevel`, `unitPrice`).
- `TenantTask`: Floor operational tasks assigned per warehouse and employee.
- `TenantAuditLog`: Immutable tenant audit trail.
- `SupportTicket` & `SystemAnnouncement`: Platform support and broadcast records.
- `CustomerAccount`, `ErpSupplier`, `TenantWorkspaceDocument`, and `SaasPlatformConfig`: Additional SaaS schema models.

**Repository & JSON Fallback (`src/lib/saasRepository.ts`)**:
- `loadSaasState()` attempts to query PostgreSQL via Prisma (`tryPostgresState()`); if PostgreSQL is unreachable or empty, it reads from `.wareflow-db.json` (`source: 'local-store'`).
- `mutateSaasState()` writes `.wareflow-db.json` and executes a Prisma `$transaction` across the core PostgreSQL tables (catching and logging DB errors if PostgreSQL is offline).
- *Note*: Extended workspace collections (such as `categories`, `products`, `operatorBins`, `operatorInboundDeliveries`, `operatorOutboundOrders`, `inventoryTransactions`, `auditSessions`, `auditFindings`, `auditEvidence`, `auditCorrectiveActions`, `auditReports`, and `ownerErp`) currently persist cleanly in `.wareflow-db.json` (`local-store`) when running in fallback mode, while `tryPostgresState()` / `mutateSaasState()` sync the core 9 Prisma tables plus `CustomerAccount` and `SaasPlatformConfig`.

### B. Operational & Acceptance-Test Database (`Node.js Built-in SQLite WAL`)
Defined in `server/db/database.ts` and `server/db/migrations/001_init.sql` (used exclusively by the Express operational/SSE service on port `8080` and Vitest acceptance tests, **not** as the primary SaaS database):
- Runs `node:sqlite` (`DatabaseSync`) with `PRAGMA journal_mode = WAL;`, `PRAGMA foreign_keys = ON;`, and `PRAGMA busy_timeout = 5000;`.
- Persists `warehouses`, `skus`, `users`, `stock_balances`, `stock_movements`, `orders`, `order_items`, `reservations`, `shipments`, `warehouse_events`, `reconciliations`, `event_outbox`, `audit_entries`, and `idempotency_keys` in `./data/stockflow.db` (or `:memory:` during `npm test`).

---

## 10. Project Folder Structure

```text
wysele-warehouse/
├── prisma/
│   └── schema.prisma                # PostgreSQL Prisma models for SaaS entities
├── public/                          # Static images, product icons, SVG patterns, hero video
├── scripts/
│   └── dev-all.mjs                  # Starts Express (8080) & Next.js (3000) concurrently
├── server/
│   ├── app.ts                       # Express 5 REST + SSE endpoints & RBAC middleware
│   ├── index.ts                     # Operational server bootstrap + 2s background worker
│   ├── db/
│   │   ├── database.ts              # node:sqlite DatabaseSync (WAL) & migration runner
│   │   ├── seed.ts                  # Operational demo seeding for Express/SQLite
│   │   └── migrations/001_init.sql  # SQLite operational & outbox schema
│   ├── lib/                         # Server clock, security tokens, SSE broker
│   ├── scripts/                     # Express operational utility scripts
│   └── services/                    # Audit, inventory, order, reconciliation, shipment, worker services
├── src/
│   ├── App.tsx                      # Client route shell & session bootstrap
│   ├── api/                         # Client API fetch wrapper & operational hooks
│   ├── app/
│   │   ├── layout.tsx               # Next.js root layout
│   │   ├── [[...slug]]/page.tsx     # Catch-all App Router entry rendering App
│   │   └── api/
│   │       ├── payments/razorpay/   # order, verify, and webhook route handlers
│   │       └── saas/                # SaaS auth, admin, tenants, employees, workspace, operator, auditor APIs
│   ├── components/                  # Role portals (super-admin, warehouse-owner, warehouse-manager,
│   │                                # inventory-wms, warehouse-operator, auditor), landing, auth, erp, layout
│   ├── config/                      # Role navigation & path guards
│   ├── data/                        # Demo auth config & static lookup data
│   ├── hooks/                       # React Query workspace & ERP sync hooks
│   ├── lib/                         # Prisma client, saasRepository, JWT, scrypt, emailService, Razorpay, seeders
│   ├── services/                    # Export/calculation helpers (auditorService, erpModulesService)
│   ├── types/                       # TypeScript domain models
│   └── utils/                       # Workspace adapters, billing calculator, validation helpers
├── tests/
│   └── acceptance.test.ts           # INV-01..INV-12 distributed inventory & concurrency tests (Vitest)
├── docs/                            # Additional architecture, API contract, and test report docs
├── .env.example                     # Sample environment variable template
├── next.config.ts                   # Next.js config & Express API rewrite rules
└── package.json                     # Dependencies and npm scripts
```

---

## 11. Installation and Setup

### Prerequisites
- **Node.js** (v22.5+ recommended for built-in `node:sqlite` support used by `server/db/database.ts`)
- **npm**
- **PostgreSQL** (optional for full Postgres persistence; if stopped/unconfigured, `saasRepository.ts` falls back to `.wareflow-db.json`)

### 1. Clone the Repository
```bash
git clone https://github.com/mkalpana2911/wysele-warehouse.git
cd wysele-warehouse
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your local values:
```bash
cp .env.example .env
```

### 4. Generate Prisma Client & Push Database Schema
Ensure PostgreSQL is running and `DATABASE_URL` in `.env` is valid, then run:
```bash
npm run db:generate
npm run db:push
```

### 5. Start the Development Environment
Runs both the **Express operational/SSE server** (port `8080`) and **Next.js frontend + SaaS API** (port `3000`) concurrently via `scripts/dev-all.mjs`:
```bash
npm run dev
```

Or run them individually:
```bash
npm run dev:server   # Express operational API & SSE server (tsx server/index.ts)
npm run dev:client   # Next.js App Router frontend & SaaS API (port 3000)
```

### 6. Lint, Test, and Production Build
```bash
npm test             # Run Vitest acceptance matrix (vitest run)
npm run lint         # Run static analysis (oxlint src server)
npx tsc --noEmit     # TypeScript typecheck
npm run build        # Build Next.js for production
npm start            # Start production Next.js server on port 3000
```

---

## 12. Environment Configuration

Reference [`.env.example`](.env.example) (which defines the 12 core template variables below) and additional optional/runtime environment lookups across source files (never commit `.env` or real secrets):

| Variable | Purpose |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string for Prisma (`postgresql://user:pass@localhost:5432/wareflow?schema=public`) |
| `JWT_SECRET` | Strong secret for signing HS256 `wf_session` SaaS JWTs (dev fallback derived from `cwd` if unset) |
| `NEXT_PUBLIC_APP_URL` | Public frontend base URL used in activation/login links (default `http://localhost:3000`) |
| `FRONTEND_URL` / `BACKEND_URL` | Optional overrides for email link resolution (`src/lib/emailService.ts`) |
| `BACKEND_API_URL` | Express rewrite target in `next.config.ts` (default `http://127.0.0.1:8080`) |
| `PORT` | Express operational server port (overridden to `8080` by `scripts/dev-all.mjs`) |
| `DB_PATH` | SQLite database file path for Express (`./data/stockflow.db` by default) |
| `AUTH_SECRET` | Signing key for Express operational tokens (`server/lib/security.ts`) |
| `WAREHOUSE_WEBHOOK_SECRET` | HMAC-SHA256 secret for `X-Warehouse-Signature` verification on `POST /api/warehouse-events` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | SMTP server configuration for Nodemailer (`SMTP_PASS`, `SMTP_SECURE`, `SMTP_TLS_REJECT_UNAUTHORIZED` also supported) |
| `MAIL_FROM` | Sender header (`SMTP_FROM`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` also supported) |
| `SUPER_ADMIN_EMAIL` / `ADMIN_EMAIL` | Destination email for Super Admin new-registration notices |
| `RESEND_API_KEY` | Optional Resend API key fallback for transactional email |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Server-side Razorpay API credentials for subscription checkout |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook signature secret for `POST /api/payments/razorpay/webhook` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Client-side Razorpay Checkout key ID |

---

## 13. API Overview

### A. Next.js SaaS & Payment Route Handlers (`http://localhost:3000`)

- **Authentication & Profile** (`src/app/api/saas/auth/`)
  - `POST /api/saas/auth/login` — Authenticates Super Admin, Warehouse Owners, and Employees; enforces tenant approval/signature/status checks and sets `wf_session` cookie.
  - `POST /api/saas/auth/logout` — Clears session cookie.
  - `GET / PATCH /api/saas/auth/profile` — Reads and updates authenticated user profile.
  - `POST /api/saas/auth/change-password` — Verifies current `scrypt` password and saves new password hash.
  - `POST /api/saas/auth/register-customer` — Disabled (`403`).
- **Tenant Onboarding & Governance** (`src/app/api/saas/tenants/`)
  - `GET / POST /api/saas/tenants` — Lists tenants (authenticated) or registers a new company/warehouse + owner and sends emails.
  - `PATCH /api/saas/tenants/[tenantId]` — Super Admin actions (`approve`, `status`, `plan`, `markPaid`, `sendAgreement`, `signAgreement`, `requestMissingDetails`, `resendOwnerActivation`, `editProfile`).
- **Workspace, Inventory, Operations & ERP** (`src/app/api/saas/`)
  - `GET /api/saas/bootstrap` — Returns role-scoped tenant, warehouse, employee, inventory, task, and audit state.
  - `GET / POST /api/saas/workspace` — Shared tenant workspace queries and transactional mutations (`createCategory`, `saveProduct`, `adjustStock`, `recordInwardPo`, `recordOutwardOrder`, `createTransfer`, `assignTask`, `assignStockCount`, `createAuditSession`, `updateAuditSession`, `recordAuditDiscrepancy`, `resolveDiscrepancy`, `createAuditFinding`, `updateAuditFinding`, `createCorrectiveAction`, `updateCorrectiveAction`, `generateAuditReport`).
  - `GET / POST /api/saas/operator` — Operator floor execution (`updateTask`, `receiveInboundDelivery`, `completePutaway`, `updateOutboundLine`, `completePacking`, `markReadyForDispatch`, `confirmTransfer`, `submitStockCount`, `clockIn`, `clockOut`, etc.).
  - `GET / PUT /api/saas/owner-erp` — Namespaced persistence for `ownerErp`, `inventoryExtra`, `auditorExtra`, `managerExtra`.
  - `POST / PATCH /api/saas/employees`, `GET / POST /api/saas/employees/activate` — Staff creation, role/warehouse updates, email invitations, and token activation.
  - `POST /api/saas/warehouses`, `POST / PATCH /api/saas/roles`, `POST / PATCH /api/saas/inventory`, `POST / PATCH /api/saas/tasks`, `GET / POST / PATCH /api/saas/suppliers`, `POST / PUT /api/saas/support`, `GET / POST / PATCH /api/saas/gate-passes`, `GET / PUT /api/saas/admin/config`.
  - `GET / POST /api/saas/auditor/evidence` & `GET / DELETE /api/saas/auditor/evidence/[id]` — Multipart/JSON upload, tenant/warehouse-scoped inline preview, download, and deletion of evidence files.
- **Razorpay Payments** (`src/app/api/payments/razorpay/`)
  - `POST /api/payments/razorpay/order` — Creates Razorpay subscription order.
  - `POST /api/payments/razorpay/verify` — Verifies checkout HMAC-SHA256 signature and records payment.
  - `GET / POST /api/payments/razorpay/webhook` — Handles verified Razorpay webhook events.

### B. Express Operational & SSE Service (`http://localhost:8080`, proxied via `/api/*`)
Handled by `server/app.ts`:
- `GET /api/health` — Operational server health check.
- `POST /api/auth/login`, `GET /api/auth/me` — Express operational authentication.
- `GET /api/events/stream` — Server-Sent Events (SSE) real-time operational stream.
- `GET /api/warehouses`, `GET /api/skus`, `GET /api/inventory`, `GET /api/inventory/movements`, `POST /api/inventory/adjust`, `GET /api/inventory/replay` — Inventory balances, ledger movements, and movement replay verification.
- `GET / POST /api/orders`, `POST /api/orders/:id/cancel`, `GET /api/reservations` — All-or-nothing stock reservation orders and unshipped remainder cancellations.
- `GET / POST /api/shipments`, `GET / POST /api/warehouse-events` — Dispatch management and HMAC-signed warehouse webhook ingestion.
- `GET / POST /api/reconciliations`, `POST /api/reconciliations/:id/review` — Physical vs. ledger discrepancy submission and manager approval.
- `GET /api/audit-entries`, `GET /api/outbox`, and `POST /api/admin/*` — Outbox inspection, deterministic clock/fault controls, worker tick, and reset endpoints.

---

## 14. Testing & Code Quality

Implemented checks available in the repository:
- **Acceptance Test Matrix (`npm test` / `vitest run`)**: Executes `tests/acceptance.test.ts` covering **12 scenarios (`INV-01` through `INV-12`)** against an in-memory Express + SQLite instance (concurrency-safe reservations, multi-SKU atomic rejection, idempotency conflict `409`, warehouse allocation, partial shipment + cancellation release, out-of-order sequence deduplication, outbox crash recovery, reservation expiry vs. shipment race, reconciliation approval gating, RBAC isolation `403`, webhook signature verification `401`, and movement ledger replay). *(Last executed run in this environment passed `12/12` tests).*
- **Static Linting (`npm run lint`)**: Runs `oxlint src server`. *(Passes with `0` errors).*
- **TypeScript Verification (`npx tsc --noEmit`)**: Validates static types across frontend and backend routes. *(Passes with `0` errors).*
- **Prisma Schema Validation (`npx prisma validate`)**: Validates `prisma/schema.prisma`.

*(Note: Automated browser E2E tests such as Playwright/Cypress are not yet configured in the repository; UI workflows are verified manually in the browser and via unit/acceptance tests.)*

---

## 15. Security Features

- **JWT & `httpOnly` Cookie Sessions**: SaaS endpoints verify HS256 JWTs (`wf_session` cookie or Authorization Bearer token) and derive `tenantId` and allowed `warehouseId`s server-side rather than trusting client payloads.
- **Password Security**: All user passwords are salted and hashed with Node.js `crypto.scryptSync` (`scrypt$<salt>$<hash>`) using `timingSafeEqual`; password hashes and token hashes are stripped from bootstrap and employee API responses.
- **Single-Use Hashed Invitation Tokens**: Employee invitations store only SHA-256 `inviteTokenHash` with 72-hour expiration; tokens are invalidated immediately upon activation.
- **Role & Tenant Isolation**: Backend role guards prevent privilege escalation (e.g., Auditors cannot directly alter inventory balances; Operators cannot adjust unassigned warehouses or approve POs).
- **Cryptographic Webhook Verification & Rate Limiting**: Razorpay webhooks and Express warehouse events validate HMAC-SHA256 signatures (`timingSafeEqual`), and auth/payment/support routes apply IP rate limiting (`enforceRateLimit`).

---

## 16. Future Enhancements

- Complete PostgreSQL synchronization in `src/lib/saasRepository.ts` for all extended workspace tables (currently backed by `.wareflow-db.json` fallback alongside core Prisma models).
- Automated Playwright end-to-end UI regression suite across all 6 role portals.
- Cloud object storage adapter (S3 / GCS) for `auditor-evidence` attachments instead of local disk storage.
- Multi-currency tax rule engine and automated carrier webhook integrations.

---

## 17. Conclusion

**WareFlow** delivers a modular, role-isolated, multi-tenant Warehouse Management SaaS combining a responsive Next.js 16 operational interface, transaction-safe inventory & audit APIs, SMTP email onboarding workflows, Razorpay subscription checkout, and an Express + SQLite WAL event engine backed by automated acceptance verification.
