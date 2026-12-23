export type OwnerNavId =
  | 'dashboard'
  | 'business-profile'
  | 'warehouses'
  | 'employees-roles'
  | 'inventory'
  | 'purchases'
  | 'suppliers'
  | 'customers'
  | 'orders'
  | 'shipments'
  | 'finance'
  | 'invoices'
  | 'audit-compliance'
  | 'reports'
  | 'notifications'
  | 'activity-logs'
  | 'settings'
  | 'help-support'
  | 'profile';

export interface OwnerBusinessProfile {
  businessName: string;
  category: string;
  registrationNumber: string;
  gstNumber: string;
  email: string;
  phone: string;
  address: string;
  country: string;
  currency: 'INR' | 'USD';
  timezone: string;
  logoInitials: string;
  documents: Array<{ id: string; name: string; type: string; uploadedAt: string }>;
}

export interface OwnerExpenseEntry {
  id: string;
  category: 'Rent & Lease' | 'Utilities' | 'Transport & Freight' | 'Labor & Shifts' | 'Packaging' | 'Maintenance';
  description: string;
  warehouseName: string;
  amount: number;
  date: string;
}
