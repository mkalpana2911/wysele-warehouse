import { useMemo, useState } from 'react';
import { AlertTriangle, MapPin, Plus, Shield, Truck } from 'lucide-react';
import { buildTimelineForStatus } from '../../data/mockOrdersData';
import { INITIAL_SHIPMENTS } from '../../data/mockShipmentsData';
import type {
  ManagedOrder,
  OrderWarehouseAllocation,
} from '../../types/orders';
import type { StockReservation } from '../../types/reservations';
import type {
  FailedRecoveryStatus,
  ShipmentItem,
  ShipmentRecord,
  ShipmentRole,
  ShipmentTrackingInfo,
} from '../../types/shipments';
import type { WarehouseRecord } from '../../types/warehouses';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { CreateShipmentModal } from './CreateShipmentModal';
import { FailedShipmentsPanel } from './FailedShipmentsPanel';
import { ShipmentDetailsView } from './ShipmentDetailsView';
import { ShipmentsTable } from './ShipmentsTable';
import {
  ShipmentsOverviewCharts,
  ShipmentsSummaryCards,
  ShipmentsTrackingTable,
} from './ShipmentsOverviewPanels';
import {
  applyDispatchToOrders,
  applyDispatchToReservations,
  buildShippedAllocations,
} from './shipmentDispatchHelper';
import { TrackingModal } from './TrackingModal';

interface ShipmentsModuleProps {
  globalSearch: string;
  orders: ManagedOrder[];
  onOrdersChange: React.Dispatch<React.SetStateAction<ManagedOrder[]>>;
  reservations: StockReservation[];
  onReservationsChange: React.Dispatch<
    React.SetStateAction<StockReservation[]>
  >;
  warehouses: WarehouseRecord[];
  shipments?: ShipmentRecord[];
  onShipmentsChange?: React.Dispatch<React.SetStateAction<ShipmentRecord[]>>;
  sessionRole?: ShipmentRole;
  sessionWarehouseId?: string | null;
  onShipStock: (allocations: OrderWarehouseAllocation[]) => void;
  onReturnStock: (
    warehouseId: string,
    items: Array<{ productId: string; qty: number }>
  ) => void;
  onNotify: (message: string) => void;
}

type ShipmentTab = 'listing' | 'tracking' | 'failed';
const ROLES: ShipmentRole[] = ['Admin', 'Fulfilment Manager', 'Warehouse Operator', 'Auditor'];

export function ShipmentsModule({
  globalSearch,
  orders,
  onOrdersChange,
  reservations,
  onReservationsChange,
  warehouses,
  shipments: controlledShipments,
  onShipmentsChange,
  sessionRole,
  sessionWarehouseId,
  onShipStock,
  onReturnStock,
  onNotify,
}: ShipmentsModuleProps) {
  const [internalShipments, setInternalShipments] =
    useState<ShipmentRecord[]>(INITIAL_SHIPMENTS);
  const shipments = controlledShipments ?? internalShipments;
  const setShipments = onShipmentsChange ?? setInternalShipments;
  const [role, setRole] = useState<ShipmentRole>(sessionRole ?? 'Admin');
  const assignedWarehouseId = sessionWarehouseId ?? 'wh-01';

  const [activeTab, setActiveTab] = useState<ShipmentTab>('listing');
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [dispatchTarget, setDispatchTarget] = useState<ShipmentRecord | null>(null);
  const [trackingTarget, setTrackingTarget] = useState<ShipmentRecord | null>(null);

  const canCreate = role !== 'Auditor';

  const summary = useMemo(
    () => ({
      total: shipments.length,
      pendingDispatch: shipments.filter((s) => s.status === 'Pending Dispatch').length,
      readyToShip: shipments.filter((s) => s.status === 'Ready to Ship').length,
      inTransit: shipments.filter((s) => s.status === 'In Transit').length,
      delivered: shipments.filter((s) => s.status === 'Delivered').length,
      failed: shipments.filter((s) => s.status === 'Failed').length,
    }),
    [shipments]
  );

  const chartData = useMemo(
    () => [
      { name: 'Pending', count: summary.pendingDispatch, color: '#f59e0b' },
      { name: 'Ready', count: summary.readyToShip, color: '#0ea5e9' },
      { name: 'In Transit', count: summary.inTransit, color: '#4f46e5' },
      { name: 'Delivered', count: summary.delivered, color: '#10b981' },
      { name: 'Failed', count: summary.failed, color: '#e11d48' },
    ],
    [summary]
  );

  const recentActivities = useMemo(
    () =>
      shipments
        .flatMap((s) =>
          s.timeline.map((t) => ({ ...t, shipmentId: s.id, orderId: s.orderId }))
        )
        .slice(0, 6),
    [shipments]
  );

  const selectedShipment = useMemo(
    () => shipments.find((s) => s.id === selectedShipmentId) ?? null,
    [shipments, selectedShipmentId]
  );

  const handleCreateShipment = (payload: {
    order: ManagedOrder;
    warehouseId: string;
    warehouseName: string;
    items: ShipmentItem[];
    carrierName: string;
    expectedDeliveryDate: string;
  }) => {
    const nextNum = 3022 + shipments.length;
    const newId = `SHP-2026-${nextNum}`;
    const totalQty = payload.items.reduce((sum, i) => sum + i.shippedQty, 0);
    const newShipment: ShipmentRecord = {
      id: newId,
      orderId: payload.order.id,
      customerName: payload.order.customer.name,
      customerAddress: payload.order.customer.deliveryAddress,
      warehouseId: payload.warehouseId,
      warehouseName: payload.warehouseName,
      items: payload.items,
      totalQuantity: totalQty,
      createdDate: '17 Dec 2026, Just now',
      createdDateIso: new Date().toISOString().slice(0, 10),
      dispatchDate: 'Pending',
      expectedDeliveryDate: payload.expectedDeliveryDate,
      status: 'Pending Dispatch',
      stockDeducted: false,
      tracking: {
        trackingNumber: `TRK-${nextNum}`,
        carrierName: payload.carrierName,
        currentLocation: payload.warehouseName,
        deliveryStatus: 'Shipment Created — Packing',
      },
      timeline: [
        {
          id: `st-${Date.now()}`,
          event: 'Shipment created',
          description: `Created shipment ${newId} (${totalQty} units) for ${payload.order.id}.`,
          timestamp: 'Just now',
          actor: role,
        },
      ],
    };
    setShipments((prev) => [newShipment, ...prev]);
    setCreateOpen(false);
    onNotify(`Shipment ${newId} created (stock will be deducted upon dispatch).`);
  };

  const handleMarkReady = (shipment: ShipmentRecord) => {
    if (shipment.status !== 'Pending Dispatch') return;
    setShipments((prev) =>
      prev.map((s) =>
        s.id === shipment.id
          ? {
              ...s,
              status: 'Ready to Ship',
              tracking: {
                ...s.tracking,
                deliveryStatus: 'Packed & Ready for Carrier Pickup',
              },
              timeline: [
                ...s.timeline,
                {
                  id: `st-${Date.now()}`,
                  event: 'Shipment packed',
                  description: 'Items verified and marked Ready to Ship.',
                  timestamp: 'Just now',
                  actor: role,
                },
              ],
            }
          : s
      )
    );
    onNotify(`Shipment ${shipment.id} marked Ready to Ship.`);
  };

  const handleConfirmDispatch = () => {
    if (!dispatchTarget) return;
    if (dispatchTarget.status !== 'Ready to Ship' || dispatchTarget.stockDeducted) {
      onNotify(`Shipment ${dispatchTarget.id} cannot be dispatched again.`);
      setDispatchTarget(null);
      return;
    }

    onShipStock(buildShippedAllocations(dispatchTarget));
    onOrdersChange((prev) => applyDispatchToOrders(prev, dispatchTarget));
    onReservationsChange((prev) =>
      applyDispatchToReservations(prev, dispatchTarget, role)
    );
    setShipments((prev) =>
      prev.map((s) =>
        s.id === dispatchTarget.id
          ? {
              ...s,
              status: 'In Transit',
              stockDeducted: true,
              dispatchDate: '17 Dec 2026, Just now',
              tracking: {
                ...s.tracking,
                deliveryStatus: 'Dispatched & In Transit',
              },
              timeline: [
                ...s.timeline,
                {
                  id: `st-${Date.now()}`,
                  event: 'Shipment dispatched',
                  description: `Dispatched ${s.totalQuantity} units; on-hand and reserved stock updated.`,
                  timestamp: 'Just now',
                  actor: role,
                },
              ],
            }
          : s
      )
    );
    onNotify(
      `Shipment ${dispatchTarget.id} dispatched (${dispatchTarget.totalQuantity} units deducted).`
    );
    setDispatchTarget(null);
  };

  const handleMarkDelivered = (shipment: ShipmentRecord) => {
    if (shipment.status !== 'In Transit') return;
    setShipments((prev) =>
      prev.map((s) =>
        s.id === shipment.id
          ? {
              ...s,
              status: 'Delivered',
              tracking: {
                ...s.tracking,
                currentLocation: s.customerAddress,
                deliveryStatus: 'Delivered & Signed',
              },
              timeline: [
                ...s.timeline,
                {
                  id: `st-${Date.now()}`,
                  event: 'Shipment delivered',
                  description: `Delivered to ${s.customerName}.`,
                  timestamp: 'Just now',
                  actor: role,
                },
              ],
            }
          : s
      )
    );
    onOrdersChange((prev) =>
      prev.map((ord) => {
        if (ord.id !== shipment.orderId) return ord;
        const allShipped = ord.items.every((i) => i.shippedQty >= i.requestedQty);
        if (!allShipped) return ord;
        return {
          ...ord,
          status: 'Delivered',
          timeline: buildTimelineForStatus('Delivered', ord.orderDate),
        };
      })
    );
    onNotify(`Shipment ${shipment.id} marked as Delivered.`);
  };

  const handleMarkFailed = (shipment: ShipmentRecord, reason: string) => {
    if (shipment.status !== 'In Transit') return;
    setShipments((prev) =>
      prev.map((s) =>
        s.id === shipment.id
          ? {
              ...s,
              status: 'Failed',
              failureReason: reason,
              failureDate: '17 Dec 2026, Just now',
              recoveryStatus: 'Pending Action',
              tracking: {
                ...s.tracking,
                deliveryStatus: 'Delivery Failed — Recovery Required',
              },
              timeline: [
                ...s.timeline,
                {
                  id: `st-${Date.now()}`,
                  event: 'Shipment failed',
                  description: reason,
                  timestamp: 'Just now',
                  actor: role,
                },
              ],
            }
          : s
      )
    );
    onNotify(`Shipment ${shipment.id} marked as Failed.`);
  };

  const handleRecoverFailed = (
    shipment: ShipmentRecord,
    action: Exclude<FailedRecoveryStatus, 'Pending Action'>
  ) => {
    if (shipment.recoveryStatus && shipment.recoveryStatus !== 'Pending Action') {
      onNotify(`Recovery already completed for ${shipment.id}.`);
      return;
    }
    const pushTimeline = (desc: string) => ({
      id: `st-${Date.now()}`,
      event: 'Recovery action applied' as const,
      description: desc,
      timestamp: 'Just now',
      actor: role,
    });
    if (action === 'Retried') {
      setShipments((prev) => prev.map((s) => s.id === shipment.id ? { ...s, status: 'In Transit', recoveryStatus: 'Retried', tracking: { ...s.tracking, deliveryStatus: 'Dispatch Retried — In Transit' }, timeline: [...s.timeline, pushTimeline('Retry dispatch initiated (no duplicate stock deduction).')] } : s));
      onNotify(`Retry dispatch initiated for ${shipment.id}.`);
      return;
    }
    if (action === 'Returned to Stock') {
      onReturnStock(shipment.warehouseId, shipment.items.map((i) => ({ productId: i.productId, qty: i.shippedQty })));
      setShipments((prev) => prev.map((s) => s.id === shipment.id ? { ...s, recoveryStatus: 'Returned to Stock', tracking: { ...s.tracking, currentLocation: s.warehouseName, deliveryStatus: 'Returned to Warehouse Stock' }, timeline: [...s.timeline, pushTimeline(`Returned ${s.totalQuantity} units to ${s.warehouseName} available inventory.`)] } : s));
      onNotify(`Returned ${shipment.totalQuantity} units from ${shipment.id} to warehouse stock.`);
      return;
    }
    setShipments((prev) => prev.map((s) => s.id === shipment.id ? { ...s, recoveryStatus: 'Manual Review', timeline: [...s.timeline, pushTimeline('Flagged for manual operations review.')] } : s));
    onNotify(`Shipment ${shipment.id} flagged for manual review.`);
  };

  const handleSaveTracking = (
    shipmentId: string,
    tracking: ShipmentTrackingInfo,
    expectedDeliveryDate: string
  ) => {
    setShipments((prev) =>
      prev.map((s) => (s.id === shipmentId ? { ...s, tracking, expectedDeliveryDate } : s))
    );
    onNotify(`Tracking updated for ${shipmentId}.`);
  };

  void reservations;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Shipments Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Create partial or full shipments, dispatch from warehouses, and track carrier delivery status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs">
            <Shield className="h-3.5 w-3.5 text-indigo-600" />
            <span className="text-slate-500">Role:</span>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value as ShipmentRole);
                setSelectedShipmentId(null);
              }}
              aria-label="Simulated shipment role"
              className="cursor-pointer bg-transparent font-semibold text-slate-900 focus:outline-none"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          {canCreate && !selectedShipment && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span>Create Shipment</span>
            </button>
          )}
        </div>
      </div>

      <ShipmentsSummaryCards summary={summary} />

      {selectedShipment ? (
        <ShipmentDetailsView
          shipment={selectedShipment}
          role={role}
          onBack={() => setSelectedShipmentId(null)}
          onMarkReady={handleMarkReady}
          onRequestDispatch={(shp) => setDispatchTarget(shp)}
          onMarkDelivered={handleMarkDelivered}
          onMarkFailed={handleMarkFailed}
          onOpenTrackingModal={(shp) => setTrackingTarget(shp)}
        />
      ) : (
        <>
          <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200">
            {[
              { id: 'listing' as const, label: 'Shipments', icon: Truck },
              { id: 'tracking' as const, label: 'Shipment Tracking', icon: MapPin },
              { id: 'failed' as const, label: `Failed Shipments (${summary.failed})`, icon: AlertTriangle },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
                    activeTab === t.id
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'listing' && (
            <div className="space-y-6">
              <ShipmentsOverviewCharts chartData={chartData} recentActivities={recentActivities} />
              <ShipmentsTable
                shipments={shipments}
                warehouses={warehouses}
                globalSearch={globalSearch}
                role={role}
                assignedWarehouseId={assignedWarehouseId}
                onViewDetails={(shp) => setSelectedShipmentId(shp.id)}
              />
            </div>
          )}

          {activeTab === 'tracking' && (
            <ShipmentsTrackingTable
              shipments={shipments}
              role={role}
              assignedWarehouseId={assignedWarehouseId}
              onUpdateTracking={(shp) => setTrackingTarget(shp)}
            />
          )}

          {activeTab === 'failed' && (
            <FailedShipmentsPanel
              shipments={shipments}
              role={role}
              assignedWarehouseId={assignedWarehouseId}
              onViewDetails={(shp) => setSelectedShipmentId(shp.id)}
              onRecoverFailed={handleRecoverFailed}
            />
          )}
        </>
      )}

        {createOpen && <CreateShipmentModal open={createOpen} orders={orders} onClose={() => setCreateOpen(false)} onCreateShipment={handleCreateShipment} />}
        <ConfirmDialog open={Boolean(dispatchTarget)} title={dispatchTarget ? `Dispatch Shipment ${dispatchTarget.id}?` : 'Dispatch Shipment'} description={dispatchTarget ? `Dispatching will deduct ${dispatchTarget.totalQuantity} units from on-hand and reserved inventory at ${dispatchTarget.warehouseName} and update order ${dispatchTarget.orderId}.` : ''} confirmLabel="Confirm Dispatch" variant="warning" onConfirm={handleConfirmDispatch} onCancel={() => setDispatchTarget(null)} />
        {trackingTarget && <TrackingModal open={Boolean(trackingTarget)} shipment={trackingTarget} onClose={() => setTrackingTarget(null)} onSave={handleSaveTracking} />}
    </div>
  );
}
