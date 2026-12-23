import type { TenantInventoryItem, TenantWarehouse } from '../types/saas';

export function computeWmAvailable(item: TenantInventoryItem): number {
  return Math.max(0, item.onHand - item.reserved);
}

export function computeCapacityPct(wh?: TenantWarehouse): number {
  if (!wh || wh.capacityUnits <= 0) return 0;
  return Math.min(100, Math.round((wh.totalUnits / wh.capacityUnits) * 100));
}

export function exportWmCsv(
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
