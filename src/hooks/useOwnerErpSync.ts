'use client';

import { useEffect } from 'react';
import { apiRequest } from '../api/stockflowApi';

export function useTenantNamespaceSync(
  tenantId: string | undefined,
  namespace: 'ownerErp' | 'inventoryExtra' | 'auditorExtra' | 'managerExtra',
  onHydrate: (data: Record<string, unknown>) => void
) {
  useEffect(() => {
    if (!tenantId) return;
    let active = true;
    apiRequest<Record<string, unknown>>(
      `/api/saas/owner-erp?tenantId=${encodeURIComponent(tenantId)}`
    )
      .then((res) => {
        if (!active) return;
        const payload = res[namespace];
        if (payload && typeof payload === 'object') {
          onHydrate(payload as Record<string, unknown>);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, namespace]);

  const persistPatch = (patch: Record<string, unknown>) => {
    if (!tenantId) return;
    void apiRequest('/api/saas/owner-erp', {
      method: 'PUT',
      body: JSON.stringify({ tenantId, namespace, patch }),
    }).catch(() => {});
  };

  return { persistPatch };
}
