
export function calculateOrderTotal(qty: number, unitPrice: number, discountPct: number, taxPct: number): number {
  const gross = qty * unitPrice;
  const discounted = gross * (1 - Math.max(0, Math.min(50, discountPct)) / 100);
  return Math.round(discounted * (1 + Math.max(0, taxPct) / 100));
}

export function exportErpCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const csv = [
    headers.join(','),
    ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
