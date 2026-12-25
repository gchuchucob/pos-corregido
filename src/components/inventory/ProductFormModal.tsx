import React, { useState, useEffect } from 'react';
import { UNIT_OPTIONS, isBulkUnit, round3 } from '../../lib/bulk';
import { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { getCategoriesForType } from '../../lib/businessTypes';
import {
  X,
  Save,
  ScanBarcode,
} from 'lucide-react';
import { BarcodeCaptureModal } from '../shared/BarcodeCaptureModal';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
}


export const ProductFormModal: React.FC<ProductFormModalProps> = ({ isOpen, onClose, productToEdit }) => {
  const { addProduct, updateProduct, storeProfile, products } = useStore();
  const { business } = useAuth();
  const DEFAULT_CATEGORIES = getCategoriesForType(business?.businessType);
  const [formError, setFormError] = useState<string | null>(null);
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [stock, setStock] = useState('');
  const [minStock, setMinStock] = useState('');
  const [unit, setUnit] = useState('pz');
  const [location, setLocation] = useState('');
  const [taxRate, setTaxRate] = useState<number>(0);
  const [description, setDescription] = useState('');

  useEffect(() => {
    setFormError(null);
    setShowCustomCategory(false);
    if (productToEdit) {
      setName(productToEdit.name);
      setSku(productToEdit.sku);
      setBarcode(productToEdit.barcode);
      setCategory(productToEdit.category);
      const allKnown = [...DEFAULT_CATEGORIES, ...products.map(p => p.category)];
      if (productToEdit.category && !allKnown.includes(productToEdit.category)) {
        setShowCustomCategory(true);
      }
      setPrice(productToEdit.price.toString());
      setCost(productToEdit.cost.toString());
      setStock(productToEdit.stock.toString());
      setMinStock(productToEdit.minStock.toString());
      setUnit(productToEdit.unit);
      setLocation(productToEdit.location);
      setTaxRate(Number.isFinite(productToEdit.taxRate) ? productToEdit.taxRate : storeProfile.defaultTaxRate);
      setDescription(productToEdit.description || '');
    } else {
      // SKU sugerido; el código de barras se escanea o se deja vacío.
      setName('');
      setSku(`ART-${Date.now().toString(36).slice(-5).toUpperCase()}`);
      setBarcode('');
      setCategory('');
      setPrice('');
      setCost('');
      setStock('');
      setMinStock('');
      setUnit('pz');
      setLocation('');
      setTaxRate(storeProfile.defaultTaxRate);
      setDescription('');
    }
  }, [productToEdit, isOpen, storeProfile.defaultTaxRate]);

  if (!isOpen) return null;

  const existingCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
  const extraCategories = existingCategories.filter(c => !DEFAULT_CATEGORIES.includes(c)).sort();
  const allCategories = [...DEFAULT_CATEGORIES, ...extraCategories];
  const taxOptions = Array.from(new Set([0, storeProfile.defaultTaxRate, taxRate])).map(value => ({
    value,
    label: value === 0 ? 'Exento (0%)' : `${Math.round(value * 10000) / 100}%`,
  }));

  const parseNum = (v: string) => v.trim() === '' ? 0 : Number(v);

  const validate = (): string | null => {
    const cleanSku = sku.trim().toUpperCase();
    const cleanBarcode = barcode.trim();
    const p = parseNum(price);
    const c = parseNum(cost);
    const s = parseNum(stock);
    const ms = parseNum(minStock);
    if (!name.trim()) return 'El nombre es obligatorio.';
    if (!cleanSku) return 'El SKU es obligatorio.';
    if (!category.trim()) return 'La categoría es obligatoria.';
    if (!Number.isFinite(p) || p <= 0) return 'El precio de venta debe ser mayor a 0.';
    if (!Number.isFinite(c) || c < 0) return 'El costo no puede ser negativo.';
    const bulk = isBulkUnit(unit);
    const validAmount = (n: number) => (bulk ? Number.isFinite(n) && round3(n) === n : Number.isInteger(n));
    const amountText = bulk ? 'un número con hasta 3 decimales' : 'un número entero';
    if (!validAmount(s) || s < 0) return `El stock debe ser ${amountText} mayor o igual a 0.`;
    if (!validAmount(ms) || ms < 0) return `El stock mínimo debe ser ${amountText} mayor o igual a 0.`;
    const others = products.filter(p2 => p2.id !== productToEdit?.id);
    const skuOwner = others.find(p2 => p2.sku.toUpperCase() === cleanSku);
    if (skuOwner) return `El SKU ${cleanSku} ya lo usa "${skuOwner.name}".`;
    const barcodeOwner = cleanBarcode ? others.find(p2 => p2.barcode === cleanBarcode) : undefined;
    if (barcodeOwner) return `El código de barras ${cleanBarcode} ya lo usa "${barcodeOwner.name}".`;
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const error = validate();
    if (error) {
      setFormError(error);
      return;
    }

    const data = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      barcode: barcode.trim(),
      category: category.trim(),
      price: parseNum(price),
      cost: parseNum(cost),
      stock: parseNum(stock),
      minStock: parseNum(minStock),
      unit,
      location: location.trim(),
      taxRate,
      description: description.trim(),
    };

    const saved = productToEdit ? updateProduct(productToEdit.id, data) : addProduct(data);
    if (!saved) {
      setFormError('No tienes permiso para modificar el inventario.');
      return;
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 select-none">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92dvh] overflow-y-auto border border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              {productToEdit ? 'Editar Producto del Catálogo' : 'Nuevo Producto para Inventario'}
            </h3>
            <p className="text-xs text-slate-500">
              Registra los parámetros fiscales, existencias y precio de venta
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Main Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Nombre del Producto *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Café Espresso Artesanal 1kg"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Código SKU *
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 uppercase"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Código de barras (opcional)
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="Escanea o escribe el código"
                  className="flex-1 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button
                  type="button"
                  onClick={() => setIsScannerOpen(true)}
                  className="px-3 py-2 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-700 transition-colors shrink-0"
                  title="Escanear con cámara"
                >
                  <ScanBarcode className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Categoría *
              </label>
              {showCustomCategory ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Escribe la categoría"
                    autoFocus
                    className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => { setShowCustomCategory(false); setCategory(''); }}
                    className="px-2 py-1 text-xs text-slate-500 hover:text-slate-700 border border-slate-300 rounded-lg"
                  >
                    Lista
                  </button>
                </div>
              ) : (
                <select
                  value={allCategories.includes(category) ? category : ''}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      setShowCustomCategory(true);
                      setCategory('');
                    } else {
                      setCategory(e.target.value);
                    }
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                >
                  <option value="">Selecciona una categoría</option>
                  {allCategories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  <option value="__custom__">+ Otra categoría...</option>
                </select>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Impuesto (IVA)
              </label>
              <select
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
              >
                {taxOptions.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Unidad de venta
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
              >
                {UNIT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {isBulkUnit(unit) && (
                <p className="text-[11px] text-slate-500 mt-1">Se vende por {unit === 'lt' ? 'litro' : 'kilo'} o por monto, con decimales.</p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Ubicación en Tienda
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ej. Pasillo 3 / Estante A"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          {/* Pricing & Stock Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Precio Venta ({storeProfile.currencySymbol}{isBulkUnit(unit) ? ` por ${unit === 'lt' ? 'litro' : 'kilo'}` : ''}) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-1.5 text-sm font-bold border border-slate-300 rounded-lg bg-white tabular-nums placeholder:text-slate-300 placeholder:font-normal"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Costo Compra ({storeProfile.currencySymbol}{isBulkUnit(unit) ? ` por ${unit === 'lt' ? 'litro' : 'kilo'}` : ''})
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white tabular-nums placeholder:text-slate-300 placeholder:font-normal"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {productToEdit ? 'Stock Actual *' : 'Stock Inicial *'}
              </label>
              <input
                type="number"
                min="0"
                step={isBulkUnit(unit) ? '0.001' : '1'}
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-1.5 text-sm font-semibold border border-slate-300 rounded-lg bg-white tabular-nums placeholder:text-slate-300 placeholder:font-normal"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Alerta Stock Mínimo
              </label>
              <input
                type="number"
                min="0"
                step={isBulkUnit(unit) ? '0.001' : '1'}
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white tabular-nums placeholder:text-slate-300 placeholder:font-normal"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Descripción o Características
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notas sobre el producto, empaque o garantía..."
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
            />
          </div>

          {formError && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg text-xs font-medium border border-red-200">
              {formError}
            </div>
          )}

          {/* Footer Save Button */}
          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>{productToEdit ? 'Guardar Cambios' : 'Registrar Producto'}</span>
            </button>
          </div>
        </form>
      </div>

      <BarcodeCaptureModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onCapture={(code) => setBarcode(code)}
      />
    </div>
  );
};
