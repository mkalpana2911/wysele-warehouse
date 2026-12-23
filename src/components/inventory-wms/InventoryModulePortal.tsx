'use client';

import React, { useMemo, useState } from 'react';
import type { DemoSessionUser } from '../../types/auth';
import type { TenantAccount } from '../../types/saas';
import type {
  InvAdjustmentRecord,
  InvCategory,
  InvDamagedExpiredRecord,
  InvInwardRecord,
  InvLocationNode,
  InvNavId,
  InvOutwardRecord,
  InvProduct,
  InvSerialRecord,
  InvSettings,
} from '../../types/inventoryModule';
import {
  INITIAL_INV_ADJUSTMENTS,
  INITIAL_INV_BATCHES,
  INITIAL_INV_COUNTS,
  INITIAL_INV_DAMAGED_EXPIRED,
  INITIAL_INV_SERIALS,
  INITIAL_INV_SETTINGS,
} from '../../data/mockInventoryModuleData';
import { useSharedWorkspace } from '../../hooks/useSharedWorkspace';
import { useTenantNamespaceSync } from '../../hooks/useOwnerErpSync';
import { mapWorkspaceToInventory } from '../../utils/sharedWorkspaceAdapters';
import { computeAvailableStock } from '../../services/inventoryModuleService';
import { InventoryModuleLayout } from './InventoryModuleLayout';
import { InventoryDashboardView } from './InventoryDashboardView';
import {
  InventoryCategoriesView,
  InventoryProductsView,
  InventorySkuBarcodeView,
} from './InventoryProductsView';
import {
  InventoryAdjustmentsView,
  InventoryInwardView,
  InventoryOutwardView,
  InventoryStockOverviewView,
  InventoryTransfersView,
} from './InventoryStockOpsView';
import {
  InventoryBatchesSerialsView,
  InventoryCountingView,
  InventoryDamagedExpiredView,
  InventoryLocationsView,
  InventoryLowStockView,
} from './InventoryStorageControlView';
import {
  InventoryMovementHistoryView,
  InventoryNotificationsView,
  InventoryReportsView,
  InventorySettingsView,
} from './InventoryReportsSettingsView';

export function InventoryModulePortal({
  currentUser,
  tenant,
  onLogout,
}: {
  currentUser: DemoSessionUser;
  tenant: TenantAccount;
  onLogout: () => void;
}) {
  const [activeNav, setActiveNav] = useState<InvNavId>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const workspace = useSharedWorkspace(tenant.id);
  const mapped = useMemo(
    () => (workspace.data ? mapWorkspaceToInventory(workspace.data) : null),
    [workspace.data]
  );

  const [adjustments, setAdjustments] = useState(INITIAL_INV_ADJUSTMENTS);
  const [batches] = useState(INITIAL_INV_BATCHES);
  const [serials, setSerials] = useState(INITIAL_INV_SERIALS);
  const [counts, setCounts] = useState(INITIAL_INV_COUNTS);
  const [damagedExpired, setDamagedExpired] = useState(INITIAL_INV_DAMAGED_EXPIRED);
  const [settings, setSettings] = useState<InvSettings>(INITIAL_INV_SETTINGS);
  const [readNotifs, setReadNotifs] = useState<Record<string, boolean>>({});

  const { persistPatch: persistInvExtra } = useTenantNamespaceSync(
    tenant.id,
    'inventoryExtra',
    (saved) => {
      if (Array.isArray(saved.adjustments)) setAdjustments(saved.adjustments as typeof adjustments);
      if (Array.isArray(saved.serials)) setSerials(saved.serials as typeof serials);
      if (Array.isArray(saved.counts)) setCounts(saved.counts as typeof counts);
      if (Array.isArray(saved.damagedExpired)) setDamagedExpired(saved.damagedExpired as typeof damagedExpired);
      if (saved.settings) setSettings(saved.settings as InvSettings);
    }
  );

  const categories = mapped?.categories ?? [];
  const products = mapped?.products ?? [];
  const balances = mapped?.balances ?? [];
  const inwardRecords = mapped?.inwardRecords ?? [];
  const outwardRecords = mapped?.outwardRecords ?? [];
  const transfers = mapped?.transfers ?? [];
  const locations = mapped?.locations ?? [];
  const movements = mapped?.movements ?? [];
  const notifications = (mapped?.notifications ?? []).map((n) => ({
    ...n,
    read: n.read || Boolean(readNotifs[n.id]),
  }));

  const primaryWhId = workspace.data?.warehouses[0]?.id ?? '';
  const isAuditor = currentUser.role === 'Auditor';
  const canEdit = !isAuditor;
  const canApprove =
    currentUser.role === 'Warehouse Owner' ||
    currentUser.role === 'Inventory Manager' ||
    currentUser.role === 'Warehouse Manager';

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleSaveProduct = (prod: InvProduct) => {
    void workspace
      .runAction({
        action: 'saveProduct',
        warehouseId: primaryWhId,
        product: {
          sku: prod.sku,
          barcode: prod.barcode,
          name: prod.name,
          category: prod.category,
          description: prod.description,
          uom:
            prod.uom === 'Boxes'
              ? 'BOX'
              : prod.uom === 'Pallets'
                ? 'PALLET'
                : prod.uom === 'Kg'
                  ? 'KG'
                  : 'PCS',
          reorderLevel: prod.reorderLevel,
          unitPrice: prod.sellingPrice,
          batchTracked: prod.batchTracked,
          expiryTracked: prod.expiryTracked,
          openingStock: 10,
          rackCode: 'R-A1',
          binCode: 'A-01-B1',
        },
      })
      .then(() => notify(`Saved product ${prod.sku} to shared database`))
      .catch((err) => notify(err instanceof Error ? err.message : 'Save failed'));
  };

  const handleSaveCategory = (cat: InvCategory) => {
    void workspace
      .runAction({
        action: 'createCategory',
        warehouseId: primaryWhId,
        name: cat.name,
        code: cat.code,
        description: cat.description,
        subcategories: [],
      })
      .then(() => notify(`Added category ${cat.name}`))
      .catch((err) => notify(err instanceof Error ? err.message : 'Failed'));
  };

  const handleReceiveInward = (rec: Omit<InvInwardRecord, 'id' | 'grnNumber' | 'date'>) => {
    void workspace
      .runAction({
        action: 'recordInwardPo',
        warehouseId: rec.warehouseId || primaryWhId,
        poNumber: rec.poNumber,
        supplierName: rec.supplierName,
        sku: rec.sku,
        productName: rec.productName,
        expectedQty: rec.qtyReceived,
        targetBin: rec.locationCode || 'A-01-B1',
      })
      .then(() => notify(`Scheduled inward PO ${rec.poNumber} for Operator receiving`))
      .catch((err) => notify(err instanceof Error ? err.message : 'Failed'));
  };

  const handleDispatchOutward = (rec: Omit<InvOutwardRecord, 'id' | 'docNumber' | 'date'>): string | null => {
    const bal = balances.find((b) => b.sku === rec.sku && b.warehouseId === rec.warehouseId);
    if (!bal) return 'Stock balance not found.';
    const avail = computeAvailableStock(bal);
    if (!settings.allowNegativeStock && rec.qty > avail) return `Insufficient available stock (${avail} available).`;
    void workspace
      .runAction({
        action: 'recordOutwardOrder',
        warehouseId: rec.warehouseId || primaryWhId,
        sku: rec.sku,
        customerName: rec.employee,
        requiredQty: rec.qty,
      })
      .then(() => notify(`Reserved outward order for ${rec.sku} (-${rec.qty} available)`))
      .catch((err) => notify(err instanceof Error ? err.message : 'Failed'));
    return null;
  };

  const handleCreateTransfer = () => 'Use Warehouse Operator / Manager transfer queue for intra-hub moves.';
  const handleAdvanceTransfer = () => notify('Transfer updated');

  const handleRequestAdjustment = (balanceId: string, type: 'Increase' | 'Decrease', qty: number, reason: InvAdjustmentRecord['reason']) => {
    const bal = balances.find((b) => b.id === balanceId);
    if (!bal) return;
    const afterQty = type === 'Increase' ? bal.onHand + qty : Math.max(0, bal.onHand - qty);
    const id = `ADJ-${Date.now().toString().slice(-4)}`;
    const nextAdj = [{ id, warehouseId: bal.warehouseId, warehouseName: bal.warehouseName, sku: bal.sku, productName: bal.productName, type, qty, beforeQty: bal.onHand, afterQty, reason, status: 'Pending Approval' as const, requestedBy: currentUser.name, date: new Date().toISOString().slice(0, 10) }, ...adjustments];
    setAdjustments(nextAdj);
    persistInvExtra({ adjustments: nextAdj });
    notify(`Adjustment ${id} submitted for approval`);
  };

  const handleDecideAdjustment = (id: string, decision: 'Approved' | 'Rejected') => {
    const adj = adjustments.find((a) => a.id === id);
    if (!adj) return;
    const nextAdj = adjustments.map((a) => (a.id === id ? { ...a, status: decision } : a));
    setAdjustments(nextAdj);
    persistInvExtra({ adjustments: nextAdj });
    if (decision === 'Approved') {
      void workspace
        .runAction({
          action: 'adjustStock',
          warehouseId: adj.warehouseId || primaryWhId,
          sku: adj.sku,
          delta: adj.type === 'Increase' ? adj.qty : -adj.qty,
          reason: adj.reason,
        })
        .then(() => notify(`Adjustment ${id} approved & posted to shared ledger`))
        .catch((err) => notify(err instanceof Error ? err.message : 'Failed'));
    } else {
      notify(`Adjustment ${id} Rejected`);
    }
  };

  const handleAddSerial = (serial: Omit<InvSerialRecord, 'id' | 'updatedAt'>): string | null => {
    if (serials.some((s) => s.serialNumber.toLowerCase() === serial.serialNumber.toLowerCase())) return 'Duplicate serial number is not allowed.';
    const nextSerials = [{ ...serial, id: `SER-${Date.now()}`, updatedAt: new Date().toISOString().slice(0, 10) }, ...serials];
    setSerials(nextSerials);
    persistInvExtra({ serials: nextSerials });
    notify(`Registered serial ${serial.serialNumber}`);
    return null;
  };

  const handleApproveCount = (sessionId: string) => {
    const nextCounts = counts.map((c) => (c.id === sessionId ? { ...c, status: 'Approved' as const } : c));
    setCounts(nextCounts);
    persistInvExtra({ counts: nextCounts });
    notify(`Count session ${sessionId} reconciled`);
  };

  return (
    <InventoryModuleLayout
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      unreadNotifications={notifications.filter((n) => !n.read).length}
      notificationItems={notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        timestamp: n.timestamp,
        read: n.read,
        priority: n.severity === 'Critical' ? ('High' as const) : ('Normal' as const),
      }))}
      onMarkNotificationRead={(id) =>
        setReadNotifs((prev) => ({ ...prev, [id]: true }))
      }
      onMarkAllNotificationsRead={() =>
        setReadNotifs(
          Object.fromEntries(notifications.map((n) => [n.id, true]))
        )
      }
      userName={currentUser.name}
      userRole={currentUser.role}
      tenantName={tenant.businessName}
      onLogout={onLogout}
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-[#E5C98E] bg-[#FAF3E6] px-4 py-2.5 text-xs font-semibold text-[#493722] shadow-sm">
          {toast}
        </div>
      )}
      {workspace.isLoading && !workspace.data ? (
        <div className="py-16 text-center text-xs font-semibold text-[#7A634A]">
          Loading shared warehouse inventory database...
        </div>
      ) : (
        <>
          {activeNav === 'dashboard' && <InventoryDashboardView products={products} balances={balances} transfers={transfers} adjustments={adjustments} movements={movements} onNavigate={setActiveNav} />}
          {activeNav === 'products' && <InventoryProductsView products={products} categories={categories} globalSearch={searchQuery} canEdit={canEdit} onSaveProduct={handleSaveProduct} onArchiveProduct={() => notify('Product archive is disabled in demo')} />}
          {activeNav === 'categories' && <InventoryCategoriesView categories={categories} products={products} canEdit={canEdit} onSaveCategory={handleSaveCategory} />}
          {activeNav === 'sku-barcode' && <InventorySkuBarcodeView products={products} />}
          {activeNav === 'stock-overview' && <InventoryStockOverviewView balances={balances} products={products} globalSearch={searchQuery} onQuickNavigate={setActiveNav} />}
          {activeNav === 'stock-inward' && <InventoryInwardView records={inwardRecords} products={products} canEdit={canEdit} onReceiveInward={handleReceiveInward} />}
          {activeNav === 'stock-outward' && <InventoryOutwardView records={outwardRecords} balances={balances} canEdit={canEdit} onDispatchOutward={handleDispatchOutward} />}
          {activeNav === 'stock-transfers' && <InventoryTransfersView transfers={transfers} balances={balances} canEdit={canEdit} canApprove={canApprove} onCreateTransfer={handleCreateTransfer} onAdvanceTransfer={handleAdvanceTransfer} />}
          {activeNav === 'stock-adjustments' && <InventoryAdjustmentsView adjustments={adjustments} balances={balances} canRequest={canEdit} canApprove={canApprove} onRequestAdjustment={handleRequestAdjustment} onDecideAdjustment={handleDecideAdjustment} />}
          {activeNav === 'locations' && <InventoryLocationsView locations={locations} canEdit={canEdit} onAddLocation={(n: Omit<InvLocationNode, 'id'>) => notify(`Bin ${n.bin} managed via Operator & Manager storage`)} />}
          {activeNav === 'batches-serials' && <InventoryBatchesSerialsView batches={batches} serials={serials} products={products} canEdit={canEdit} onAddSerial={handleAddSerial} />}
          {activeNav === 'stock-counting' && <InventoryCountingView sessions={counts} balances={balances} canCreate={canEdit} canApprove={canApprove} onCreateSession={(name, wh, blind) => { const nextCounts = [{ id: `CNT-${Date.now()}`, name, scope: 'Warehouse' as const, warehouseName: wh, counterName: currentUser.name, blindCount: blind, status: 'In Progress' as const, items: balances.filter((b) => b.warehouseName === wh).map((b) => ({ sku: b.sku, productName: b.productName, systemQty: b.onHand, countedQty: null })), createdAt: new Date().toISOString().slice(0, 10) }, ...counts]; setCounts(nextCounts); persistInvExtra({ counts: nextCounts }); }} onUpdateCount={(sid, sku, qty) => { const nextCounts = counts.map((c) => (c.id === sid ? { ...c, items: c.items.map((i) => (i.sku === sku ? { ...i, countedQty: qty } : i)) } : c)); setCounts(nextCounts); persistInvExtra({ counts: nextCounts }); }} onApproveSession={handleApproveCount} />}
          {activeNav === 'low-stock' && <InventoryLowStockView balances={balances} products={products} canEdit={canEdit} onCreatePoRequest={(sku, name, qty) => { void workspace.runAction({ action: 'recordInwardPo', warehouseId: primaryWhId, sku, productName: name, expectedQty: qty, supplierName: workspace.data?.suppliers[0]?.companyName ?? 'Primary Supplier' }).then(() => notify(`PO ${sku} (${qty} units) scheduled for receiving`)); }} />}
          {activeNav === 'damaged-expired' && <InventoryDamagedExpiredView records={damagedExpired} balances={balances} canEdit={canEdit} onRecordIssue={(rec: Omit<InvDamagedExpiredRecord, 'id' | 'date'>) => { const nextDmg = [{ ...rec, id: `DMG-${Date.now()}`, date: new Date().toISOString().slice(0, 10) }, ...damagedExpired]; setDamagedExpired(nextDmg); persistInvExtra({ damagedExpired: nextDmg }); notify(`Logged ${rec.type} stock for ${rec.sku}`); }} />}
          {activeNav === 'reports' && <InventoryReportsView products={products} balances={balances} movements={movements} />}
          {activeNav === 'movement-history' && <InventoryMovementHistoryView movements={movements} globalSearch={searchQuery} />}
          {activeNav === 'notifications' && <InventoryNotificationsView notifications={notifications} onMarkRead={(id) => setReadNotifs((prev) => ({ ...prev, [id]: true }))} onMarkAllRead={() => notify('All notifications marked read')} />}
          {activeNav === 'settings' && <InventorySettingsView settings={settings} canEdit={canApprove} onSaveSettings={(next) => { setSettings(next); persistInvExtra({ settings: next }); notify('Inventory settings saved'); }} />}
        </>
      )}
    </InventoryModuleLayout>
  );
}
