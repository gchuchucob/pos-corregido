import React, { useState, useEffect } from 'react';
import { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { X, ArrowUpCircle, ArrowDownCircle, Check } from 'lucide-react';
import { isBulk, formatQty, round2, round3 } from '../../lib/bulk';

interface StockAdjustModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const StockAdjustModal: React.FC<StockAdjustModalProps> = ({ product, isOpen, onClose }) => {
  const { adjustStock, updateProduct, can } = useStore();
  // El cajero solo registra devoluciones, caducidades o ajustes.
  const fullAccess = can('manage_inventory');
  const defaultReason = fullAccess ? 'Reabastecimiento de Proveedor' : 'Devolución de Cliente';

  // Kept as text so the field can be cleared and retyped (a numeric state
  // snapped an empty field back to 1, so typing "20" produced "120").
  const [deltaText, setDeltaText] = useState<string>('5');
  const [direction, setDirection] = useState<'add' | 'remove'>('add');
  const [reason, setReason] = useState<string>(defaultReason);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  // Entrada por costal (solo granel, solo encargado o supervisor).
  const [costal, setCostal] = useState(false);
  const [sacks, setSacks] = useState<string>('1');
  const [kgPerSack, setKgPerSack] = useState<string>('');
  const [sackCost, setSackCost] = useState<string>('');

  // Fresh form for every product that is opened.
  useEffect(() => {
    if (!isOpen) return;
    setDeltaText('5');
    setDirection('add');
    setReason(defaultReason);
    setErrorMsg(null);
    setCostal(false);
    setSacks('1');
    setKgPerSack('');
    setSackCost('');
  }, [isOpen, product?.id]);

  if (!isOpen || !product) return null;

  const bulk = isBulk(product);
  const isCostal = bulk && fullAccess && costal && direction === 'add' && reason === 'Reabastecimiento de Proveedor';
  const sackCount = Number(sacks);
  const sackKg = Number(kgPerSack);
  const sackPrice = Number(sackCost);
  const costalDelta = round3(sackCount * sackKg);
  const costalValid = isCostal && sackCount > 0 && sackKg > 0 && sackPrice >= 0 && costalDelta > 0;
  const costPerKg = costalValid ? (sackCount * sackPrice) / costalDelta : 0;
  // Costo promedio ponderado: lo que ya había más lo que entra, entre el total de kilos.
  const newAvgCost = costalValid
    ? round2((product.stock * product.cost + costalDelta * costPerKg) / (product.stock + costalDelta))
    : 0;

  const delta = isCostal ? costalDelta : Number(deltaText);
  const isValidDelta = isCostal
    ? costalValid
    : bulk
      ? delta > 0 && round3(delta) === delta
      : Number.isInteger(delta) && delta > 0;
  const exceedsStock = direction === 'remove' && isValidDelta && delta > product.stock;

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidDelta) {
      setErrorMsg(bulk ? 'Ingresa una cantidad mayor a 0 (hasta 3 decimales).' : 'Ingresa una cantidad entera mayor a 0.');
      return;
    }
    if (exceedsStock) {
      setErrorMsg(`No puedes retirar ${delta}: solo hay ${product.stock} ${product.unit} en existencia.`);
      return;
    }
    const finalDelta = direction === 'add' ? delta : -delta;
    if (!adjustStock(product.id, finalDelta, reason)) {
      setErrorMsg('No tienes permiso para ajustar el inventario.');
      return;
    }
    if (isCostal) {
      updateProduct(product.id, { cost: newAvgCost });
    }
    onClose();
  };

  const calculatedNewStock = isValidDelta
    ? Math.max(0, product.stock + (direction === 'add' ? delta : -delta))
    : product.stock;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 select-none">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-w-sm w-full max-h-[92dvh] overflow-y-auto border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Ajuste Rápido de Stock</h3>
            <p className="text-xs text-slate-500 font-mono">{product.sku} • {product.name.slice(0, 24)}</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleAdjust} className="p-5 space-y-4">
          {/* Add or Remove Switch */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDirection('add')}
              className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold transition-all ${
                direction === 'add'
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800 ring-2 ring-emerald-300/40'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ArrowUpCircle className="w-4 h-4 text-emerald-600" />
              <span>Entrada (+)</span>
            </button>
            <button
              type="button"
              onClick={() => setDirection('remove')}
              className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold transition-all ${
                direction === 'remove'
                  ? 'bg-rose-50 border-rose-400 text-rose-800 ring-2 ring-rose-300/40'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ArrowDownCircle className="w-4 h-4 text-rose-600" />
              <span>Salida (-)</span>
            </button>
          </div>

          {/* Quantity Input */}
          {bulk && fullAccess && direction === 'add' && reason === 'Reabastecimiento de Proveedor' && (
            <button
              type="button"
              onClick={() => { setCostal(c => !c); setErrorMsg(null); }}
              className="w-full py-2 px-3 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold"
            >
              {costal ? 'Volver a ingresar en kilos' : 'Registrar por costal (recomendado al surtir)'}
            </button>
          )}

          {isCostal ? (
            <div className="space-y-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 block mb-1">Costales comprados</span>
                  <input
                    type="number" min="1" step="1" value={sacks}
                    onChange={(e) => { setSacks(e.target.value); setErrorMsg(null); }}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 block mb-1">Kilos por costal</span>
                  <input
                    type="number" min="0" step="0.001" value={kgPerSack} placeholder="Ej. 25"
                    onChange={(e) => { setKgPerSack(e.target.value); setErrorMsg(null); }}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 block mb-1">Costo por costal ($)</span>
                <input
                  type="number" min="0" step="0.01" value={sackCost} placeholder="Ej. 900"
                  onChange={(e) => { setSackCost(e.target.value); setErrorMsg(null); }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </label>
              <p className="text-xs text-slate-600">
                {costalValid ? (
                  <>
                    Entran <strong>{formatQty(costalDelta, product.unit)}</strong>. Costo por {product.unit === 'lt' ? 'litro' : 'kilo'}:{' '}
                    <strong>${costPerKg.toFixed(2)}</strong>. Costo promedio nuevo: <strong>${newAvgCost.toFixed(2)}</strong>.
                  </>
                ) : (
                  'Completa costales, kilos por costal y costo para ver el costo por kilo.'
                )}
              </p>
            </div>
          ) : (
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Cantidad a {direction === 'add' ? 'Ingresar' : 'Retirar'}
                {bulk ? ` (${product.unit === 'lt' ? 'litros' : 'kilos'})` : ''}
              </label>
              <input
                type="number"
                min={bulk ? '0.001' : '1'}
                step={bulk ? '0.001' : '1'}
                max={direction === 'remove' ? product.stock : undefined}
                required
                value={deltaText}
                onChange={(e) => {
                  setDeltaText(e.target.value);
                  setErrorMsg(null);
                }}
                className="w-full px-3 py-2 text-base font-bold border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          )}

          {/* Reason Selection */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Motivo del Movimiento
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {fullAccess && <option value="Reabastecimiento de Proveedor">Reabastecimiento de Proveedor</option>}
              <option value="Devolución de Cliente">Devolución de Cliente</option>
              <option value="Merma o Caducidad">Merma o Caducidad</option>
              <option value="Ajuste por Auditoría Física">Ajuste por Auditoría Física</option>
              {fullAccess && <option value="Uso Interno / Muestra">Uso Interno / Muestra</option>}
            </select>
          </div>

          {/* Projected Stock Preview */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
            <span className="text-slate-600">Stock Actual: <strong className="text-slate-900">{product.stock}</strong></span>
            <span className="text-sky-700 font-bold">Nuevo Stock: {calculatedNewStock} {product.unit}</span>
          </div>

          {errorMsg && (
            <div className="p-2 bg-red-50 text-red-700 rounded-lg text-xs font-medium border border-red-200">
              {errorMsg}
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!isValidDelta || exceedsStock}
              className="disabled:opacity-50 disabled:cursor-not-allowed px-4 py-1.5 text-xs bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg flex items-center gap-1.5 shadow-sm"
            >
              <Check className="w-4 h-4" />
              <span>Confirmar Ajuste</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
