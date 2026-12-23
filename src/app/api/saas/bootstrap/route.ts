import { NextResponse } from 'next/server';
import {
  requireSaasAuth,
  resolveAuthorizedTenantId,
} from '../../../../lib/jwtAuth';
import { stripEmployeeSecrets, stripTenantSecrets } from '../../../../lib/passwordHash';
import { loadSaasState } from '../../../../lib/saasRepository';

export async function GET(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const scope = resolveAuthorizedTenantId(
    auth.session,
    searchParams.get('tenantId')
  );
  if (!scope.ok) return scope.response;

  const result = await loadSaasState(scope.tenantId);
  const allowedWhIds = new Set(
    auth.session.assignedWarehouseIds?.length
      ? auth.session.assignedWarehouseIds
      : auth.session.assignedWarehouseId
        ? [auth.session.assignedWarehouseId]
        : []
  );

  const restrictWarehouses =
    auth.session.role !== 'SaaS Super Admin' &&
    auth.session.role !== 'Warehouse Owner' &&
    !auth.session.allWarehouses &&
    allowedWhIds.size > 0;

  return NextResponse.json({
    ...result,
    data: {
      ...result.data,
      tenants: stripTenantSecrets(result.data.tenants),
      warehouses: restrictWarehouses
        ? result.data.warehouses.filter((w) => allowedWhIds.has(w.id))
        : result.data.warehouses,
      inventory: restrictWarehouses
        ? result.data.inventory.filter((i) => allowedWhIds.has(i.warehouseId))
        : result.data.inventory,
      tasks: restrictWarehouses
        ? result.data.tasks.filter((t) => allowedWhIds.has(t.warehouseId))
        : result.data.tasks,
      employees: stripEmployeeSecrets(result.data.employees),
    },
  });
}
