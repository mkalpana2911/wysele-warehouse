'use client';

import { useEffect, useState } from 'react';
import { INITIAL_ERP_SUPPLIERS } from '../data/mockErpModulesData';
import type { ErpSupplier } from '../types/erpModules';

export function useSuppliersApi(tenantId?: string) {
  const [suppliers, setSuppliers] = useState<ErpSupplier[]>(
    INITIAL_ERP_SUPPLIERS
  );

  useEffect(() => {
    let active = true;
    const qs = tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : '';
    fetch(`/api/saas/suppliers${qs}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; suppliers?: ErpSupplier[] } | null) => {
        if (!active || !data?.ok || !Array.isArray(data.suppliers)) return;
        setSuppliers(data.suppliers);
      })
      .catch(() => {
        // Keep seeded fallback state when API is unreachable
      });
    return () => {
      active = false;
    };
  }, [tenantId]);

  const addSupplier = (
    s: Omit<
      ErpSupplier,
      'id' | 'onTimeRate' | 'qualityRating' | 'outstandingPayable' | 'notes'
    > &
      Partial<Pick<ErpSupplier, 'id' | 'onTimeRate' | 'qualityRating' | 'outstandingPayable' | 'notes'>>
  ) => {
    const created: ErpSupplier = {
      ...s,
      id: s.id ?? `SUP-${Date.now()}`,
      onTimeRate: s.onTimeRate ?? 95,
      qualityRating: s.qualityRating ?? 4.5,
      outstandingPayable: s.outstandingPayable ?? 0,
      notes: s.notes ?? [],
    };
    setSuppliers((prev) =>
      prev.some((item) => item.id === created.id) ? prev : [created, ...prev]
    );
  };

  const toggleSupplierStatus = (id: string, status: ErpSupplier['status']) => {
    setSuppliers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s))
    );
    void fetch('/api/saas/suppliers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    }).catch(() => {});
  };

  const addSupplierNote = (id: string, note: string) => {
    setSuppliers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, notes: [...s.notes, note] } : s))
    );
    void fetch('/api/saas/suppliers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, note }),
    }).catch(() => {});
  };

  return {
    suppliers,
    addSupplier,
    toggleSupplierStatus,
    addSupplierNote,
  };
}
