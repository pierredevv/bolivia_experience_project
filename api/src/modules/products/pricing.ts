/**
 * Precio unitario (por persona) de un producto, en su moneda nativa (BOB).
 *
 * Prioridad: tramo que cubre el tamaño del grupo > precio por adulto > precio
 * base. Las experiencias se cargan con `pricePerAdult` y dejan `price` en 0,
 * así que usar solo `price` las cobraba gratis.
 */
export function unitPriceFor(
  product: {
    price?: unknown;
    pricePerAdult?: unknown;
    tramosPrecioJson?: string | null;
  },
  partySize: number,
): number {
  for (const tramo of parseTramos(product.tramosPrecioJson)) {
    const min = Number(tramo?.min ?? 1);
    const max = tramo?.max == null ? Infinity : Number(tramo.max);
    const precio = Number(tramo?.precio);
    if (partySize >= min && partySize <= max && precio > 0) return precio;
  }
  const perAdult = Number(product.pricePerAdult ?? 0);
  return perAdult > 0 ? perAdult : Number(product.price ?? 0);
}

function parseTramos(raw?: string | null): any[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
