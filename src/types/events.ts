export type WarehouseEventType =
  | 'STOCK_RECEIVED'
  | 'STOCK_ADJUSTED'
  | 'STOCK_DAMAGED'
  | 'STOCK_RETURNED'
  | 'STOCK_TRANSFERRED';

export type EventProcessingStatus =
  | 'Received'
  | 'Validating'
  | 'Pending'
  | 'Processing'
  | 'Processed'
  | 'Duplicate'
  | 'Failed'
  | 'Waiting for Previous Event'
  | 'Dead Letter';

export interface EventProcessingStep {
  id: string;
  stage:
    | 'Event received'
    | 'Signature validation'
    | 'Duplicate check'
    | 'Sequence validation'
    | 'Processing started'
    | 'Processing completed'
    | 'Processing failed';
  status: 'completed' | 'failed' | 'skipped' | 'waiting';
  description: string;
  timestamp: string;
}

export interface WarehouseEventRecord {
  id: string;
  warehouseId: string;
  warehouseCode: string;
  eventType: WarehouseEventType;
  sequenceNumber: number;
  productId: string;
  sku: string;
  quantity: number;
  receivedAt: string;
  receivedDateIso: string;
  processedAt?: string;
  status: EventProcessingStatus;
  retryCount: number;
  payload: Record<string, unknown>;
  history: EventProcessingStep[];
}

export interface WarehouseSequenceState {
  warehouseId: string;
  warehouseCode: string;
  warehouseName: string;
  lastProcessedSeq: number;
  latestIncomingSeq: number;
  missingSequences: number[];
  gapDetectedAt?: string;
  resolutionStatus: 'In Sync' | 'Gap Detected' | 'Resolved';
}
