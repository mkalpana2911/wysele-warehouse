export type TenantStatus =
  | 'Active'
  | 'Pending Approval'
  | 'Suspended'
  | 'Rejected'
  | 'Inactive';

export type SubscriptionPlan = 'Starter' | 'Growth' | 'Enterprise';

export type SaasModuleKey =
  | 'overview'
  | 'warehouses'
  | 'inventory'
  | 'movements'
  | 'orders'
  | 'receiving'
  | 'picking'
  | 'shipments'
  | 'employees'
  | 'tasks'
  | 'reports'
  | 'audit'
  | 'settings';

export interface ModulePermissionActions {
  view: boolean;
  create: boolean;
  edit: boolean;
  approve: boolean;
  export: boolean;
}

export interface TenantRoleDefinition {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  isSystem: boolean;
  permissions: Record<SaasModuleKey, ModulePermissionActions>;
}

export interface TenantAccount {
  id: string;
  businessName: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  country: string;
  plan: SubscriptionPlan;
  monthlyPrice: number;
  status: TenantStatus;
  approvalStatus?: 'Pending Approval' | 'Approved' | 'Rejected';
  paymentStatus: 'Paid' | 'Pending' | 'Overdue' | 'Expired';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paidAt?: string;
  registeredAt: string;
  renewalDate: string;
  contractYears?: number;
  registrationNumber?: string;
  businessAddress?: string;
  statusReason?: string;
  agreementAccepted?: boolean;
  agreementAcceptedAt?: string;
  agreementVersion?: string;
  agreementStatus?: 'Pending Signature' | 'Sent to Owner' | 'Auto-Approved';
  agreementDocumentId?: string;
  agreementSentAt?: string;
  agreementSignerName?: string;
  agreementSignatureType?: 'drawn' | 'typed';
  agreementSignatureData?: string;
  agreementThumbData?: string;
  agreementVerificationHash?: string;
  adminSignerName?: string;
  adminSignatureData?: string;
  adminSignedAt?: string;
  addressProofType?: string;
  addressProofFileName?: string;
  addressProofDataUrl?: string;
  addressProofUploadedAt?: string;
  missingDetailsRequested?: boolean;
  missingDetailsMessage?: string;
  missingDetailsRequestedAt?: string;
  missingDetailsRequestedBy?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  approvedAt?: string;
  ownerActivationTokenHash?: string;
  ownerActivationExpiresAt?: string;
  ownerActivationStatus?: 'PENDING' | 'ACCEPTED' | 'EXPIRED';
  ownerActivatedAt?: string;
  registrationEmailStatus?: 'SENT' | 'FAILED';
  registrationEmailSentAt?: string;
  registrationEmailError?: string;
  adminNotificationStatus?: 'SENT' | 'FAILED';
  adminNotificationSentAt?: string;
  adminNotificationError?: string;
  decisionEmailStatus?: 'SENT' | 'FAILED';
  decisionEmailSentAt?: string;
  decisionEmailError?: string;
}

export interface TenantWarehouse {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  city: string;
  state: string;
  address: string;
  zonesCount: number;
  productCount: number;
  employeeCount: number;
  totalUnits: number;
  reservedUnits: number;
  lowStockCount: number;
  pendingOrdersCount: number;
  capacityUnits: number;
  status: 'Active' | 'Under Maintenance' | 'Inactive';
  registeredAt?: string;
  warehouseType?: string;
  purpose?: string;
  racksCount?: number;
  aislesCount?: number;
  binsCount?: number;
  dockDoors?: number;
  floorAreaSqFt?: number;
  temperatureControl?: string;
  storageTypes?: string[];
}

export interface TenantEmployee {
  id: string;
  tenantId: string;
  fullName: string;
  email: string;
  phone: string;
  roleId: string;
  roleName: string;
  passwordHash?: string;
  inviteTokenHash?: string;
  inviteExpiresAt?: string;
  invitedAt?: string;
  invitationStatus?: 'PENDING' | 'ACCEPTED' | 'EXPIRED';
  emailDeliveryStatus?: 'SENT' | 'FAILED';
  emailSentAt?: string;
  emailDeliveryError?: string;
  activatedAt?: string;
  assignedWarehouseIds: string[];
  allWarehouses: boolean;
  status: 'Active' | 'Inactive' | 'Invited';
  lastLogin: string;
  createdAt: string;
  department?: string;
  designation?: string;
  employmentType?: 'Full-Time' | 'Part-Time' | 'Contract' | 'Intern';
  joiningDate?: string;
  shiftPreference?: 'Morning Shift' | 'Afternoon Shift' | 'Night Shift' | 'Rotational';
  reportingManager?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  idProofType?: 'Aadhaar' | 'PAN' | 'Passport' | 'Driving License';
  idProofNumber?: string;
  notes?: string;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  companyName?: string;
  city?: string;
  passwordHash: string;
  status: 'Active' | 'Suspended' | 'Inactive';
  createdAt: string;
  lastLogin?: string;
}

export interface TenantInventoryItem {
  id: string;
  tenantId: string;
  warehouseId: string;
  sku: string;
  barcode?: string;
  name: string;
  category: string;
  description?: string;
  location: string;
  rackCode?: string;
  binCode?: string;
  batchNumber?: string;
  expiryDate?: string;
  onHand: number;
  reserved: number;
  reorderLevel: number;
  unitPrice: number;
}

export interface TenantTaskIssue {
  id: string;
  description: string;
  imageUrl?: string;
  severity: 'Low' | 'Medium' | 'High';
  reportedBy: string;
  reportedAt: string;
  status: 'Open' | 'Resolved';
}

export interface TenantTask {
  id: string;
  tenantId: string;
  warehouseId: string;
  title: string;
  description?: string;
  type:
    | 'Receiving'
    | 'Putaway'
    | 'Picking'
    | 'Packing'
    | 'Cycle Count'
    | 'Transfer'
    | 'Dispatch';
  assignedToId: string;
  assignedToName: string;
  assignedBy?: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Completed';
  progressPct?: number;
  dueDate: string;
  referenceId?: string;
  acceptedAt?: string;
  startedAt?: string;
  completedAt?: string;
  notes?: string;
  issueReports?: TenantTaskIssue[];
}

export interface TenantAuditRecord {
  id: string;
  tenantId: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  action: string;
  module: string;
  details: string;
  reason?: string;
}

export interface SaasSupportTicket {
  id: string;
  tenantId: string;
  businessName: string;
  subject: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
  message: string;
  reply?: string;
}

export interface SaasAnnouncement {
  id: string;
  title: string;
  audience: 'All Owners' | 'Enterprise' | 'Pending Owners';
  message: string;
  createdAt: string;
}

export interface TenantCategoryRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  name: string;
  code: string;
  description: string;
  subcategories: string[];
  isDemo?: boolean;
}

export interface TenantProductRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  subcategory?: string;
  description: string;
  uom: 'PCS' | 'BOX' | 'KG' | 'PALLET' | 'SET';
  reorderLevel: number;
  unitPrice: number;
  batchTracked: boolean;
  expiryTracked: boolean;
  batchNumber?: string;
  expiryDate?: string;
  rackCode: string;
  binCode: string;
  status: 'Active' | 'Discontinued';
  isDemo?: boolean;
  createdAt: string;
}

export interface TenantAuditSessionRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  title: string;
  auditType: string;
  warehouseName: string;
  scheduledDate: string;
  auditorName: string;
  status: 'Scheduled' | 'In Progress' | 'Completed';
  itemsChecked: number;
  totalItems: number;
  isDemo?: boolean;
}

export interface TenantDiscrepancyRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  sessionId?: string;
  sku: string;
  productName: string;
  systemQty: number;
  physicalQty: number;
  variance: number;
  reason: string;
  severity: 'Low' | 'Medium' | 'High';
  status: 'Submitted for Review' | 'Approved & Adjusted' | 'Rejected';
  reportedBy: string;
  reportedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  isDemo?: boolean;
}

export interface TenantAuditFindingRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  warehouseName?: string;
  sessionId?: string;
  title: string;
  category: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'Under Review' | 'Resolved' | 'Closed';
  description: string;
  recommendation?: string;
  assignedToId?: string;
  assignedToName?: string;
  linkedType?:
    | 'Inventory Discrepancy'
    | 'Stock Movement'
    | 'Damaged Product'
    | 'Compliance Violation'
    | 'Purchase Order'
    | 'General';
  linkedRef?: string;
  reportedBy: string;
  createdAt: string;
  updatedAt?: string;
  history?: Array<{
    timestamp: string;
    actor: string;
    event: string;
    note?: string;
  }>;
  isDemo?: boolean;
}

export interface TenantAuditEvidenceRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  fileName: string;
  storedFileName?: string;
  mimeType: string;
  fileType: 'PDF' | 'JPG' | 'PNG' | 'XLSX' | 'DOC';
  fileSizeKb: number;
  category:
    | 'Inventory Count'
    | 'Damaged Stock'
    | 'PO / GRN Document'
    | 'Compliance Photo'
    | 'Corrective Proof'
    | 'Other';
  linkedAuditId: string;
  linkedFindingId?: string;
  linkedActionId?: string;
  transactionRef: string;
  description: string;
  uploadedBy: string;
  uploadedByRole?: string;
  uploadedAt: string;
  isDemo?: boolean;
}

export interface TenantCorrectiveActionRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  warehouseName?: string;
  findingId: string;
  findingTitle?: string;
  title: string;
  description: string;
  department: string;
  assignedToId?: string;
  assignedOwner: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Overdue';
  reviewStatus?: 'Pending Review' | 'Approved' | 'Rejected';
  submittedExplanation: string;
  completionProofName?: string;
  completionProofEvidenceId?: string;
  submittedAt?: string;
  submittedBy?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  auditorComments: string[];
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  history?: Array<{
    timestamp: string;
    actor: string;
    event: string;
    note?: string;
  }>;
  isDemo?: boolean;
}

export interface TenantAuditReportRecord {
  id: string;
  tenantId: string;
  warehouseId: string;
  title: string;
  period: string;
  accuracyPct: number;
  totalDiscrepancies: number;
  generatedBy: string;
  generatedAt: string;
  summary: string;
}
