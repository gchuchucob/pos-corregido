import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Business } from '../types';
import { getBusinessType } from '../lib/businessTypes';
import { ShieldCheck, CheckCircle2, XCircle, Store, Clock, Loader2 } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { backend, user } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [pending, setPending] = useState<Business[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !backend.isPlatformAdmin) {
      setIsAdmin(false);
      return;
    }
    backend.isPlatformAdmin(user.uid).then(setIsAdmin).catch(() => setIsAdmin(false));
  }, [backend, user]);

  useEffect(() => {
    if (!isAdmin || !backend.subscribePendingBusinesses) return;
    return backend.subscribePendingBusinesses(
      setPending,
      () => setPending([])
    );
  }, [backend, isAdmin]);

  if (isAdmin === null) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-sky-600 animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Acceso restringido</h2>
          <p className="text-sm text-slate-500 mt-1">Solo el administrador de la plataforma puede acceder a esta sección.</p>
        </div>
      </div>
    );
  }

  const handleAction = async (businessId: string, action: 'approved' | 'rejected') => {
    if (!backend.updatePlatformStatus) return;
    setBusy(businessId);
    setMessage(null);
    try {
      await backend.updatePlatformStatus(businessId, action);
      setMessage(action === 'approved' ? 'Negocio aprobado. Ya puede usar el sistema.' : 'Solicitud rechazada.');
    } catch {
      setMessage('Error al actualizar. Inténtalo de nuevo.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto overscroll-contain bg-[#F8FAFC] p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-blue-600" />
          Administración de la Plataforma
        </h2>
        <p className="text-xs md:text-sm text-slate-500 mt-0.5">
          Aprueba o rechaza solicitudes de nuevos negocios
        </p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-sm font-medium">
          {message}
        </div>
      )}

      {pending.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-12 text-center">
          <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 text-sm">Sin solicitudes pendientes</h3>
          <p className="text-xs text-slate-400 mt-1">
            Cuando alguien registre un nuevo negocio, aparecerá aquí para tu aprobación.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map(biz => (
            <div key={biz.id} className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                    <Store className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 text-sm truncate">{biz.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Registrado el {new Date(biz.createdAt).toLocaleDateString(undefined, {
                        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                    {biz.businessType && (() => {
                      const bt = getBusinessType(biz.businessType);
                      if (!bt) return null;
                      const BtIcon = bt.Icon;
                      return (
                        <p className={`text-xs font-medium mt-0.5 flex items-center gap-1 ${bt.iconColor}`}>
                          <BtIcon className="w-3.5 h-3.5" />
                          {bt.label}
                        </p>
                      );
                    })()}
                    <p className="text-xs text-slate-500 mt-1">
                      ID: <span className="font-mono text-[11px]">{biz.id}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy === biz.id}
                    onClick={() => handleAction(biz.id, 'approved')}
                    className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-50 transition-colors"
                  >
                    {busy === biz.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    Aprobar
                  </button>
                  <button
                    type="button"
                    disabled={busy === biz.id}
                    onClick={() => {
                      if (window.confirm(`¿Rechazar la solicitud de "${biz.name}"?`)) {
                        handleAction(biz.id, 'rejected');
                      }
                    }}
                    className="px-3 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-50 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Rechazar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
