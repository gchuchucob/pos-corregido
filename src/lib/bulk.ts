// Productos a granel: se venden por kilo o litro, con decimales, y se surten por costal.

export const UNIT_OPTIONS = [
  { value: 'pz', label: 'Pieza' },
  { value: 'kg', label: 'Kilo (granel)' },
  { value: 'lt', label: 'Litro (granel)' },
] as const;

/** Unidades que admiten cantidades con decimales. */
export function isBulkUnit(unit: string | undefined): boolean {
  return unit === 'kg' || unit === 'lt';
}

export function isBulk(product: { unit?: string }): boolean {
  return isBulkUnit(product.unit);
}

/** Redondea a 3 decimales (gramos), que es la precisión de la balanza. */
export const round3 = (n: number): number => Math.round(n * 1000) / 1000;

/** Redondea a centavos. */
export const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Cantidad que corresponde a un monto a un precio por unidad. */
export function qtyForAmount(amount: number, pricePerUnit: number): number {
  if (!(pricePerUnit > 0)) return 0;
  return round3(amount / pricePerUnit);
}

/** Texto para mostrar cantidades: "0.5 kg", "3 pz". */
export function formatQty(qty: number, unit: string | undefined): string {
  const shown = qty.toLocaleString('es-MX', { maximumFractionDigits: 3 });
  return isBulkUnit(unit) ? `${shown} ${unit}` : shown;
}

/** Paso de los botones + y − del carrito. */
export function qtyStep(product: { unit?: string }): number {
  return isBulk(product) ? 0.25 : 1;
}

/** Cantidad válida para el producto: enteros para piezas, hasta 3 decimales para granel. */
export function isValidQty(qty: number, unit: string | undefined): boolean {
  if (!Number.isFinite(qty) || qty <= 0) return false;
  if (isBulkUnit(unit)) return round3(qty) === qty;
  return Number.isInteger(qty);
}
