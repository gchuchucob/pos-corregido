import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useStore } from '../../context/StoreContext';
import { findProductByCode } from '../../lib/inventory';
import { X, ScanBarcode, ArrowRight, CheckCircle2, AlertCircle, Camera, Keyboard, Flashlight, FlashlightOff } from 'lucide-react';

let sharedAudioCtx: AudioContext | null = null;

function playBeep() {
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    sharedAudioCtx ??= new Ctor();
    const audioCtx = sharedAudioCtx;
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } catch {
    // Audio is optional feedback.
  }
}

const SCANNER_REGION_ID = 'barcode-scanner-region';

function getVideoTrack(regionId: string): MediaStreamTrack | null {
  const video = document.querySelector<HTMLVideoElement>(`#${regionId} video`);
  if (!video?.srcObject) return null;
  return (video.srcObject as MediaStream).getVideoTracks()[0] ?? null;
}

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({ isOpen, onClose }) => {
  const { products, addToCart, storeProfile } = useStore();
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [mode, setMode] = useState<'camera' | 'manual'>('camera');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  // Último código leído y cuándo se vio por última vez (para no sumarlo dos veces si sigue frente a la cámara).
  const lastCodeRef = useRef<string>('');
  const lastSeenRef = useRef<number>(0);
  // Siempre apunta a la versión más reciente del manejador, sin reiniciar la cámara.
  const handleScanRef = useRef<(code: string) => void>(() => {});

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const handleScanOrSubmit = useCallback((codeToSearch: string) => {
    if (!codeToSearch.trim()) return;

    const matched = findProductByCode(products, codeToSearch);

    if (matched) {
      const result = addToCart(matched);
      if (!result.added) {
        setFeedback({
          type: 'error',
          message: result.message ?? `No se pudo agregar "${matched.name}".`
        });
      } else {
        playBeep();
        setFeedback({
          type: 'success',
          message: `${matched.name} (${storeProfile.currencySymbol}${matched.price.toFixed(2)})`
        });
        setQuery('');
      }
    } else {
      setFeedback({
        type: 'error',
        message: `Código "${codeToSearch}" no encontrado en el catálogo.`
      });
    }
  }, [products, addToCart, storeProfile]);

  handleScanRef.current = handleScanOrSubmit;

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;
    if (scanner) {
      try {
        await scanner.stop();
      } catch {
        // Already stopped.
      }
      try {
        scanner.clear();
      } catch {
        // Already cleared.
      }
      scannerRef.current = null;
    }
    setScanning(false);
    setTorchOn(false);
    setTorchSupported(false);
  }, []);

  const startScanner = useCallback(async () => {
    setCameraError(null);
    setScanning(false);

    await stopScanner();

    await new Promise(r => setTimeout(r, 100));

    const el = document.getElementById(SCANNER_REGION_ID);
    if (!el) return;

    try {
      const scanner = new Html5Qrcode(SCANNER_REGION_ID);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 150 },
          aspectRatio: 1.5,
        },
        (decodedText) => {
          const now = Date.now();
          // El mismo producto sigue en la lente: no lo vuelve a sumar.
          if (decodedText === lastCodeRef.current && now - lastSeenRef.current < 800) {
            lastSeenRef.current = now;
            return;
          }
          lastCodeRef.current = decodedText;
          lastSeenRef.current = now;
          handleScanRef.current(decodedText);
        },
        () => {
          // Ignore scan failures (no code found in frame).
        }
      );
      setScanning(true);

      setTimeout(() => {
        const track = getVideoTrack(SCANNER_REGION_ID);
        if (track) {
          const caps = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
          setTorchSupported(!!caps.torch);
        }
      }, 500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('NotAllowedError') || msg.includes('Permission')) {
        setCameraError('Permiso de cámara denegado. Habilítalo en la configuración del navegador.');
      } else if (msg.includes('NotFoundError') || msg.includes('no camera')) {
        setCameraError('No se encontró cámara en este dispositivo.');
      } else {
        setCameraError(`No se pudo abrir la cámara: ${msg}`);
      }
      setMode('manual');
    }
  }, [stopScanner]);

  const toggleTorch = useCallback(async () => {
    const track = getVideoTrack(SCANNER_REGION_ID);
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
      setTorchOn(next);
    } catch {}
  }, [torchOn]);

  useEffect(() => {
    if (!isOpen) return;
    setFeedback(null);
    setQuery('');
    setCameraError(null);
    lastCodeRef.current = '';
    lastSeenRef.current = 0;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('keydown', handleEscape);
      void stopScanner();
    };
  }, [isOpen, stopScanner]);

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'camera') {
      const timer = setTimeout(() => startScanner(), 200);
      return () => clearTimeout(timer);
    } else {
      void stopScanner();
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, mode, startScanner, stopScanner]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleScanOrSubmit(query);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 select-none">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-w-md w-full max-h-[92dvh] overflow-y-auto border border-slate-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <ScanBarcode className="w-5 h-5 text-sky-600" />
            <h3 className="font-bold text-slate-900 text-sm">Escáner de Código de Barras</h3>
          </div>
          <div className="flex items-center gap-1">
            {torchSupported && (
              <button
                type="button"
                onClick={toggleTorch}
                className={`p-1.5 rounded-lg transition-colors ${
                  torchOn
                    ? 'bg-amber-100 text-amber-700'
                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                }`}
                title={torchOn ? 'Apagar linterna' : 'Encender linterna'}
              >
                {torchOn ? <Flashlight className="w-4 h-4" /> : <FlashlightOff className="w-4 h-4" />}
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setMode('camera')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
              mode === 'camera'
                ? 'text-sky-700 border-b-2 border-sky-600 bg-sky-50/50'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Camera className="w-4 h-4" />
            Cámara
          </button>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
              mode === 'manual'
                ? 'text-sky-700 border-b-2 border-sky-600 bg-sky-50/50'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Keyboard className="w-4 h-4" />
            Manual / Lector
          </button>
        </div>

        {/* Camera View */}
        {mode === 'camera' && (
          <div className="bg-black relative">
            <div
              id={SCANNER_REGION_ID}
              className="w-full"
              style={{ minHeight: 250 }}
            />
            {!scanning && !cameraError && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-white/70 text-xs animate-pulse">Iniciando cámara...</div>
              </div>
            )}
          </div>
        )}

        {/* Manual / Laser View */}
        {mode === 'manual' && (
          <div className="p-6 bg-slate-900 text-center relative overflow-hidden">
            <div className="w-52 h-24 mx-auto border-2 border-dashed border-sky-400/80 rounded-xl relative flex items-center justify-center">
              <div className="absolute left-2 right-2 h-0.5 bg-rose-500 shadow-[0_0_8px_#f43f5e] animate-pulse"></div>
              <div className="text-xs text-sky-200 font-mono">
                [ Lector Láser Activo ]
              </div>
            </div>
            <p className="text-slate-400 text-xs mt-3">
              Pasa el lector físico por el código o escribe manualmente
            </p>
          </div>
        )}

        {/* Camera Error */}
        {cameraError && (
          <div className="mx-5 mt-4 p-3 rounded-lg text-xs font-medium flex items-center gap-2 border bg-amber-50 text-amber-800 border-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{cameraError}</span>
          </div>
        )}

        {/* Input Form */}
        <div className="p-5 space-y-4">
          {/* Feedback Banner */}
          {feedback && (
            <div
              className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 border ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Código o SKU (ej. 750100010001)..."
              className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-sky-600 text-white font-semibold text-xs rounded-lg hover:bg-sky-700 transition-colors flex items-center gap-1"
            >
              <span>Buscar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Demo Scan Buttons */}
          {products.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Códigos de Prueba Rápidos:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {products.slice(0, 5).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleScanOrSubmit(p.barcode)}
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 hover:bg-sky-100 hover:text-sky-800 rounded border border-slate-200 transition-colors flex items-center gap-1"
                  >
                    <span className="truncate max-w-[110px]">{p.name.split(' ')[0]}</span>
                    <span className="text-[10px] font-mono text-slate-400">({p.barcode.slice(-4)})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            Listo / Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
