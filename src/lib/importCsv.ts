import { Product } from '../types';

/** Lee CSV con comillas, saltos de línea de Windows o Unix, BOM y separador "," o ";" (Excel en español). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, '');
  const firstLine = src.split(/\r?\n/)[0] ?? '';
  const sep = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === sep) {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += c;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter(r => r.some(c => c.trim() !== ''));
}

const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase().replace(/[\s-]+/g, '_');

/** Acepta los encabezados de la exportación y algunos alternos. */
const COLUMN: Record<string, keyof Omit<Product, 'id'>> = {
  nombre: 'name', name: 'name',
  sku: 'sku',
  codigo_barras: 'barcode', codigo: 'barcode', barcode: 'barcode',
  categoria: 'category', category: 'category',
  precio: 'price', precio_venta: 'price', price: 'price',
  costo: 'cost', cost: 'cost',
  stock: 'stock',
  min_stock: 'minStock', stock_minimo: 'minStock',
  ubicacion: 'location', location: 'location',
  iva: 'taxRate', tasa_iva: 'taxRate',
  unidad: 'unit', unit: 'unit',
  descripcion: 'description', description: 'description',
};

/** Convierte "$1,250.50", "12,50" o " 7 " en número; vacío devuelve null. */
function toNumber(raw: string): number | null {
  let s = raw.replace(/\$/g, '').replace(/\s/g, '');
  if (s === '') return null;
  if (s.includes(',') && !s.includes('.')) s = s.replace(',', '.');
  else s = s.replace(/,/g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Excel o la exportación pueden anteponer ' a textos que parecen fórmulas. */
const unescapeFormula = (s: string) => s.replace(/^'(?=[=+\-@])/, '');

export type ImportedProduct = Omit<Product, 'id'>;

export interface ImportResult {
  items: ImportedProduct[];
  errors: string[];
}

/** Valida un CSV de productos. Las filas con error se reportan y no se importan. */
export function parseProductsCsv(text: string, defaultTaxRate: number): ImportResult {
  const rows = parseCsv(text);
  if (rows.length < 2) return { items: [], errors: ['El archivo no tiene productos.'] };

  const keys = rows[0].map(h => COLUMN[norm(h)] ?? null);
  const has = (k: string) => keys.includes(k as keyof ImportedProduct);
  if (!has('name') || !has('price') || !(has('barcode') || has('sku'))) {
    return { items: [], errors: ['Faltan columnas: Nombre, Precio y Codigo_Barras (o SKU).'] };
  }

  const items: ImportedProduct[] = [];
  const errors: string[] = [];
  rows.slice(1).forEach((r, idx) => {
    const line = idx + 2;
    const get = (field: keyof ImportedProduct) => {
      const i = keys.indexOf(field);
      return i >= 0 ? unescapeFormula((r[i] ?? '').trim()) : '';
    };

    const name = get('name');
    if (!name) return errors.push(`Línea ${line}: falta el nombre.`);
    const barcode = get('barcode').replace(/\s/g, '');
    const sku = get('sku') || barcode || `IMP-${Date.now().toString(36)}-${line}`;
    if (!barcode && !get('sku')) return errors.push(`Línea ${line}: falta código de barras o SKU.`);

    const price = toNumber(get('price'));
    if (price === null || price < 0) return errors.push(`Línea ${line}: precio inválido.`);
    const cost = toNumber(get('cost')) ?? 0;
    if (cost < 0) return errors.push(`Línea ${line}: costo inválido.`);
    const stock = toNumber(get('stock')) ?? 0;
    const minStock = toNumber(get('minStock')) ?? 0;
    if (!Number.isInteger(stock) || stock < 0) return errors.push(`Línea ${line}: stock debe ser un entero mayor o igual a 0.`);
    if (!Number.isInteger(minStock) || minStock < 0) return errors.push(`Línea ${line}: stock mínimo inválido.`);
    const tax = toNumber(get('taxRate'));
    const taxRate = tax === null ? defaultTaxRate : tax > 1 ? tax / 100 : tax;
    const description = get('description');

    items.push({
      name,
      sku,
      barcode,
      category: get('category') || 'General',
      price,
      cost,
      stock,
      minStock,
      unit: get('unit') || 'pz',
      location: get('location'),
      taxRate,
      ...(description ? { description } : {}),
    });
  });

  return { items, errors };
}

/** Plantilla con las mismas columnas de la exportación. La fila de ejemplo hay que borrarla. */
export const PRODUCT_TEMPLATE: (string | number)[][] = [
  ['Nombre', 'SKU', 'Codigo_Barras', 'Categoria', 'Precio', 'Costo', 'Stock', 'Min_Stock', 'Ubicacion', 'IVA'],
  ['EJEMPLO - borrar esta fila', '', '7500000000000', 'Abarrotes', 25, 18, 10, 5, 'Pasillo 1', 0.16],
];
