'use client';

import { useState } from 'react';
import {
  INITIAL_WM_ACTIVITIES,
  INITIAL_WM_BINS,
  INITIAL_WM_DAMAGES,
  INITIAL_WM_INWARD,
  INITIAL_WM_NOTIFICATIONS,
  INITIAL_WM_OUTWARD,
  INITIAL_WM_TASKS,
  INITIAL_WM_TRANSFERS,
  INITIAL_WM_VERIFICATIONS,
} from '../../data/mockWarehouseManagerData';
import { useTenantNamespaceSync } from '../../hooks/useOwnerErpSync';
import { computeWmAvailable } from '../../services/warehouseManagerService';
import type { TenantInventoryItem, TenantWarehouse } from '../../types/saas';
import type {
  WmActivityEntry,
  WmInwardShipment,
  WmOutwardOrder,
  WmTransferRequest,
} from '../../types/warehouseManager';

export function useWmOperations(opts: {
  tenantId: string;
  userName: string;
  warehouses: TenantWarehouse[];
  activeWarehouse: TenantWarehouse | undefined;
  whInventory: TenantInventoryItem[];
  runSharedAction: (payload: Record<string, unknown>) => Promise<unknown>;
  notify: (msg: string) => void;
}) {
  const {
    tenantId,
    userName,
    warehouses,
    activeWarehouse,
    whInventory,
    runSharedAction,
    notify,
  } = opts;

  const [bins, setBins] = useState(INITIAL_WM_BINS);
  const [inward, setInward] = useState(INITIAL_WM_INWARD);
  const [outward, setOutward] = useState(INITIAL_WM_OUTWARD);
  const [transfers, setTransfers] = useState(INITIAL_WM_TRANSFERS);
  const [tasks, setTasks] = useState(INITIAL_WM_TASKS);
  const [verifications, setVerifications] = useState(INITIAL_WM_VERIFICATIONS);
  const [damages, setDamages] = useState(INITIAL_WM_DAMAGES);
  const [notifications, setNotifications] = useState(INITIAL_WM_NOTIFICATIONS);
  const [activities, setActivities] = useState<WmActivityEntry[]>(INITIAL_WM_ACTIVITIES);
  const [localInv, setLocalInv] = useState<TenantInventoryItem[]>([]);

  const { persistPatch: persistManager } = useTenantNamespaceSync(
    tenantId,
    'managerExtra',
    (saved) => {
      if (Array.isArray(saved.bins)) setBins(saved.bins as typeof bins);
      if (Array.isArray(saved.inward)) setInward(saved.inward as typeof inward);
      if (Array.isArray(saved.outward)) setOutward(saved.outward as typeof outward);
      if (Array.isArray(saved.transfers)) setTransfers(saved.transfers as typeof transfers);
      if (Array.isArray(saved.verifications)) setVerifications(saved.verifications as typeof verifications);
      if (Array.isArray(saved.damages)) setDamages(saved.damages as typeof damages);
    }
  );

  const logActivity = (
    action: string,
    module: string,
    description: string,
    referenceId: string
  ) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        userName,
        action,
        module,
        description,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        referenceId,
      },
      ...prev,
    ]);
  };

  const handleAssignBin = (
    binId: string,
    sku: string,
    productName: string,
    addQty: number
  ): string | null => {
    const target = bins.find((b) => b.id === binId);
    if (!target) return 'Bin not found.';
    if (target.occupied + addQty > target.capacity) {
      return `Cannot store ${addQty} units: exceeds bin capacity (${target.occupied}/${target.capacity}).`;
    }
    const nextBins = bins.map((b) => {
      if (b.id !== binId) return b;
      const nextOcc = b.occupied + addQty;
      return {
        ...b,
        occupied: nextOcc,
        sku,
        productName,
        status: (nextOcc >= b.capacity ? 'Full' : 'Occupied') as typeof b.status,
      };
    });
    setBins(nextBins);
    persistManager({ bins: nextBins });
    logActivity('Assigned Putaway', 'Storage Locations', `Placed ${addQty} units of ${sku} into ${target.bin}`, target.id);
    notify(`Putaway +${addQty} into ${target.bin}`);
    return null;
  };

  const handleAdvanceInward = (id: string, next: WmInwardShipment['status']) => {
    const ship = inward.find((s) => s.id === id);
    if (!ship) return;
    const grnNumber = next === 'Completed' ? `GRN-2026-${String(inward.length + 501)}` : ship.grnNumber;
    const nextInward = inward.map((s) => (s.id === id ? { ...s, status: next, grnNumber } : s));
    setInward(nextInward);
    persistManager({ inward: nextInward });
    if (next === 'Completed') {
      const good = Math.max(0, ship.receivedQty - ship.damagedQty);
      setLocalInv((prev) => prev.map((i) => (i.sku === ship.sku ? { ...i, onHand: i.onHand + good } : i)));
      void runSharedAction({
        action: 'adjustStock',
        warehouseId: activeWarehouse?.id,
        sku: ship.sku,
        delta: good,
        reason: `GRN ${grnNumber} verified by Warehouse Manager`,
      });
      logActivity('Completed GRN Putaway', 'Inward Management', `Created ${grnNumber} (+${good} units ${ship.sku})`, grnNumber ?? id);
      notify(`GRN ${grnNumber} completed (+${good} units)`);
    } else {
      logActivity(`Inward ${next}`, 'Inward Management', `${ship.poNumber} moved to ${next}`, ship.poNumber);
      notify(`${ship.poNumber} → ${next}`);
    }
  };

  const handleAdvanceOutward = (id: string, next: WmOutwardOrder['status']) => {
    const ord = outward.find((o) => o.id === id);
    if (!ord) return;
    const nextOutward = outward.map((o) => {
      if (o.id !== id) return o;
      const pickedQty = next === 'Packing' || next === 'Ready for Dispatch' || next === 'Dispatched' ? o.orderedQty : o.pickedQty;
      const packedQty = next === 'Ready for Dispatch' || next === 'Dispatched' ? o.orderedQty : o.packedQty;
      return { ...o, status: next, pickedQty, packedQty };
    });
    setOutward(nextOutward);
    persistManager({ outward: nextOutward });
    if (next === 'Dispatched') {
      setLocalInv((prev) => prev.map((i) => (i.sku === ord.sku ? { ...i, onHand: Math.max(0, i.onHand - ord.orderedQty), reserved: Math.max(0, i.reserved - ord.reservedQty) } : i)));
      void runSharedAction({
        action: 'adjustStock',
        warehouseId: activeWarehouse?.id,
        sku: ord.sku,
        delta: -ord.orderedQty,
        reason: `Order ${ord.orderNumber} dispatched`,
      });
    }
    logActivity(`Outward ${next}`, 'Outward Management', `${ord.orderNumber} updated to ${next}`, ord.orderNumber);
    notify(`${ord.orderNumber} → ${next}`);
  };

  const handleCreateTransfer = (destWhId: string, sku: string, qty: number, reason: string): string | null => {
    const item = whInventory.find((i) => i.sku === sku);
    if (!item || computeWmAvailable(item) < qty) return 'Insufficient available stock in source warehouse.';
    const destWh = warehouses.find((w) => w.id === destWhId);
    const id = `TRF-${Date.now().toString().slice(-4)}`;
    const nextTransfers: WmTransferRequest[] = [
      { id, sourceWarehouseId: activeWarehouse?.id ?? '', sourceWarehouseName: activeWarehouse?.name ?? '', destWarehouseId: destWhId, destWarehouseName: destWh?.name ?? 'Destination', sku, productName: item.name, qty, reason, status: 'Requested', requestedBy: userName, date: new Date().toISOString().slice(0, 10) },
      ...transfers,
    ];
    setTransfers(nextTransfers);
    persistManager({ transfers: nextTransfers });
    logActivity('Requested Transfer', 'Stock Transfers', `${qty} units of ${sku} to ${destWh?.name}`, id);
    notify(`Transfer ${id} requested`);
    return null;
  };

  const handleAdvanceTransfer = (id: string, next: WmTransferRequest['status']) => {
    const trf = transfers.find((t) => t.id === id);
    if (!trf) return;
    const nextTransfers = transfers.map((t) => (t.id === id ? { ...t, status: next } : t));
    setTransfers(nextTransfers);
    persistManager({ transfers: nextTransfers });
    if (next === 'In Transit') {
      setLocalInv((prev) => prev.map((i) => (i.sku === trf.sku && i.warehouseId === trf.sourceWarehouseId ? { ...i, onHand: Math.max(0, i.onHand - trf.qty) } : i)));
      void runSharedAction({
        action: 'adjustStock',
        warehouseId: trf.sourceWarehouseId || activeWarehouse?.id,
        sku: trf.sku,
        delta: -trf.qty,
        reason: `Transfer ${trf.id} dispatched to ${trf.destWarehouseName}`,
      });
    }
    logActivity(`Transfer ${next}`, 'Stock Transfers', `${trf.id} (${trf.sku}) → ${next}`, trf.id);
    notify(`Transfer ${trf.id} → ${next}`);
  };

  const handleDecideVerification = (id: string, decision: 'Approved' | 'Rejected') => {
    const ver = verifications.find((v) => v.id === id);
    if (!ver) return;
    const nextVer = verifications.map((v) => (v.id === id ? { ...v, status: decision } : v));
    setVerifications(nextVer);
    persistManager({ verifications: nextVer });
    if (decision === 'Approved' && ver.countedQty !== null) {
      const currentItem = whInventory.find((i) => i.sku === ver.sku);
      const delta = currentItem ? ver.countedQty - currentItem.onHand : 0;
      setLocalInv((prev) => prev.map((i) => (i.sku === ver.sku ? { ...i, onHand: ver.countedQty! } : i)));
      if (delta !== 0) {
        void runSharedAction({
          action: 'adjustStock',
          warehouseId: activeWarehouse?.id,
          sku: ver.sku,
          delta,
          reason: `Stock verification ${ver.id} approved by Warehouse Manager`,
        });
      }
    }
    logActivity(`Verification ${decision}`, 'Stock Verification', `${ver.title} (${ver.sku}) ${decision}`, ver.id);
    notify(`Verification ${ver.id} ${decision}`);
  };

  return {
    bins,
    setBins,
    inward,
    outward,
    transfers,
    tasks,
    setTasks,
    verifications,
    setVerifications,
    damages,
    setDamages,
    notifications,
    setNotifications,
    activities,
    localInv,
    persistManager,
    logActivity,
    handleAssignBin,
    handleAdvanceInward,
    handleAdvanceOutward,
    handleCreateTransfer,
    handleAdvanceTransfer,
    handleDecideVerification,
  };
}
