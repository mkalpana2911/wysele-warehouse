import type { TenantAccount, TenantWarehouse } from '../../types/saas';

export type GatePassStatus =
  | 'Pending Inspection'
  | 'Inside Yard'
  | 'Verified'
  | 'Exited'
  | 'Flagged';

export interface VehicleGatePass {
  id: string;
  tenantId: string;
  warehouseId: string;
  warehouseName: string;
  vehicleNumber: string;
  vehicleType: string;
  driverName: string;
  driverPhone: string;
  licenseNumber: string;
  purpose:
    | 'Inbound Receiving'
    | 'Outbound Dispatch'
    | 'Empty Return'
    | 'Service / Vendor';
  dockDoor: string;
  sealNumber: string;
  cargoSummary: string;
  entryTime: string;
  exitTime?: string;
  status: GatePassStatus;
  securityOfficer: string;
  checks: {
    idVerified: boolean;
    sealIntact: boolean;
    weightLogged: boolean;
    cctvCaptured: boolean;
  };
  flagReason?: string;
}

export function buildInitialGatePasses(
  _owner: TenantAccount,
  _warehouses: TenantWarehouse[]
): VehicleGatePass[] {
  return [];
}
