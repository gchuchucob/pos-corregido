import React, { useEffect, useState } from 'react';
import { Settings, Save, CheckCircle2, Palette, Check, Sun, Moon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PERMISSION_DENIED_MESSAGE } from '../lib/permissions';
import { StoreProfile } from '../types';
import { MODES, THEMES, getSavedMode, getSavedThemeId, saveMode, saveTheme, type Mode } from '../lib/theme';

const inputClass =
  'w-full px-3 py-2.5 text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500';

type FormState = Omit<StoreProfile, 'defaultTaxRate'> & { taxPercent: string };

const toForm = (p: StoreProfile): FormState => {
  const { defaultTaxRate, ...rest } = p;
  return { ...rest, taxPercent: String(Math.round(defaultTaxRate * 10000) / 100) };
};

export const SettingsPage: React.FC = () => {
  const { storeProfile, updateStoreProfile, can } = useStore();
  const canManage = can('manage_settings');
  const [form, setForm] = useState<FormState>(() => toForm(storeProfile));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [themeId, setThemeId] = useState(getSavedThemeId);
  const [mode, setMode] = useState<Mode>(getSavedMode);

  // Si otro equipo cambia el perfil, el formulario muestra lo guardado.
  useEffect(() => setForm(toForm(storeProfile)), [storeProfile]);

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const percent = Number(form.taxPercent);
    if (!form.storeName.trim()) return setError('El nombre del negocio es obligatorio.');
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) return setError('El impuesto debe estar entre 0 y 100 %.');
    if (!form.currencySymbol.trim()) return setError('Indica el símbolo de la moneda.');

    const { taxPercent: _t, ...rest } = form;
    const ok = updateStoreProfile({
      ...rest,
      storeName: rest.storeName.trim(),
      legalName: rest.legalName.trim(),
      taxNumber: rest.taxNumber.trim().toUpperCase(),
      address: rest.address.trim(),
      phone: rest.phone.trim(),
      currency: rest.currency.trim().toUpperCase(),
      currencySymbol: rest.currencySymbol.trim(),
      receiptFooter: rest.receiptFooter.trim(),
      defaultTaxRate: Math.round(percent * 100) / 10000,
    });
    if (!ok) return setError(PERMISSION_DENIED_MESSAGE.manage_settings);
    setError(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (!canManage) {
    return <div className="p-6 text-sm text-slate-600">{PERMISSION_DENIED_MESSAGE.manage_settings}</div>;
  }

  const field = (id: keyof FormState, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input id={id} className={inputClass} value={form[id]} onChange={set(id)} {...props} />
    </div>
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain bg-slate-50 p-4 md:p-6">
      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6" noValidate>
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-6 h-6 text-sky-600" />
            Configuración
          </h2>
          <p className="text-sm text-slate-500 mt-1">Estos datos salen en los recibos.</p>
        </div>

        <section className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Datos del negocio</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('storeName', 'Nombre del negocio')}
            {field('legalName', 'Razón social (opcional)')}
            {field('taxNumber', 'Número de identificación fiscal (opcional)')}
            {field('phone', 'Teléfono', { type: 'tel', inputMode: 'tel' })}
            <div className="sm:col-span-2">{field('address', 'Dirección')}</div>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Palette className="w-4 h-4 text-slate-500" />
              Color del sistema
            </h3>
            <p className="text-xs text-slate-500 mt-1">Cambia botones, encabezados, iconos y el logo. Se guarda en este equipo.</p>
          </div>
          <div role="radiogroup" aria-label="Modo de pantalla" className="inline-flex p-1 rounded-lg bg-slate-100">
            {MODES.map(m => {
              const selected = m.id === mode;
              const Icon = m.id === 'claro' ? Sun : Moon;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    saveMode(m.id);
                    setMode(m.id);
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    selected ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {m.label}
                </button>
              );
            })}
          </div>
          <div role="radiogroup" aria-label="Color del sistema" className="flex flex-wrap gap-3">
            {THEMES.map(theme => {
              const selected = theme.id === themeId;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    saveTheme(theme.id);
                    setThemeId(theme.id);
                  }}
                  className={`flex items-center gap-2 pl-2 pr-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    selected ? 'border-slate-900 ring-2 ring-slate-900/10 text-slate-900' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: theme.swatch }}>
                    {selected && <Check className="w-3.5 h-3.5 text-white" />}
                  </span>
                  {theme.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Moneda e impuestos</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {field('currency', 'Moneda (código)', { placeholder: 'MXN', maxLength: 3 })}
            {field('currencySymbol', 'Símbolo', { maxLength: 4 })}
            <div className="col-span-2 sm:col-span-1">
              {field('taxPercent', 'Impuesto por defecto (%)', { type: 'number', inputMode: 'decimal', min: 0, max: 100, step: '0.01' })}
            </div>
          </div>
          <div>
            <label htmlFor="receiptFooter" className="block text-sm font-medium text-slate-700 mb-1">Mensaje al pie del recibo</label>
            <textarea id="receiptFooter" rows={2} className={inputClass} value={form.receiptFooter} onChange={set('receiptFooter')} />
          </div>
        </section>

        {error && (
          <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{error}</p>
        )}

        <div className="flex items-center gap-3">
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold flex items-center gap-2">
            <Save className="w-4 h-4" />
            Guardar cambios
          </button>
          {saved && (
            <span role="status" className="text-sm text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Guardado
            </span>
          )}
        </div>
      </form>
    </div>
  );
};
