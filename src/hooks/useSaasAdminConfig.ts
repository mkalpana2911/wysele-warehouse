'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '../api/stockflowApi';
import {
  INITIAL_SA_PAYMENTS,
  INITIAL_SA_PLANS,
  INITIAL_SA_ROLES,
  INITIAL_SA_SETTINGS,
} from '../data/mockSuperAdminData';
import type {
  SuperAdminPaymentRecord,
  SuperAdminPlanConfig,
  SuperAdminRoleMatrix,
  SuperAdminSystemSettings,
} from '../types/superAdmin';

export function useSaasAdminConfig(onError?: (msg: string) => void) {
  const [plans, setPlans] = useState<SuperAdminPlanConfig[]>(INITIAL_SA_PLANS);
  const [payments, setPayments] = useState<SuperAdminPaymentRecord[]>(INITIAL_SA_PAYMENTS);
  const [roles, setRoles] = useState<SuperAdminRoleMatrix[]>(INITIAL_SA_ROLES);
  const [settings, setSettings] = useState<SuperAdminSystemSettings>(INITIAL_SA_SETTINGS);

  useEffect(() => {
    let active = true;
    apiRequest<{
      ok: boolean;
      config?: {
        plans: SuperAdminPlanConfig[];
        payments: SuperAdminPaymentRecord[];
        roles: SuperAdminRoleMatrix[];
        settings: SuperAdminSystemSettings;
      };
    }>('/api/saas/admin/config')
      .then((res) => {
        if (!active || !res.config) return;
        if (res.config.plans?.length) setPlans(res.config.plans);
        if (res.config.payments?.length) setPayments(res.config.payments);
        if (res.config.roles?.length) setRoles(res.config.roles);
        if (res.config.settings) setSettings(res.config.settings);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const persistAdminConfig = (patch: {
    plans?: SuperAdminPlanConfig[];
    payments?: SuperAdminPaymentRecord[];
    roles?: SuperAdminRoleMatrix[];
    settings?: SuperAdminSystemSettings;
  }) => {
    void apiRequest('/api/saas/admin/config', {
      method: 'PUT',
      body: JSON.stringify(patch),
    }).catch((err) => {
      onError?.(err instanceof Error ? err.message : 'Failed saving platform configuration.');
    });
  };

  return {
    plans,
    setPlans,
    payments,
    setPayments,
    roles,
    setRoles,
    settings,
    setSettings,
    persistAdminConfig,
  };
}
