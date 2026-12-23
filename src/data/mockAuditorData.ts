import type {
  AuditObservation,
  AuditReportRecord,
  AuditSession,
  AuditorNotification,
  AuditorSupportTicket,
  CorrectiveActionRecord,
  DiscrepancyRecord,
  InventoryAuditItem,
  OrderAuditRecord,
  PurchaseAuditRecord,
  StockMovementAuditRecord,
  WarehouseInspectionRecord,
} from '../types/auditor';

export const INITIAL_AUDIT_SESSIONS: AuditSession[] = [];
export const INITIAL_INVENTORY_AUDITS: InventoryAuditItem[] = [];
export const INITIAL_MOVEMENT_AUDITS: StockMovementAuditRecord[] = [];
export const INITIAL_PURCHASE_AUDITS: PurchaseAuditRecord[] = [];
export const INITIAL_ORDER_AUDITS: OrderAuditRecord[] = [];
export const INITIAL_INSPECTIONS: WarehouseInspectionRecord[] = [];
export const INITIAL_DISCREPANCIES: DiscrepancyRecord[] = [];
export const INITIAL_OBSERVATIONS: AuditObservation[] = [];
export const INITIAL_CORRECTIVE_ACTIONS: CorrectiveActionRecord[] = [];
export const INITIAL_AUDITOR_NOTIFICATIONS: AuditorNotification[] = [];
export const INITIAL_AUDIT_REPORTS: AuditReportRecord[] = [];
export const INITIAL_AUDITOR_TICKETS: AuditorSupportTicket[] = [];
