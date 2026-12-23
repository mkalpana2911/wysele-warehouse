'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../api/stockflowApi';
import type { ErpSupplier } from '../types/erpModules';
import type {
  InventoryTransactionRecord,
  OperatorBinLocation,
  OperatorInboundDelivery,
  OperatorNotification,
  OperatorOutboundOrder,
  OperatorStockCount,
  OperatorStockTransfer,
} from '../types/operator';
import type {
  CustomerAccount,
  TenantAuditEvidenceRecord,
  TenantAuditFindingRecord,
  TenantAuditRecord,
  TenantAuditReportRecord,
  TenantAuditSessionRecord,
  TenantCategoryRecord,
  TenantCorrectiveActionRecord,
  TenantDiscrepancyRecord,
  TenantEmployee,
  TenantInventoryItem,
  TenantProductRecord,
  TenantTask,
  TenantWarehouse,
} from '../types/saas';

export interface SharedWorkspaceData {
  ok: boolean;
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  categories: TenantCategoryRecord[];
  products: TenantProductRecord[];
  suppliers: ErpSupplier[];
  customers: CustomerAccount[];
  inventory: TenantInventoryItem[];
  bins: OperatorBinLocation[];
  inboundDeliveries: OperatorInboundDelivery[];
  outboundOrders: OperatorOutboundOrder[];
  tasks: TenantTask[];
  transfers: OperatorStockTransfer[];
  stockCounts: OperatorStockCount[];
  transactions: InventoryTransactionRecord[];
  audits: TenantAuditRecord[];
  auditSessions: TenantAuditSessionRecord[];
  auditDiscrepancies: TenantDiscrepancyRecord[];
  auditFindings: TenantAuditFindingRecord[];
  auditEvidence: TenantAuditEvidenceRecord[];
  auditCorrectiveActions: TenantCorrectiveActionRecord[];
  auditReports: TenantAuditReportRecord[];
  notifications: OperatorNotification[];
}

export function useSharedWorkspace(tenantId: string) {
  const queryClient = useQueryClient();
  const queryKey = ['shared-workspace', tenantId];

  const query = useQuery({
    queryKey,
    enabled: Boolean(tenantId),
    queryFn: () =>
      apiRequest<SharedWorkspaceData>(
        `/api/saas/workspace?tenantId=${encodeURIComponent(tenantId)}`
      ),
    staleTime: 10_000,
  });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<SharedWorkspaceData>('/api/saas/workspace', {
        method: 'POST',
        body: JSON.stringify({ tenantId, ...payload }),
      }),
    onSuccess: (nextData) => {
      queryClient.setQueryData(queryKey, nextData);
      void queryClient.invalidateQueries({ queryKey: ['operator-workspace'] });
      void queryClient.invalidateQueries({ queryKey: ['saas-bootstrap'] });
    },
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
    isMutating: mutation.isPending,
    runAction: mutation.mutateAsync,
  };
}
