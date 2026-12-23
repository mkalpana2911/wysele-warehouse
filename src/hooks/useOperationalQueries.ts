'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, getApiToken } from '../api/stockflowApi';

export interface BackendHealth {
  status?: string;
  ok?: boolean;
  clock?: string;
  sseClients?: number;
}

export interface LiveInventoryBalance {
  warehouseId: string;
  warehouseCode: string;
  warehouseName: string;
  productId: string;
  sku: string;
  productName: string;
  onHand: number;
  reserved: number;
  available: number;
  updatedAt: string;
}

interface RawInventoryRow {
  warehouse_id?: string;
  warehouseId?: string;
  warehouse_code?: string;
  warehouseCode?: string;
  warehouse_name?: string;
  warehouseName?: string;
  sku_id?: string;
  productId?: string;
  sku_code?: string;
  sku?: string;
  product_name?: string;
  productName?: string;
  on_hand?: number;
  onHand?: number;
  reserved?: number;
  available?: number;
  updated_at?: string;
  updatedAt?: string;
}

export interface LiveOrderSummary {
  id: string;
  customerName: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

function normalizeBalance(row: RawInventoryRow): LiveInventoryBalance {
  return {
    warehouseId: row.warehouse_id ?? row.warehouseId ?? '',
    warehouseCode: row.warehouse_code ?? row.warehouseCode ?? '',
    warehouseName: row.warehouse_name ?? row.warehouseName ?? '',
    productId: row.sku_id ?? row.productId ?? '',
    sku: row.sku_code ?? row.sku ?? '',
    productName: row.product_name ?? row.productName ?? '',
    onHand: row.on_hand ?? row.onHand ?? 0,
    reserved: row.reserved ?? 0,
    available: row.available ?? 0,
    updatedAt: row.updated_at ?? row.updatedAt ?? '',
  };
}

export function useOperationalQueries(enabled: boolean) {
  const queryClient = useQueryClient();
  const hasToken = Boolean(getApiToken());

  const healthQuery = useQuery({
    queryKey: ['backend-health'],
    queryFn: () => apiRequest<BackendHealth>('/api/health'),
    enabled,
    refetchInterval: enabled ? 20000 : false,
    retry: 1,
  });

  const backendOnline = Boolean(
    healthQuery.data?.status === 'ok' || healthQuery.data?.ok
  );

  const inventoryQuery = useQuery({
    queryKey: ['backend-inventory'],
    queryFn: async () => {
      const res = await apiRequest<{
        inventory?: RawInventoryRow[];
        balances?: RawInventoryRow[];
      }>('/api/inventory');
      return (res.inventory ?? res.balances ?? []).map(normalizeBalance);
    },
    enabled: enabled && hasToken,
    refetchInterval: enabled && hasToken ? 20000 : false,
  });

  const ordersQuery = useQuery({
    queryKey: ['backend-orders'],
    queryFn: () => apiRequest<{ orders: LiveOrderSummary[] }>('/api/orders'),
    enabled: enabled && hasToken,
    refetchInterval: enabled && hasToken ? 20000 : false,
  });

  const auditQuery = useQuery({
    queryKey: ['backend-audit'],
    queryFn: async () => {
      const res = await apiRequest<{
        auditEntries?: Array<Record<string, unknown>>;
        entries?: Array<Record<string, unknown>>;
      }>('/api/audit-entries');
      return res.auditEntries ?? res.entries ?? [];
    },
    enabled: enabled && hasToken,
    refetchInterval: enabled && hasToken ? 30000 : false,
  });

  const shipmentsQuery = useQuery({
    queryKey: ['backend-shipments'],
    queryFn: () =>
      apiRequest<{ shipments: Array<Record<string, unknown>> }>('/api/shipments'),
    enabled: enabled && hasToken,
    refetchInterval: enabled && hasToken ? 30000 : false,
  });

  const reservationsQuery = useQuery({
    queryKey: ['backend-reservations'],
    queryFn: () =>
      apiRequest<{ reservations: Array<Record<string, unknown>> }>(
        '/api/reservations'
      ),
    enabled: enabled && hasToken,
    refetchInterval: enabled && hasToken ? 30000 : false,
  });

  const warehousesQuery = useQuery({
    queryKey: ['backend-warehouses'],
    queryFn: () =>
      apiRequest<{ warehouses: Array<Record<string, unknown>> }>(
        '/api/warehouses'
      ),
    enabled: enabled && hasToken,
    refetchInterval: enabled && hasToken ? 60000 : false,
  });

  const skusQuery = useQuery({
    queryKey: ['backend-skus'],
    queryFn: () =>
      apiRequest<{ skus: Array<Record<string, unknown>> }>('/api/skus'),
    enabled: enabled && hasToken,
    refetchInterval: enabled && hasToken ? 60000 : false,
  });

  // Real-time SSE stream from backend (port 8080) -> instant TanStack Query invalidation
  useEffect(() => {
    if (!enabled || !backendOnline) return;
    const source = new EventSource('/api/events/stream');
    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: ['backend-inventory'] });
      void queryClient.invalidateQueries({ queryKey: ['backend-orders'] });
      void queryClient.invalidateQueries({ queryKey: ['backend-shipments'] });
      void queryClient.invalidateQueries({ queryKey: ['backend-reservations'] });
      void queryClient.invalidateQueries({ queryKey: ['backend-audit'] });
    };
    source.addEventListener('inventory.updated', refresh);
    source.addEventListener('order.reserved', refresh);
    source.addEventListener('shipment.updated', refresh);
    source.addEventListener('warehouse.event', refresh);
    source.addEventListener('outbox.published', refresh);
    source.addEventListener('reservations.expired', refresh);
    source.addEventListener('system.reset', refresh);
    return () => source.close();
  }, [enabled, backendOnline, queryClient]);

  const adjustInventoryMutation = useMutation({
    mutationFn: (payload: {
      warehouseId: string;
      skuId?: string;
      productId?: string;
      delta: number;
      reason: string;
    }) =>
      apiRequest('/api/inventory/adjust', {
        method: 'POST',
        body: JSON.stringify({
          warehouseId: payload.warehouseId,
          skuId: payload.skuId ?? payload.productId,
          delta: payload.delta,
          reason: payload.reason,
        }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['backend-inventory'] });
      void queryClient.invalidateQueries({ queryKey: ['backend-audit'] });
    },
  });

  return {
    backendOnline,
    liveBalances: inventoryQuery.data ?? [],
    liveOrders: ordersQuery.data?.orders ?? [],
    liveShipments: shipmentsQuery.data?.shipments ?? [],
    liveReservations: reservationsQuery.data?.reservations ?? [],
    liveWarehouses: warehousesQuery.data?.warehouses ?? [],
    liveSkus: skusQuery.data?.skus ?? [],
    liveAuditEntries: auditQuery.data ?? [],
    isSyncing:
      inventoryQuery.isFetching ||
      ordersQuery.isFetching ||
      auditQuery.isFetching ||
      shipmentsQuery.isFetching ||
      reservationsQuery.isFetching,
    adjustInventory: adjustInventoryMutation.mutateAsync,
  };
}
