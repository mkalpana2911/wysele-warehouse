import type { InvStockBalance } from '../types/inventoryModule';

export function computeAvailableStock(item: InvStockBalance): number {
  return Math.max(0, item.onHand - item.reserved);
}

export function generateSkuCode(prefix: string, name: string, count: number): string {
  const clean = name
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, 'X');
  return `${prefix}-${clean}-${String(100 + count)}`;
}

export function generateBarcodeValue(sku: string): string {
  const digits = sku
    .split('')
    .map((ch) => ch.charCodeAt(0) % 10)
    .join('')
    .slice(0, 10)
    .padEnd(10, '7');
  return `890${digits}`;
}

export function exportInventoryCsv(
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
