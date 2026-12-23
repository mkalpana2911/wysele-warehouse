import type {
  InvAdjustmentRecord,
  InvBatchRecord,
  InvCategory,
  InvCountSession,
  InvDamagedExpiredRecord,
  InvInwardRecord,
  InvLocationNode,
  InvMovementEntry,
  InvNotification,
  InvOutwardRecord,
  InvProduct,
  InvSerialRecord,
  InvSettings,
  InvStockBalance,
  InvTransferRecord,
} from '../types/inventoryModule';

export const INITIAL_INV_CATEGORIES: InvCategory[] = [];
export const INITIAL_INV_PRODUCTS: InvProduct[] = [];
export const INITIAL_INV_BALANCES: InvStockBalance[] = [];
export const INITIAL_INV_INWARD: InvInwardRecord[] = [];
export const INITIAL_INV_OUTWARD: InvOutwardRecord[] = [];
export const INITIAL_INV_TRANSFERS: InvTransferRecord[] = [];
export const INITIAL_INV_ADJUSTMENTS: InvAdjustmentRecord[] = [];
export const INITIAL_INV_LOCATIONS: InvLocationNode[] = [];
export const INITIAL_INV_BATCHES: InvBatchRecord[] = [];
export const INITIAL_INV_SERIALS: InvSerialRecord[] = [];
export const INITIAL_INV_COUNTS: InvCountSession[] = [];
export const INITIAL_INV_DAMAGED_EXPIRED: InvDamagedExpiredRecord[] = [];
export const INITIAL_INV_MOVEMENTS: InvMovementEntry[] = [];
export const INITIAL_INV_NOTIFICATIONS: InvNotification[] = [];

export const INITIAL_INV_SETTINGS: InvSettings = {
  skuPrefix: 'SKU',
  barcodeFormat: 'CODE128',
  defaultUom: 'Units',
  enableBatchTracking: true,
  enableSerialTracking: true,
  enableExpiryFefo: true,
  valuationMethod: 'FEFO',
  allowNegativeStock: false,
  requireAdjustmentApproval: true,
};
