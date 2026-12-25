import { describe, it, expect } from 'vitest';
import { parseCsv, parseProductsCsv } from './importCsv';

describe('parseCsv', () => {
  it('lee comillas, comas dentro de celdas y saltos CRLF con BOM', () => {
    const rows = parseCsv('﻿Nombre,Precio\r\n"Café, molido ""premium""",25\r\n');
    expect(rows).toEqual([['Nombre', 'Precio'], ['Café, molido "premium"', '25']]);
  });

  it('acepta separador punto y coma (Excel en español)', () => {
    expect(parseCsv('Nombre;Precio\nLeche;20')).toEqual([['Nombre', 'Precio'], ['Leche', '20']]);
  });
});

describe('parseProductsCsv', () => {
  const header = 'ID,Nombre,SKU,Codigo_Barras,Categoria,Precio,Costo,Stock,Min_Stock,Ubicacion,IVA';

  it('importa con las mismas columnas de la exportación y aplica valores por defecto', () => {
    const { items, errors } = parseProductsCsv(
      `${header}\n1,Bimbollos,ART-1,7501000111,Bimbo,52,40,10,5,Pasillo 2,0.16\n2,Agua,,7501000222,,15,,,,,`,
      0.16,
    );
    expect(errors).toEqual([]);
    expect(items[0]).toMatchObject({ name: 'Bimbollos', sku: 'ART-1', barcode: '7501000111', price: 52, cost: 40, stock: 10, minStock: 5, taxRate: 0.16 });
    expect(items[1]).toMatchObject({ name: 'Agua', barcode: '7501000222', category: 'General', cost: 0, stock: 0, unit: 'pz', taxRate: 0.16 });
    expect(items[1]).not.toHaveProperty('description');
  });

  it('reporta filas inválidas sin importarlas', () => {
    const { items, errors } = parseProductsCsv(`${header}\n1,,,7501,,10,,,,,\n3,Pan,,7502,,abc,,,,,\n4,Stock malo,,7503,,10,,2.5,,,`, 0.16);
    expect(items).toEqual([]);
    expect(errors).toHaveLength(3);
  });

  it('pide las columnas mínimas', () => {
    expect(parseProductsCsv('Foo,Bar\n1,2', 0).errors[0]).toMatch(/Faltan columnas/);
  });
});
