import { describe, it, expect } from 'vitest';
import { qtyForAmount, formatQty, isValidQty, round3, isBulk, qtyStep } from './bulk';
import { computeLine, computeCartTotals } from './cartMath';
import { CartItem, Product } from '../types';

const product = (over: Partial<Product> = {}): Product => ({
  id: 'p1', name: 'Frijol', sku: 'FRI', barcode: '', category: 'Granos', price: 40, cost: 30,
  stock: 10, minStock: 2, unit: 'kg', location: '', taxRate: 0, ...over,
});

describe('granel', () => {
  it('convierte un monto en kilos', () => {
    expect(qtyForAmount(20, 40)).toBe(0.5);
    expect(qtyForAmount(10, 40)).toBe(0.25);
  });

  it('muestra cantidades sin ceros de más', () => {
    expect(formatQty(0.5, 'kg')).toBe('0.5 kg');
    expect(formatQty(3, 'pz')).toBe('3');
  });

  it('solo acepta decimales en kilos y litros', () => {
    expect(isValidQty(0.25, 'kg')).toBe(true);
    expect(isValidQty(0.25, 'pz')).toBe(false);
    expect(isValidQty(0.0005, 'kg')).toBe(false);
  });

  it('usa paso de cuarto de kilo solo en granel', () => {
    expect(isBulk(product())).toBe(true);
    expect(qtyStep(product())).toBe(0.25);
    expect(qtyStep(product({ unit: 'pz' }))).toBe(1);
  });

  it('cobra el importe exacto cuando la venta es por monto', () => {
    // Precio 37.50 por kilo: $20 da 0.533 kg, pero se cobran exactamente $20.
    const item: CartItem = { product: product({ price: 37.5 }), quantity: round3(20 / 37.5), discountPercentage: 0, amountOverride: 20 };
    expect(computeLine(item, 0).base).toBe(20);
    expect(computeCartTotals([item], 0).total).toBe(20);
  });

  it('calcula por cantidad cuando no hay importe fijo', () => {
    const item: CartItem = { product: product({ price: 40 }), quantity: 0.5, discountPercentage: 0 };
    expect(computeLine(item, 0).base).toBe(20);
  });
});
