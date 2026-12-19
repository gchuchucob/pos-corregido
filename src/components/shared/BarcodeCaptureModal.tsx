import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, AlertCircle, Flashlight, FlashlightOff } from 'lucide-react';

const REGION_ID = 'barcode-capture-region';

function getVideoTrack(regionId: string): MediaStreamTrack | null {
  const video = document.querySelector<HTMLVideoElement>(`#${regionId} video`);
  if (!video?.srcObject) return null;
  return (video.srcObject as MediaStream).getVideoTracks()[0] ?? null;
}

interface BarcodeCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (code: string) => void;
}

export const BarcodeCaptureModal: React.FC<BarcodeCaptureModalProps> = ({ isOpen, onClose, onCapture }) => {
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;
    if (scanner) {
      try { await scanner.stop(); } catch {}
      try { scanner.clear(); } catch {}
      scannerRef.current = null;
    }
    setScanning(false);
    setTorchOn(false);
    setTorchSupported(false);
  }, []);

  const startScanner = useCallback(async () => {
    setError(null);
    await stopScanner();
    await new Promise(r => setTimeout(r, 150));

    const el = document.getElementById(REGION_ID);
    if (!el) return;

    try {
      const scanner = new Html5Qrcode(REGION_ID);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 150 }, aspectRatio: 1.5 },
        (decodedText) => {
          onCapture(decodedText);
          void stopScanner();
          onClose();
        },
        () => {},
      );
      setScanning(true);

      setTimeout(() => {
        const track = getVideoTrack(REGION_ID);
        if (track) {
          const caps = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
          setTorchSupported(!!caps.torch);
        }
      }, 500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('NotAllowedError') || msg.includes('Permission')) {
        setError('Permiso de cámara denegado. Habilítalo en la configuración del navegador.');
      } else if (msg.includes('NotFoundError') || msg.includes('no camera')) {
        setError('No se encontró cámara en este dispositivo.');
      } else {
        setError(`No se pudo abrir la cámara: ${msg}`);
      }
    }
  }, [stopScanner, onCapture, onClose]);

  const toggleTorch = useCallback(async () => {
    const track = getVideoTrack(REGION_ID);
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
      setTorchOn(next);
    } catch {}
  }, [torchOn]);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    const timer = setTimeout(() => startScanner(), 200);
    return () => {
      clearTimeout(timer);
      void stopScanner();
    };
  }, [isOpen, startScanner, stopScanner]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200">
        <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-sky-600" />
            <h3 className="font-bold text-slate-900 text-sm">Escanear código de barras</h3>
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
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-black relative">
          <div id={REGION_ID} className="w-full" style={{ minHeight: 220 }} />
          {!scanning && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-white/70 text-xs animate-pulse">Iniciando cámara...</div>
            </div>
          )}
        </div>

        {error && (
          <div className="m-3 p-3 rounded-lg text-xs font-medium flex items-center gap-2 border bg-amber-50 text-amber-800 border-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center">
          <p className="text-[11px] text-slate-500">
            Apunta la cámara al código de barras del producto
            {torchSupported && !torchOn && ' — toca la linterna si hay poca luz'}
          </p>
        </div>
      </div>
    </div>
  );
};
