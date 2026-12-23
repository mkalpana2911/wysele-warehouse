import type { Product, ProductCategory } from '../types/products';

function sanitizeSegment(value: string, fallback: string): string {
  const cleaned = value
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 3);
  return cleaned.length >= 2 ? cleaned : fallback;
}

export function generateDeterministicSku(
  category: ProductCategory | undefined,
  productName: string,
  existingProducts: Product[]
): string {
  const catCode = category ? category.code.toUpperCase().slice(0, 4) : 'GEN';
  const words = productName.trim().split(/\s+/).filter(Boolean);
  const subCode =
    words.length >= 2
      ? sanitizeSegment(words[1], sanitizeSegment(words[0], 'PRD'))
      : sanitizeSegment(words[0] ?? '', 'PRD');

  const existingSkus = new Set(
    existingProducts.map((p) => p.sku.trim().toUpperCase())
  );

  let maxSeq = 0;
  for (const product of existingProducts) {
    const match = product.sku.match(/-(\d{4})$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }

  let nextSeq = maxSeq + 1;
  let candidate = `${catCode}-${subCode}-${String(nextSeq).padStart(4, '0')}`;
  while (existingSkus.has(candidate)) {
    nextSeq += 1;
    candidate = `${catCode}-${subCode}-${String(nextSeq).padStart(4, '0')}`;
  }

  return candidate;
}
