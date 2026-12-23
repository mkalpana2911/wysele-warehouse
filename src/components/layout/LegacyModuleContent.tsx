import dynamic from 'next/dynamic';
import { ArrowLeft, Layers } from 'lucide-react';
import {
  INVENTORY_SUMMARY,
  KPI_METRICS,
  RECENT_MOVEMENTS,
  RECENT_ORDERS,
  WAREHOUSES,
} from '../../data/mockDashboardData';

const ModuleLoading = () => (
  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs font-medium text-slate-500">
    Loading module...
  </div>
);

const AuditLogsModule = dynamic(
  () => import('../audit/AuditLogsModule').then((m) => m.AuditLogsModule),
  { loading: ModuleLoading }
);
const InventoryOverview = dynamic(
  () =>
    import('../dashboard/InventoryOverview').then((m) => m.InventoryOverview),
  { loading: ModuleLoading }
);
const KpiGrid = dynamic(
  () => import('../dashboard/KpiGrid').then((m) => m.KpiGrid),
  { loading: ModuleLoading }
);
const RecentMovements = dynamic(
  () => import('../dashboard/RecentMovements').then((m) => m.RecentMovements),
  { loading: ModuleLoading }
);
const RecentOrdersTable = dynamic(
  () =>
    import('../dashboard/RecentOrdersTable').then((m) => m.RecentOrdersTable),
  { loading: ModuleLoading }
);
const CustomerProfileView = dynamic(
  () => import('../dashboard/RoleViews').then((m) => m.CustomerProfileView),
  { loading: ModuleLoading }
);
const FulfilmentReportsView = dynamic(
  () => import('../dashboard/RoleViews').then((m) => m.FulfilmentReportsView),
  { loading: ModuleLoading }
);
const StockMovementsView = dynamic(
  () => import('../dashboard/RoleViews').then((m) => m.StockMovementsView),
  { loading: ModuleLoading }
);
const SystemAlertsPanel = dynamic(
  () =>
    import('../dashboard/SystemAlertsPanel').then((m) => m.SystemAlertsPanel),
  { loading: ModuleLoading }
);
const WarehouseOverview = dynamic(
  () =>
    import('../dashboard/WarehouseOverview').then((m) => m.WarehouseOverview),
  { loading: ModuleLoading }
);
const WelcomeHeader = dynamic(
  () => import('../dashboard/WelcomeHeader').then((m) => m.WelcomeHeader),
  { loading: ModuleLoading }
);
const EventMonitoringModule = dynamic(
  () =>
    import('../events/EventMonitoringModule').then(
      (m) => m.EventMonitoringModule
    ),
  { loading: ModuleLoading }
);
const OrdersModule = dynamic(
  () => import('../orders/OrdersModule').then((m) => m.OrdersModule),
  { loading: ModuleLoading }
);
const ProductsModule = dynamic(
  () => import('../products/ProductsModule').then((m) => m.ProductsModule),
  { loading: ModuleLoading }
);
const ReconciliationModule = dynamic(
  () =>
    import('../reconciliation/ReconciliationModule').then(
      (m) => m.ReconciliationModule
    ),
  { loading: ModuleLoading }
);
const ReservationsModule = dynamic(
  () =>
    import('../reservations/ReservationsModule').then(
      (m) => m.ReservationsModule
    ),
  { loading: ModuleLoading }
);
const SettingsModule = dynamic(
  () => import('../settings/SettingsModule').then((m) => m.SettingsModule),
  { loading: ModuleLoading }
);
const ShipmentsModule = dynamic(
  () => import('../shipments/ShipmentsModule').then((m) => m.ShipmentsModule),
  { loading: ModuleLoading }
);
const UsersModule = dynamic(
  () => import('../users/UsersModule').then((m) => m.UsersModule),
  { loading: ModuleLoading }
);
const WarehousesModule = dynamic(
  () =>
    import('../warehouses/WarehousesModule').then((m) => m.WarehousesModule),
  { loading: ModuleLoading }
);
import type {
  AuditCategory,
  AuditChangeDetail,
  AuditLogEntry,
  AuditResult,
  AuditRole,
} from '../../types/audit';
import type { DemoSessionUser } from '../../types/auth';
import type { NavId, SystemAlert } from '../../types/dashboard';
import type { ManagedOrder, OrderWarehouseAllocation } from '../../types/orders';
import type { ProductWarehouseInventory } from '../../types/products';
import type { StockReservation } from '../../types/reservations';
import type { ShipmentRecord } from '../../types/shipments';
import type { SecurityPolicySettings, SystemUser } from '../../types/users';
import type { WarehouseRecord } from '../../types/warehouses';

interface LegacyModuleContentProps {
  activeNav: NavId;
  activeNavLabel: string;
  currentUser: DemoSessionUser;
  searchQuery: string;
  alerts: SystemAlert[];
  sharedWarehouses: WarehouseRecord[];
  sharedInventory: ProductWarehouseInventory[];
  sharedOrders: ManagedOrder[];
  sharedReservations: StockReservation[];
  sharedShipments: ShipmentRecord[];
  sharedAuditLogs: AuditLogEntry[];
  sharedUsers: SystemUser[];
  securitySettings: SecurityPolicySettings;
  onSelectNav: (nav: NavId) => void;
  onToggleAcknowledge: (id: string) => void;
  onOpenReportModal: () => void;
  onWarehousesChange: React.Dispatch<React.SetStateAction<WarehouseRecord[]>>;
  onInventoryChange: React.Dispatch<
    React.SetStateAction<ProductWarehouseInventory[]>
  >;
  onOrdersChange: React.Dispatch<React.SetStateAction<ManagedOrder[]>>;
  onReservationsChange: React.Dispatch<React.SetStateAction<StockReservation[]>>;
  onShipmentsChange: React.Dispatch<React.SetStateAction<ShipmentRecord[]>>;
  onUsersChange: React.Dispatch<React.SetStateAction<SystemUser[]>>;
  onSaveSettings: React.Dispatch<React.SetStateAction<SecurityPolicySettings>>;
  onReserveStock: (allocations: OrderWarehouseAllocation[]) => void;
  onReleaseStock: (allocations: OrderWarehouseAllocation[]) => void;
  onShipStock: (allocations: OrderWarehouseAllocation[]) => void;
  onReturnStock: (
    warehouseId: string,
    items: Array<{ productId: string; qty: number }>
  ) => void;
  onApplyReconciliation: (
    warehouseId: string,
    items: Array<{ productId: string; physicalQty: number }>
  ) => void;
  onApplyEventDelta: (
    warehouseId: string,
    productId: string,
    delta: number
  ) => void;
  onLogAudit: (params: {
    action: string;
    category: AuditCategory;
    module: string;
    entityId: string;
    description: string;
    warehouseId?: string;
    result?: AuditResult;
    reason?: string;
    changes?: AuditChangeDetail[];
  }) => void;
  onNotify: (msg: string) => void;
}

export function LegacyModuleContent(props: LegacyModuleContentProps) {
  const {
    activeNav,
    activeNavLabel,
    currentUser,
    searchQuery,
    alerts,
    sharedWarehouses,
    sharedInventory,
    sharedOrders,
    sharedReservations,
    sharedShipments,
    sharedAuditLogs,
    sharedUsers,
    securitySettings,
    onSelectNav,
    onToggleAcknowledge,
    onOpenReportModal,
    onWarehousesChange,
    onInventoryChange,
    onOrdersChange,
    onReservationsChange,
    onShipmentsChange,
    onUsersChange,
    onSaveSettings,
    onReserveStock,
    onReleaseStock,
    onShipStock,
    onReturnStock,
    onApplyReconciliation,
    onApplyEventDelta,
    onLogAudit,
    onNotify,
  } = props;

  const isAuditor = currentUser.role === 'Auditor';
  const isCustomer = currentUser.role === 'Customer';
  const legacyRole: AuditRole =
    currentUser.role === 'Admin' ||
    currentUser.role === 'Fulfilment Manager' ||
    currentUser.role === 'Warehouse Operator' ||
    currentUser.role === 'Auditor'
      ? currentUser.role
      : 'Admin';

  if (activeNav === 'overview') {
    return (
      <>
        <WelcomeHeader onGenerateReport={onOpenReportModal} />
        <KpiGrid metrics={KPI_METRICS} />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <InventoryOverview summary={INVENTORY_SUMMARY} />
          </div>
          <div className="xl:col-span-5">
            <SystemAlertsPanel
              alerts={alerts}
              onToggleAcknowledge={onToggleAcknowledge}
            />
          </div>
        </div>
        <WarehouseOverview
          warehouses={
            currentUser.role === 'Warehouse Operator' &&
            currentUser.assignedWarehouseId
              ? WAREHOUSES.filter(
                  (w) => w.id === currentUser.assignedWarehouseId
                )
              : WAREHOUSES
          }
        />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <RecentOrdersTable
              orders={RECENT_ORDERS}
              globalSearch={searchQuery}
              onViewAllOrders={() => onSelectNav('orders')}
            />
          </div>
          <div className="xl:col-span-4">
            <RecentMovements
              movements={RECENT_MOVEMENTS}
              globalSearch={searchQuery}
            />
          </div>
        </div>
      </>
    );
  }

  if (activeNav === 'products') {
    return (
      <ProductsModule
        globalSearch={searchQuery}
        isReadOnly={isAuditor || isCustomer}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'warehouses' && !isCustomer) {
    return (
      <WarehousesModule
        key={`wh-${currentUser.id}`}
        globalSearch={searchQuery}
        warehouses={sharedWarehouses}
        onWarehousesChange={onWarehousesChange}
        inventoryRecords={sharedInventory}
        onInventoryChange={onInventoryChange}
        users={sharedUsers}
        onUsersChange={onUsersChange}
        auditLogs={sharedAuditLogs}
        onLogAudit={onLogAudit}
        sessionRole={
          legacyRole === 'Admin' ? 'Administrator' : legacyRole
        }
        sessionWarehouseId={currentUser.assignedWarehouseId}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'orders') {
    return (
      <OrdersModule
        globalSearch={searchQuery}
        orders={sharedOrders}
        onOrdersChange={onOrdersChange}
        warehouses={sharedWarehouses}
        inventoryRecords={sharedInventory}
        isReadOnly={isAuditor}
        onReserveStock={onReserveStock}
        onReleaseStock={onReleaseStock}
        onShipStock={onShipStock}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'reservations' && !isCustomer) {
    return (
      <ReservationsModule
        key={`res-${currentUser.id}`}
        globalSearch={searchQuery}
        reservations={sharedReservations}
        onReservationsChange={onReservationsChange}
        warehouses={sharedWarehouses}
        sessionRole={legacyRole}
        sessionWarehouseId={currentUser.assignedWarehouseId}
        onReleaseStock={onReleaseStock}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'shipments') {
    return (
      <ShipmentsModule
        key={`shp-${currentUser.id}`}
        globalSearch={searchQuery}
        orders={sharedOrders}
        onOrdersChange={onOrdersChange}
        reservations={sharedReservations}
        onReservationsChange={onReservationsChange}
        warehouses={sharedWarehouses}
        shipments={sharedShipments}
        onShipmentsChange={onShipmentsChange}
        sessionRole={isCustomer ? 'Auditor' : legacyRole}
        sessionWarehouseId={currentUser.assignedWarehouseId}
        onShipStock={onShipStock}
        onReturnStock={onReturnStock}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'reconciliation' && !isCustomer) {
    return (
      <ReconciliationModule
        key={`rec-${currentUser.id}`}
        globalSearch={searchQuery}
        warehouses={sharedWarehouses}
        inventoryRecords={sharedInventory}
        sessionRole={legacyRole}
        sessionWarehouseId={currentUser.assignedWarehouseId}
        onApplyAdjustment={onApplyReconciliation}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'events' && !isCustomer) {
    return (
      <EventMonitoringModule
        globalSearch={searchQuery}
        warehouses={sharedWarehouses}
        onApplyEventDelta={onApplyEventDelta}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'audit-logs' && !isCustomer) {
    return (
      <AuditLogsModule
        key={`aud-${currentUser.id}`}
        logs={sharedAuditLogs}
        globalSearch={searchQuery}
        sessionRole={legacyRole}
        sessionWarehouseId={currentUser.assignedWarehouseId}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'users' && currentUser.role === 'Admin') {
    return (
      <UsersModule
        key={`usr-${currentUser.id}`}
        globalSearch={searchQuery}
        users={sharedUsers}
        onUsersChange={onUsersChange}
        warehouses={sharedWarehouses}
        auditLogs={sharedAuditLogs}
        sessionRole={currentUser.role}
        sessionWarehouseId={currentUser.assignedWarehouseId}
        onLogAudit={onLogAudit}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'settings' && currentUser.role === 'Admin') {
    return (
      <SettingsModule
        settings={securitySettings}
        onSaveSettings={onSaveSettings}
        onNotify={onNotify}
      />
    );
  }

  if (activeNav === 'profile' && isCustomer) {
    return <CustomerProfileView currentUser={currentUser} orders={sharedOrders} />;
  }

  if (
    activeNav === 'movements' &&
    (currentUser.role === 'Warehouse Operator' || isAuditor)
  ) {
    return (
      <StockMovementsView
        globalSearch={searchQuery}
        assignedWarehouseCode={
          currentUser.role === 'Warehouse Operator'
            ? currentUser.assignedWarehouseCode
            : null
        }
        readOnly={isAuditor}
      />
    );
  }

  if (activeNav === 'reports' && currentUser.role === 'Fulfilment Manager') {
    return (
      <FulfilmentReportsView
        warehouses={sharedWarehouses}
        orders={sharedOrders}
        onOpenExportModal={onOpenReportModal}
      />
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-2xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <Layers className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">
        {activeNavLabel} Module
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-500 leading-relaxed">
        Dedicated {activeNavLabel.toLowerCase()} workflows and API integrations.
      </p>
      <button
        type="button"
        onClick={() => onSelectNav('overview')}
        className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Overview</span>
      </button>
    </section>
  );
}
