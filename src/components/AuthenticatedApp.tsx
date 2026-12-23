'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { clearApiToken } from '../api/stockflowApi';
import {
  ROLE_NAV_ITEMS,
  getPathForRoleNav,
  resolveRoleRoute,
} from '../config/roleNavigation';
import { INITIAL_AUDIT_LOGS } from '../data/mockAuditData';
import {
  INVENTORY_SUMMARY,
  NAV_ITEMS,
  RECENT_ORDERS,
  SYSTEM_ALERTS,
  WAREHOUSES,
} from '../data/mockDashboardData';
import { INITIAL_MANAGED_ORDERS } from '../data/mockOrdersData';
import { INITIAL_PRODUCT_INVENTORY } from '../data/mockProductsData';
import { INITIAL_RESERVATIONS } from '../data/mockReservationsData';
import { INITIAL_SHIPMENTS } from '../data/mockShipmentsData';
import {
  INITIAL_SECURITY_SETTINGS,
  loadStoredUsers,
  saveStoredUsers,
} from '../data/mockUsersData';
import { INITIAL_WAREHOUSES } from '../data/mockWarehousesData';
import { useLegacyStockHandlers } from '../hooks/useLegacyStockHandlers';
import { useOperationalQueries } from '../hooks/useOperationalQueries';
import { useSaasTenantStore } from '../hooks/useSaasTenantStore';
import type {
  AuditCategory,
  AuditChangeDetail,
  AuditLogEntry,
  AuditResult,
  AuditRole,
} from '../types/audit';
import type { DemoSessionUser } from '../types/auth';
import type { NavId, SystemAlert } from '../types/dashboard';
import type { ManagedOrder } from '../types/orders';
import type { ProductWarehouseInventory } from '../types/products';
import type { StockReservation } from '../types/reservations';
import type { ShipmentRecord } from '../types/shipments';
import type { SecurityPolicySettings, SystemUser } from '../types/users';
import type { WarehouseRecord } from '../types/warehouses';

const WorkspaceLoading = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FBF6ED] text-xs font-semibold text-[#6B5D4D]">
    Loading WareFlow workspace...
  </div>
);

const SaasPortalRouter = dynamic(
  () => import('./saas/SaasPortalRouter').then((m) => m.SaasPortalRouter),
  { loading: WorkspaceLoading }
);
const TopNavShell = dynamic(
  () => import('./layout/TopNavShell').then((m) => m.TopNavShell),
  { loading: WorkspaceLoading }
);
const LegacyModuleContent = dynamic(
  () =>
    import('./layout/LegacyModuleContent').then((m) => m.LegacyModuleContent),
  {
    loading: () => (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs font-medium text-slate-500">
        Loading module...
      </div>
    ),
  }
);
const LiveBackendBar = dynamic(() =>
  import('./dashboard/LiveBackendBar').then((m) => m.LiveBackendBar)
);
const ReportModal = dynamic(() =>
  import('./dashboard/ReportModal').then((m) => m.ReportModal)
);

function toAuditRole(role?: DemoSessionUser['role']): AuditRole {
  if (
    role === 'Admin' ||
    role === 'Fulfilment Manager' ||
    role === 'Warehouse Operator' ||
    role === 'Auditor'
  ) {
    return role;
  }
  return 'Admin';
}

interface AuthenticatedAppProps {
  currentUser: DemoSessionUser;
  pathname: string;
  navigateTo: (path: string) => void;
  onUpdateCurrentUser: (user: DemoSessionUser) => void;
  onLogoutComplete: () => void;
}

export function AuthenticatedApp({
  currentUser,
  pathname,
  navigateTo,
  onUpdateCurrentUser,
  onLogoutComplete,
}: AuthenticatedAppProps) {
  const [activeNav, setActiveNav] = useState<NavId>(
    () => resolveRoleRoute(currentUser.role, pathname).navId
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [alerts, setAlerts] = useState<SystemAlert[]>(SYSTEM_ALERTS);
  const [sharedWarehouses, setSharedWarehouses] =
    useState<WarehouseRecord[]>(INITIAL_WAREHOUSES);
  const [sharedInventory, setSharedInventory] = useState<
    ProductWarehouseInventory[]
  >(INITIAL_PRODUCT_INVENTORY);
  const [sharedOrders, setSharedOrders] = useState<ManagedOrder[]>(
    INITIAL_MANAGED_ORDERS
  );
  const [sharedReservations, setSharedReservations] =
    useState<StockReservation[]>(INITIAL_RESERVATIONS);
  const [sharedShipments, setSharedShipments] =
    useState<ShipmentRecord[]>(INITIAL_SHIPMENTS);
  const [sharedAuditLogs, setSharedAuditLogs] =
    useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [sharedUsers, setSharedUsers] = useState<SystemUser[]>(() =>
    loadStoredUsers()
  );
  const [securitySettings, setSecuritySettings] =
    useState<SecurityPolicySettings>(INITIAL_SECURITY_SETTINGS);

  const isSaasRole =
    currentUser.role === 'SaaS Super Admin' ||
    currentUser.role === 'Auditor' ||
    Boolean(currentUser.tenantId);

  const saasStore = useSaasTenantStore(
    currentUser.role === 'SaaS Super Admin' ? null : currentUser.tenantId,
    isSaasRole
  );
  const { liveBalances } = useOperationalQueries(!isSaasRole);

  const effectiveInventory = useMemo(() => {
    if (liveBalances.length === 0) return sharedInventory;
    return sharedInventory.map((inv) => {
      const match = liveBalances.find(
        (b) => b.warehouseId === inv.warehouseId && b.productId === inv.productId
      );
      if (!match) return inv;
      return {
        ...inv,
        onHand: match.onHand,
        reserved: match.reserved,
        available: match.available,
        lastUpdated: match.updatedAt,
      };
    });
  }, [sharedInventory, liveBalances]);

  const didMountUsers = useRef(false);
  useEffect(() => {
    if (!didMountUsers.current) {
      didMountUsers.current = true;
      return;
    }
    saveStoredUsers(sharedUsers);
  }, [sharedUsers]);

  const appendAuditLog = (params: {
    action: string;
    category: AuditCategory;
    module: string;
    entityId: string;
    description: string;
    warehouseId?: string;
    result?: AuditResult;
    reason?: string;
    changes?: AuditChangeDetail[];
  }) => {
    const now = new Date();
    const entry: AuditLogEntry = {
      id: `AUD-2026-${8013 + sharedAuditLogs.length}`,
      timestamp: `${now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}, ${now.toTimeString().slice(0, 8)}`,
      dateIso: now.toISOString().slice(0, 10),
      userId: currentUser.id,
      username: currentUser.name,
      userRole: toAuditRole(currentUser.role),
      action: params.action,
      category: params.category,
      module: params.module,
      entityId: params.entityId,
      warehouseId:
        params.warehouseId ?? currentUser.assignedWarehouseId ?? undefined,
      description: params.description,
      ipAddress: '10.24.18.42',
      userAgent: 'WareFlow-Web/1.0',
      requestId: `REQ-${Date.now().toString().slice(-6)}`,
      result: params.result ?? 'Success',
      reason: params.reason,
      changes: params.changes,
    };
    setSharedAuditLogs((prev) => [entry, ...prev]);
  };

  const stockHandlers = useLegacyStockHandlers({
    setSharedInventory,
    setSharedWarehouses,
    appendAuditLog,
  });

  const roleNavItems = ROLE_NAV_ITEMS[currentUser.role] ?? NAV_ITEMS;
  const activeNavItem =
    roleNavItems.find((item) => item.id === activeNav) ?? roleNavItems[0];

  useEffect(() => {
    setActiveNav(resolveRoleRoute(currentUser.role, pathname).navId);
  }, [currentUser.role, pathname]);

  useEffect(() => {
    const resolved = resolveRoleRoute(currentUser.role, pathname);
    if (window.location.pathname !== resolved.canonicalPath) {
      window.history.replaceState({}, '', resolved.canonicalPath);
    }
  }, [currentUser.role, pathname]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (currentUser.role === 'Customer') {
      clearApiToken();
      void fetch('/api/saas/auth/logout', { method: 'POST' }).catch(() => {});
      onLogoutComplete();
    }
  }, [currentUser.role, onLogoutComplete]);

  const handleLogout = () => {
    clearApiToken();
    void fetch('/api/saas/auth/logout', { method: 'POST' }).catch(() => {});
    setActiveNav('overview');
    onLogoutComplete();
  };

  if (isSaasRole) {
    return (
      <SaasPortalRouter
        currentUser={currentUser}
        store={saasStore}
        onLogout={handleLogout}
      />
    );
  }

  if (currentUser.role === 'Customer') {
    return <WorkspaceLoading />;
  }

  const handleSelectNav = (nextNav: NavId) => {
    if (!roleNavItems.some((item) => item.id === nextNav)) return;
    setActiveNav(nextNav);
    navigateTo(getPathForRoleNav(currentUser.role, nextNav));
  };

  const primaryLinks = roleNavItems.slice(0, 3).map((item) => ({
    id: item.id,
    label: item.label,
    badge: item.badge,
  }));
  const extraLinks = roleNavItems.slice(3).map((item) => ({
    id: item.id,
    label: item.label,
    badge: item.badge,
  }));

  return (
    <>
      <TopNavShell
        brandTitle="WareFlow"
        brandSubtitle={`${currentUser.role} Portal`}
        accentMode="indigo"
        primaryLinks={primaryLinks}
        dropdownGroups={
          extraLinks.length > 0
            ? [{ id: 'modules', label: 'Modules', items: extraLinks }]
            : []
        }
        activeId={activeNavItem.id}
        onSelect={(id) => handleSelectNav(id as NavId)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search products, orders, SKUs..."
        userName={currentUser.name}
        userRoleLabel={currentUser.role}
        onLogout={handleLogout}
      >
        <LiveBackendBar role={currentUser.role} onNotify={setToastMessage} />
        <LegacyModuleContent
          activeNav={activeNav}
          activeNavLabel={activeNavItem.label}
          currentUser={currentUser}
          searchQuery={searchQuery}
          alerts={alerts}
          sharedWarehouses={sharedWarehouses}
          sharedInventory={effectiveInventory}
          sharedOrders={sharedOrders}
          sharedReservations={sharedReservations}
          sharedShipments={sharedShipments}
          sharedAuditLogs={sharedAuditLogs}
          sharedUsers={sharedUsers}
          securitySettings={securitySettings}
          onSelectNav={handleSelectNav}
          onToggleAcknowledge={(id) =>
            setAlerts((prev) =>
              prev.map((a) =>
                a.id === id ? { ...a, acknowledged: !a.acknowledged } : a
              )
            )
          }
          onOpenReportModal={() => setReportModalOpen(true)}
          onWarehousesChange={setSharedWarehouses}
          onInventoryChange={setSharedInventory}
          onOrdersChange={setSharedOrders}
          onReservationsChange={setSharedReservations}
          onShipmentsChange={setSharedShipments}
          onUsersChange={setSharedUsers}
          onSaveSettings={setSecuritySettings}
          onReserveStock={stockHandlers.handleReserveStock}
          onReleaseStock={stockHandlers.handleReleaseStock}
          onShipStock={stockHandlers.handleShipStock}
          onReturnStock={stockHandlers.handleReturnStockToWarehouse}
          onApplyReconciliation={
            stockHandlers.handleApplyReconciliationAdjustment
          }
          onApplyEventDelta={stockHandlers.handleApplyEventDelta}
          onLogAudit={appendAuditLog}
          onNotify={setToastMessage}
        />
      </TopNavShell>

      {reportModalOpen && (
        <ReportModal
          open={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
          summary={INVENTORY_SUMMARY}
          warehouses={WAREHOUSES}
          orders={RECENT_ORDERS}
          onDownloadComplete={(filename) =>
            setToastMessage(`Report exported: ${filename}`)
          }
        />
      )}

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}
