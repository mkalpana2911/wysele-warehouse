'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../api/stockflowApi';
import type { OperatorWorkspacePayload } from '../../types/operator';

interface OperatorApiResponse extends OperatorWorkspacePayload {
  ok: boolean;
}

export function useOperatorWorkspace(tenantId: string) {
  const queryClient = useQueryClient();
  const queryKey = ['operator-workspace', tenantId];

  const query = useQuery({
    queryKey,
    enabled: Boolean(tenantId),
    queryFn: () =>
      apiRequest<OperatorApiResponse>(
        `/api/saas/operator?tenantId=${encodeURIComponent(tenantId)}`
      ),
    staleTime: 10_000,
  });

  const actionMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<OperatorApiResponse>('/api/saas/operator', {
        method: 'POST',
        body: JSON.stringify({ tenantId, ...payload }),
      }),
    onSuccess: (nextData) => {
      queryClient.setQueryData(queryKey, nextData);
      void queryClient.invalidateQueries({ queryKey: ['saas-bootstrap'] });
    },
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
    isMutating: actionMutation.isPending,
    runAction: actionMutation.mutateAsync,
  };
}
