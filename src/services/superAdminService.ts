import type { SuperAdminPaymentRecord, SuperAdminPlanConfig } from '../types/superAdmin';
import type { TenantAccount } from '../types/saas';

export function formatCurrencyInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function calculateRevenueSummary(
  tenants: TenantAccount[],
  payments: SuperAdminPaymentRecord[]
) {
  const mrr = tenants
    .filter((t) => t.status === 'Active')
    .reduce((sum, t) => sum + t.monthlyPrice, 0);
  const collected = payments
    .filter((p) => p.status === 'Successful')
    .reduce((sum, p) => sum + p.amount, 0);
  const pending = payments
    .filter((p) => p.status === 'Pending')
    .reduce((sum, p) => sum + p.amount, 0);
  const refunded = payments
    .filter((p) => p.status === 'Refunded')
    .reduce((sum, p) => sum + p.amount, 0);

  return { mrr, collected, pending, refunded };
}

export function validatePlanConfig(plan: Partial<SuperAdminPlanConfig>): string | null {
  if (!plan.name?.trim()) return 'Plan name is required.';
  if ((plan.monthlyPrice ?? -1) < 0 || (plan.yearlyPrice ?? -1) < 0) {
    return 'Pricing cannot be negative.';
  }
  if ((plan.warehouseLimit ?? 0) < 1 || (plan.employeeLimit ?? 0) < 1) {
    return 'Warehouse and employee limits must be at least 1.';
  }
  if ((plan.trialDays ?? -1) < 0) return 'Trial duration cannot be negative.';
  return null;
}

export function exportSuperAdminCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
