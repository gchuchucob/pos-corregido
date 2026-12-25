import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Scale, Coins } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';
import { formatQty, qtyForAmount, round2, round3 } from '../../lib/bulk';

type Mode = 'kg' | 'amount';

const KG_CHIPS = [0.25, 0.5, 1, 2];
const AMOUNT_CHIPS = [10, 20, 50, 100];

interface BulkSaleModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

/** Venta de producto a granel: por kilos o por monto ("$20 de frijol"). */
export const BulkSaleModal: React.FC<BulkSaleModalProps> = ({ product, isOpen, onClose }) => {
  const { addToCart, cart, storeProfile } = useStore();
  const [mode, setMode] = useState<Mode>('kg');
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const sym = storeProfile.currencySymbol;
  const inCart = cart.find(ci => ci.product.id === product.id)?.quantity ?? 0;
  const available = round3(Math.max(0, product.stock - inCart));

  useEffect(() => {
    if (!isOpen) return;
    setMode('kg');
    setValue('');
    setError(null);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const parsed = Number(value);
  const preview = useMemo(() => {
    if (!value || !(parsed > 0)) return null;
    if (mode === 'kg') {
      const qty = round3(parsed);
      return { qty, charged: round2(qty * product.price) };
    }
    return { qty: qtyForAmount(parsed, product.price), charged: round2(parsed) };
  }, [value, parsed, mode, product.price]);

  const tooMuch = preview !== null && preview.qty > available + 1e-9;
  const canAdd = preview !== null && preview.qty > 0 && !tooMuch;

  if (!isOpen) return null;

  const submit = () => {
    if (!canAdd || !preview) return;
    const result = addToCart(product, preview.qty, mode === 'amount' ? preview.charged : undefined);
    if (!result.added) {
      setError(result.message ?? 'No se pudo agregar.');
      return;
    }
    onClose();
  };

  const chips = mode === 'kg' ? KG_CHIPS : AMOUNT_CHIPS;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Venta a granel de ${product.name}`}
        onClick={e => e.stopPropagation()}
        className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold text-slate-900 truncate">{product.name}</h3>
            <p className="text-xs text-slate-500">
              {sym}{product.price.toFixed(2)} por {product.unit === 'lt' ? 'litro' : 'kilo'} · Disponible: {formatQty(available, product.unit)}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => { setMode('kg'); setValue(''); setError(null); }}
            className={`py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${mode === 'kg' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
          >
            <Scale className="w-4 h-4" /> Por cantidad
          </button>
          <button
            onClick={() => { setMode('amount'); setValue(''); setError(null); }}
            className={`py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${mode === 'amount' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
          >
            <Coins className="w-4 h-4" /> Por monto
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {chips.map(c => (
            <button
              key={c}
              onClick={() => { setValue(String(c)); setError(null); }}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-sky-50 hover:border-sky-300 text-sm font-semibold text-slate-700"
            >
              {mode === 'kg' ? `${c} ${product.unit === 'lt' ? 'L' : 'kg'}` : `${sym}${c}`}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            {mode === 'kg' ? `¿Cuántos ${product.unit === 'lt' ? 'litros' : 'kilos'}?` : '¿De cuánto dinero?'}
          </span>
          <input
            autoFocus
            type="number"
            inputMode="decimal"
            min="0"
            step={mode === 'kg' ? '0.001' : '0.5'}
            value={value}
            onChange={e => { setValue(e.target.value); setError(null); }}
            onKeyDown={e => { if (e.key === 'Enter') submit(); }}
            placeholder={mode === 'kg' ? 'Ej. 0.5' : `Ej. ${sym}20`}
            className="mt-1 w-full px-3 py-3 rounded-xl border border-slate-300 text-lg font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </label>

        <div className="rounded-xl bg-sky-50 border border-sky-100 px-4 py-3 text-sm text-slate-700 min-h-[3rem] flex items-center">
          {preview ? (
            tooMuch ? (
              <span className="text-rose-700">Solo hay {formatQty(available, product.unit)} disponibles.</span>
            ) : (
              <span>
                Se llevan <strong>{formatQty(preview.qty, product.unit)}</strong> y se cobran{' '}
                <strong>{sym}{preview.charged.toFixed(2)}</strong>
              </span>
            )
          ) : (
            <span className="text-slate-500">Escribe o elige una cantidad.</span>
          )}
        </div>

        {error && <p className="text-sm text-rose-700">{error}</p>}

        <button
          onClick={submit}
          disabled={!canAdd}
          className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold"
        >
          Agregar al ticket
        </button>
      </div>
    </div>,
    document.body
  );
};
