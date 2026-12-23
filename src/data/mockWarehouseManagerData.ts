import type {
  WmActivityEntry,
  WmDamageRecord,
  WmInwardShipment,
  WmNotification,
  WmOutwardOrder,
  WmStorageBin,
  WmTaskItem,
  WmTransferRequest,
  WmVerificationSession,
} from '../types/warehouseManager';

export const INITIAL_WM_BINS: WmStorageBin[] = [];
export const INITIAL_WM_INWARD: WmInwardShipment[] = [];
export const INITIAL_WM_OUTWARD: WmOutwardOrder[] = [];
export const INITIAL_WM_TRANSFERS: WmTransferRequest[] = [];
export const INITIAL_WM_TASKS: WmTaskItem[] = [];
export const INITIAL_WM_VERIFICATIONS: WmVerificationSession[] = [];
export const INITIAL_WM_DAMAGES: WmDamageRecord[] = [];
export const INITIAL_WM_NOTIFICATIONS: WmNotification[] = [];
export const INITIAL_WM_ACTIVITIES: WmActivityEntry[] = [];
