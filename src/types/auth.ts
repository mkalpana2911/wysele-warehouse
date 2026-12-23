export type DemoAuthRole =
  | 'SaaS Super Admin'
  | 'Warehouse Owner'
  | 'Warehouse Manager'
  | 'Inventory Manager'
  | 'Admin'
  | 'Fulfilment Manager'
  | 'Warehouse Operator'
  | 'Auditor'
  | 'Customer';

export interface DemoSessionUser {
  id: string;
  name: string;
  email: string;
  role: DemoAuthRole;
  assignedWarehouseId: string | null;
  assignedWarehouseCode: string | null;
  assignedWarehouseIds?: string[];
  allWarehouses: boolean;
  tenantId?: string | null;
  tenantName?: string | null;
  roleId?: string | null;
}

export interface DemoAccountDefinition extends DemoSessionUser {
  password: string;
  description: string;
}
