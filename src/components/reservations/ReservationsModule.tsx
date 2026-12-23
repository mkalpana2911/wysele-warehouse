import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Boxes,
  CheckCircle2,
  Clock,
  RotateCcw,
  Shield,
  X,
} from 'lucide-react';
import { INITIAL_RESERVATION_POLICY } from '../../data/mockReservationsData';
import type { OrderWarehouseAllocation } from '../../types/orders';
import type {
  ReservationPolicy,
  ReservationRole,
  StockReservation,
} from '../../types/reservations';
import type { WarehouseRecord } from '../../types/warehouses';
import { ExpiredReservationsPanel } from './ExpiredReservationsPanel';
import { ReservationDetailsView } from './ReservationDetailsView';
import { ReservationPolicyPanel } from './ReservationPolicyModal';
import { ReservationsTable } from './ReservationsTable';

interface ReservationsModuleProps {
  globalSearch: string;
  reservations: StockReservation[];
  onReservationsChange: React.Dispatch<React.SetStateAction<StockReservation[]>>;
  warehouses: WarehouseRecord[];
  sessionRole?: ReservationRole;
  sessionWarehouseId?: string | null;
  onReleaseStock: (allocations: OrderWarehouseAllocation[]) => void;
  onNotify: (message: string) => void;
}

const ROLES: ReservationRole[] = [
  'Admin',
  'Fulfilment Manager',
  'Warehouse Operator',
  'Auditor',
];

export function ReservationsModule({
  globalSearch,
  reservations,
  onReservationsChange: setReservations,
  warehouses,
  sessionRole,
  sessionWarehouseId,
  onReleaseStock,
  onNotify,
}: ReservationsModuleProps) {
  const [policy, setPolicy] = useState<ReservationPolicy>(
    INITIAL_RESERVATION_POLICY
  );
  const [role, setRole] = useState<ReservationRole>(sessionRole ?? 'Admin');
  const assignedWarehouseId = sessionWarehouseId ?? 'wh-01';

  const [selectedReservationId, setSelectedReservationId] = useState<
    string | null
  >(null);
  const [releaseTarget, setReleaseTarget] = useState<StockReservation | null>(
    null
  );

  const summary = useMemo(() => {
    const activeReservations = reservations.filter(
      (r) => r.status === 'Active' || r.status === 'Partially Fulfilled'
    ).length;
    const totalReservedUnits = reservations.reduce(
      (sum, r) => sum + r.remainingReservedQty,
      0
    );
    const expiringSoon = reservations.filter(
      (r) =>
        (r.status === 'Active' || r.status === 'Partially Fulfilled') &&
        r.isExpiringSoon
    ).length;
    const expiredCount = reservations.filter(
      (r) => r.status === 'Expired'
    ).length;
    const releasedCount = reservations.filter(
      (r) => r.status === 'Released'
    ).length;
    const fulfilledCount = reservations.filter(
      (r) => r.status === 'Fulfilled'
    ).length;

    return {
      activeReservations,
      totalReservedUnits,
      expiringSoon,
      expiredCount,
      releasedCount,
      fulfilledCount,
    };
  }, [reservations]);

  const selectedReservation = useMemo(
    () => reservations.find((r) => r.id === selectedReservationId) ?? null,
    [reservations, selectedReservationId]
  );

  const handleConfirmRelease = () => {
    if (!releaseTarget) return;

    // Guard against invalid status transitions
    if (
      releaseTarget.status !== 'Active' &&
      releaseTarget.status !== 'Partially Fulfilled'
    ) {
      onNotify(
        `Cannot release ${releaseTarget.id}: status is ${releaseTarget.status}.`
      );
      setReleaseTarget(null);
      return;
    }
    if (releaseTarget.remainingReservedQty <= 0) {
      onNotify(`Reservation ${releaseTarget.id} has no remaining units.`);
      setReleaseTarget(null);
      return;
    }

    const allocationsToRelease: OrderWarehouseAllocation[] =
      releaseTarget.items
        .filter((i) => i.remainingReservedQty > 0)
        .map((i) => ({
          id: `rel-${i.id}`,
          warehouseId: i.warehouseId,
          warehouseName: i.warehouseName,
          productId: i.productId,
          productName: i.productName,
          sku: i.sku,
          allocatedQty: i.reservedQty,
          reservedQty: i.remainingReservedQty,
          shippedQty: i.fulfilledQty,
          status: 'Released',
        }));

    const releasedUnits = releaseTarget.remainingReservedQty;
    onReleaseStock(allocationsToRelease);

    setReservations((prev) =>
      prev.map((res) =>
        res.id === releaseTarget.id
          ? {
              ...res,
              status: 'Released',
              remainingReservedQty: 0,
              items: res.items.map((item) => ({
                ...item,
                remainingReservedQty: 0,
              })),
              timeline: [
                ...res.timeline,
                {
                  id: `rt-${Date.now()}`,
                  event: 'Reservation released',
                  description: `Released ${releasedUnits} reserved units back to Available Stock (On-Hand unchanged).`,
                  timestamp: 'Just now',
                  actor: role,
                },
              ],
            }
          : res
      )
    );

    onNotify(
      `Released ${releasedUnits} units from ${releaseTarget.id} to Available Stock.`
    );
    setReleaseTarget(null);
  };

  const handleProcessExpired = (reservation: StockReservation) => {
    if (
      reservation.status !== 'Expired' ||
      reservation.expiredProcessed ||
      reservation.remainingReservedQty <= 0
    ) {
      onNotify(
        `Reservation ${reservation.id} has already been processed or has no remaining stock.`
      );
      return;
    }

    const allocationsToRelease: OrderWarehouseAllocation[] = reservation.items
      .filter((i) => i.remainingReservedQty > 0)
      .map((i) => ({
        id: `exp-${i.id}`,
        warehouseId: i.warehouseId,
        warehouseName: i.warehouseName,
        productId: i.productId,
        productName: i.productName,
        sku: i.sku,
        allocatedQty: i.reservedQty,
        reservedQty: i.remainingReservedQty,
        shippedQty: i.fulfilledQty,
        status: 'Released',
      }));

    const releasedUnits = reservation.remainingReservedQty;
    onReleaseStock(allocationsToRelease);

    setReservations((prev) =>
      prev.map((res) =>
        res.id === reservation.id
          ? {
              ...res,
              expiredProcessed: true,
              remainingReservedQty: 0,
              items: res.items.map((item) => ({
                ...item,
                remainingReservedQty: 0,
              })),
              timeline: [
                ...res.timeline,
                {
                  id: `rt-${Date.now()}`,
                  event: 'Expired stock released',
                  description: `Processed expired reservation and released ${releasedUnits} units to Available Stock.`,
                  timestamp: 'Just now',
                  actor: role,
                },
              ],
            }
          : res
      )
    );

    onNotify(
      `Processed expired ${reservation.id}: ${releasedUnits} units returned to Available Stock.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Role Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Reservations Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor active stock reservations, manage expiry policies, and
            release unfulfilled allocations across warehouses.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs self-start lg:self-auto">
          <Shield className="h-3.5 w-3.5 text-indigo-600" />
          <span className="text-slate-500">Role:</span>
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value as ReservationRole);
              setSelectedReservationId(null);
            }}
            aria-label="Simulated reservation role"
            className="font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Role Context Notice */}
      {role === 'Warehouse Operator' && (
        <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs text-sky-800">
          <strong>Operator Scope:</strong> Viewing reservations assigned to{' '}
          <span className="font-semibold">Warehouse 01 – Hyderabad</span>.
          Releasing reservations requires Admin or Fulfilment Manager access.
        </div>
      )}
      {role === 'Auditor' && (
        <div className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs text-slate-700">
          <strong>Auditor Mode (Read-Only):</strong> You can inspect
          reservations and timelines. Release and policy actions are disabled.
        </div>
      )}

      {/* 6 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Active Reservations
            </span>
            <BookmarkCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summary.activeReservations}
          </p>
          <p className="mt-1 text-[11px] text-indigo-600 font-medium">
            Active &amp; partial
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Reserved Units
            </span>
            <Boxes className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summary.totalReservedUnits}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Held across warehouses
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Expiring Soon
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-amber-600 tabular-nums">
            {summary.expiringSoon}
          </p>
          <p className="mt-1 text-[11px] text-amber-600 font-medium">
            Within 24 hours
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Expired Reservations
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-rose-600 tabular-nums">
            {summary.expiredCount}
          </p>
          <p className="mt-1 text-[11px] text-rose-600 font-medium">
            Past expiry window
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Released Reservations
            </span>
            <RotateCcw className="h-4 w-4 text-slate-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {summary.releasedCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Returned to available
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Fulfilled Reservations
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-emerald-600 tabular-nums">
            {summary.fulfilledCount}
          </p>
          <p className="mt-1 text-[11px] text-emerald-600 font-medium">
            Completed fulfilment
          </p>
        </div>
      </div>

      {/* Main Content: Details OR Table + Expired + Policy */}
      {selectedReservation ? (
        <ReservationDetailsView
          reservation={selectedReservation}
          role={role}
          onBack={() => setSelectedReservationId(null)}
          onRequestRelease={(res) => setReleaseTarget(res)}
          onProcessExpired={handleProcessExpired}
        />
      ) : (
        <div className="space-y-6">
          <ReservationsTable
            reservations={reservations}
            warehouses={warehouses}
            globalSearch={globalSearch}
            role={role}
            assignedWarehouseId={assignedWarehouseId}
            onViewDetails={(res) => setSelectedReservationId(res.id)}
            onRequestRelease={(res) => setReleaseTarget(res)}
            onProcessExpired={handleProcessExpired}
          />

          <ExpiredReservationsPanel
            reservations={reservations}
            role={role}
            assignedWarehouseId={assignedWarehouseId}
            onProcessExpired={handleProcessExpired}
            onViewDetails={(res) => setSelectedReservationId(res.id)}
          />

          <ReservationPolicyPanel
            policy={policy}
            role={role}
            onUpdateDuration={(hours) => {
              setPolicy((prev) => ({ ...prev, defaultDurationHours: hours }));
              onNotify(
                `Demo reservation duration updated to ${hours} hours.`
              );
            }}
          />
        </div>
      )}

      {/* Release Confirmation Modal showing products & quantities */}
      {releaseTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="release-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h4
                  id="release-modal-title"
                  className="text-sm font-semibold text-slate-900"
                >
                  Release Reservation {releaseTarget.id}?
                </h4>
                <p className="mt-0.5 text-xs text-slate-500">
                  Order {releaseTarget.orderId} &middot;{' '}
                  {releaseTarget.warehouseName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReleaseTarget(null)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <p className="text-xs text-slate-600">
                The following reserved quantities will be released back to{' '}
                <strong>Available Stock</strong>. On-hand stock will remain
                unchanged:
              </p>

              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                {releaseTarget.items
                  .filter((i) => i.remainingReservedQty > 0)
                  .map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between py-1.5 first:pt-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {item.productName}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {item.sku}
                        </p>
                      </div>
                      <span className="font-bold text-amber-700 tabular-nums">
                        {item.remainingReservedQty} units
                      </span>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setReleaseTarget(null)}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRelease}
                className="rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
              >
                Confirm Release
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
